import { defineAppConfig } from '@knowledge-core/config/astro.mjs';

export default defineAppConfig({
  site: 'https://kc-courses.casoon.dev',
  siteName: 'Knowledge Core Courses',
  llms: {
    title: 'Knowledge Core – Courses',
    description:
      'Interactive learning platform with progress tracking, quizzes, and practical exercises.',
    sections: [
      {
        title: 'Courses',
        links: [
          { title: 'Course catalog', url: '/courses/' },
          {
            title: 'Getting Started with Knowledge Core',
            url: '/courses/getting-started/',
          },
        ],
      },
    ],
  },
});
