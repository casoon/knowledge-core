import { type CollectionEntry, getCollection } from 'astro:content';
import { sortLessons } from '@knowledge-core/content-model/lesson-utils';

export function getPublishedCourses(): Promise<CollectionEntry<'courses'>[]> {
  return getCollection('courses', ({ data }) => data.published);
}

/** Lessons of a course in teaching order. */
export async function getCourseLessons(
  course: CollectionEntry<'courses'>
): Promise<CollectionEntry<'lessons'>[]> {
  const lessons = await getCollection(
    'lessons',
    ({ data }) => data.courseSlug === course.data.slug
  );
  return sortLessons(lessons, course.data.modules);
}
