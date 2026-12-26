import fs from 'node:fs';
import path from 'node:path';

// Load environment variables from .env if present (Node 22+)
try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env'));
} catch {
  // .env not found — rely on environment variables already set
}

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const VECTOR_INDEX = process.env.CLOUDFLARE_VECTORIZE_INDEX || 'knowledge-core';

const INDEX_PATH = `vectorize/v2/indexes/${VECTOR_INDEX}`;

// Must match the model in apps/chat-worker/src/index.ts
const EMBEDDING_MODEL = '@cf/baai/bge-large-en-v1.5';

interface DocumentChunk {
  id: string;
  text: string;
  filePath: string;
  title: string;
  app: 'docs' | 'courses';
  slug: string;
}

/**
 * Splits text into semantic chunks of roughly targetSize characters, trying to split on paragraph boundaries.
 */
function chunkText(text: string, targetSize = 800): string[] {
  // Clean markdown basic syntaxes that might pollute embeddings
  const cleanText = text
    .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '') // Remove MDX imports
    .replace(/<[A-Za-z].*?>[\s\S]*?<\/[A-Za-z]>/g, '') // Remove components
    .replace(/<\/?[A-Za-z].*?>/g, '') // Remove isolated HTML/MDX tags
    .trim();

  const paragraphs = cleanText.split(/\n\n+/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    if (currentChunk.length + trimmed.length > targetSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = trimmed;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + trimmed;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Simplistic YAML frontmatter parser
 */
function parseFrontmatter(fileContent: string): { data: Record<string, string>; content: string } {
  const lines = fileContent.split('\n');
  if (lines[0]?.trim() !== '---') {
    return { data: {}, content: fileContent };
  }

  const data: Record<string, string> = {};
  let i = 1;
  while (i < lines.length && lines[i].trim() !== '---') {
    const line = lines[i];
    const colonIndex = line.indexOf(':');
    if (colonIndex !== -1) {
      const key = line.slice(0, colonIndex).trim();
      const val = line
        .slice(colonIndex + 1)
        .replace(/^['"]|['"]$/g, '')
        .trim();
      data[key] = val;
    }
    i++;
  }

  const content = lines.slice(i + 1).join('\n');
  return { data, content };
}

interface ApiResponse<T> {
  success: boolean;
  errors: unknown[];
  result: T;
}

interface EmbeddingResult {
  data: number[][];
}

interface VectorListResult {
  vectors: { id: string }[];
  nextCursor?: string | null;
}

interface Vector {
  id: string;
  values: number[];
  metadata: Record<string, string | number | boolean>;
}

/**
 * Recursively find all MDX and MD files in a directory
 */
function getFilesRecursive(dir: string): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      results = results.concat(getFilesRecursive(filePath));
    } else if (file.endsWith('.mdx') || file.endsWith('.md')) {
      results.push(filePath);
    }
  }
  return results;
}

/**
 * Calls the Cloudflare REST API of the account and returns its result
 */
async function callApi<T>(
  apiPath: string,
  body?: string,
  contentType = 'application/json'
): Promise<T> {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/${apiPath}`,
    {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Authorization: `Bearer ${API_TOKEN}`, 'Content-Type': contentType },
      body,
    }
  );

  if (!response.ok) {
    throw new Error(
      `Cloudflare API error ${response.status} (${apiPath}): ${await response.text()}`
    );
  }

  const json = (await response.json()) as ApiResponse<T>;
  if (!json.success) {
    throw new Error(`Cloudflare API failed (${apiPath}): ${JSON.stringify(json.errors)}`);
  }
  return json.result;
}

async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const result = await callApi<EmbeddingResult>(
    `ai/run/${EMBEDDING_MODEL}`,
    JSON.stringify({ text: texts })
  );
  return result.data;
}

/**
 * Writes vectors; upsert replaces the vector of a known ID, insert would keep the old one
 */
async function uploadToVectorize(vectors: Vector[]): Promise<void> {
  await callApi(
    `${INDEX_PATH}/upsert`,
    vectors.map((v) => JSON.stringify(v)).join('\n'),
    'application/x-ndjson'
  );
}

/**
 * Deletes vectors of this script whose text no longer exists (removed, shortened or unpublished)
 */
async function deleteStaleVectors(currentIds: Set<string>): Promise<number> {
  const stale: string[] = [];
  let cursor: string | null | undefined;
  do {
    const query = new URLSearchParams({ count: '1000', ...(cursor ? { cursor } : {}) });
    const page = await callApi<VectorListResult>(`${INDEX_PATH}/list?${query}`);
    for (const { id } of page.vectors) {
      if (/^(docs|courses)-/.test(id) && !currentIds.has(id)) stale.push(id);
    }
    cursor = page.nextCursor;
  } while (cursor);

  for (let i = 0; i < stale.length; i += 100) {
    await callApi(`${INDEX_PATH}/delete_by_ids`, JSON.stringify({ ids: stale.slice(i, i + 100) }));
  }
  return stale.length;
}

/**
 * Slugs of courses with `published: false`; the site does not build their lessons
 */
function getUnpublishedCourses(coursesDir: string): Set<string> {
  const courses = fs
    .readdirSync(coursesDir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(coursesDir, file), 'utf-8')));
  return new Set(courses.filter((c) => c.published === false).map((c) => c.slug));
}

/**
 * Splits the public MDX files of a content directory into chunks
 */
function collectChunks(
  app: DocumentChunk['app'],
  contentDir: string,
  rootDir: string,
  isPublic: (data: Record<string, string>) => boolean
): DocumentChunk[] {
  return getFilesRecursive(contentDir).flatMap((file) => {
    const { data, content } = parseFrontmatter(fs.readFileSync(file, 'utf-8'));
    if (!isPublic(data)) return [];

    const slug = path.relative(contentDir, file).replace(/\.mdx?$/, '');
    return chunkText(content).map((text, index) => ({
      id: `${app}-${slug}-${index}`,
      text,
      filePath: path.relative(rootDir, file),
      title: data.title || path.basename(slug),
      app,
      slug,
    }));
  });
}

async function main() {
  if (!ACCOUNT_ID || !API_TOKEN) {
    console.error(
      'Error: Please set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN environment variables.'
    );
    process.exit(1);
  }

  console.log('Starting content ingestion...');
  const rootDir = path.resolve(import.meta.dirname, '..');
  const coursesContent = path.join(rootDir, 'apps/courses/src/content');
  const unpublished = getUnpublishedCourses(path.join(coursesContent, 'courses'));

  const allChunks = [
    ...collectChunks(
      'docs',
      path.join(rootDir, 'apps/docs/src/content/docs'),
      rootDir,
      (data) => data.draft !== 'true'
    ),
    ...collectChunks(
      'courses',
      path.join(coursesContent, 'lessons'),
      rootDir,
      (data) => !unpublished.has(data.courseSlug)
    ),
  ];

  console.log(`Total chunks generated: ${allChunks.length}`);

  // Batch generate embeddings and upload to Cloudflare Vectorize (max batch size for safety = 20)
  const BATCH_SIZE = 20;
  for (let i = 0; i < allChunks.length; i += BATCH_SIZE) {
    const batch = allChunks.slice(i, i + BATCH_SIZE);
    console.log(
      `Processing batch ${Math.floor(i / BATCH_SIZE) + 1} of ${Math.ceil(allChunks.length / BATCH_SIZE)}...`
    );

    try {
      const embeddings = await generateEmbeddings(batch.map((c) => c.text));

      const vectors = batch.map((chunk, idx) => ({
        id: chunk.id,
        values: embeddings[idx],
        metadata: {
          text: chunk.text,
          title: chunk.title,
          filePath: chunk.filePath,
          app: chunk.app,
          slug: chunk.slug,
        },
      }));

      await uploadToVectorize(vectors);
      console.log('Uploaded batch successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error processing batch: ${message}`);
      process.exit(1);
    }
  }

  const deleted = await deleteStaleVectors(new Set(allChunks.map((chunk) => chunk.id)));
  console.log(`Deleted ${deleted} stale vectors.`);

  console.log('Ingestion completed successfully!');
}

main().catch((err) => {
  console.error('Unhandled error:', err);
  process.exit(1);
});
