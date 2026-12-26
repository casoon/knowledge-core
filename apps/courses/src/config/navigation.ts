import { getPublishedCourses } from '../lib/courses';

/** Links in the top navigation; `pathname` marks the current area. */
export async function getNavLinks(pathname: string) {
  const [firstCourse] = await getPublishedCourses();
  return [
    { text: 'Courses', href: '/courses/', active: pathname.startsWith('/courses/') },
    ...(firstCourse
      ? [{ text: 'Getting Started', href: `/courses/${firstCourse.data.slug}/` }]
      : []),
  ];
}
