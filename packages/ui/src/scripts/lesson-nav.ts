/**
 * Lesson navigation sidebar toggle functionality
 * Uses AbortController to prevent listener accumulation on ClientRouter navigation.
 */

import { getCourseProgress } from './progress';
import { safeGetItem, safeSetItem } from './storage';

let lessonNavController: AbortController | null = null;

export function initLessonNav(): void {
  lessonNavController?.abort();
  lessonNavController = new AbortController();
  const { signal } = lessonNavController;

  const nav = document.getElementById('lesson-nav');
  const toggle = document.getElementById('lesson-nav-toggle');

  if (!nav || !toggle) return;

  // Load state from localStorage
  const isOpen = safeGetItem('lessonNavOpen') === 'true';
  if (isOpen) {
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  toggle.addEventListener(
    'click',
    () => {
      const nowOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(nowOpen));
      safeSetItem('lessonNavOpen', String(nowOpen));
    },
    { signal }
  );

  // Scroll active lesson into view
  const activeLink = nav.querySelector('.lesson-link.active');
  if (activeLink) {
    setTimeout(() => {
      activeLink.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 100);
  }

  // Update completion status from localStorage
  updateCompletionStatus(nav);

  // Listen for lesson completion events
  window.addEventListener(
    'lesson-completed',
    () => {
      updateCompletionStatus(nav);
    },
    { signal }
  );
}

function updateCompletionStatus(nav: HTMLElement): void {
  const { completedLessons } = getCourseProgress(nav.dataset.courseSlug ?? '');
  const links = nav.querySelectorAll<HTMLElement>('.lesson-link');
  let completedCount = 0;

  // Update each lesson link
  for (const link of links) {
    if (completedLessons.includes(link.dataset.lessonSlug ?? '')) {
      completedCount++;
      link.classList.add('completed');

      // Update the lesson number to show checkmark
      const lessonNumber = link.querySelector('.lesson-number');
      if (lessonNumber && !lessonNumber.querySelector('svg')) {
        lessonNumber.innerHTML = `<svg role="img" aria-label="Completed" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12" />
        </svg>`;
      }
    }
  }

  // Update progress bar
  const progressPercent = Math.round((completedCount / links.length) * 100);

  const progressBar = nav.querySelector('.progress-bar-fill') as HTMLElement;
  const progressText = nav.querySelector('.progress-text');

  if (progressBar) {
    progressBar.style.width = `${progressPercent}%`;
  }

  if (progressText) {
    progressText.textContent = `${completedCount} of ${links.length} completed`;
  }
}
