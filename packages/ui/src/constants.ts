/** Badge CSS classes for exercise difficulty levels */
export const DIFFICULTY_COLORS = {
  easy: 'badge-success',
  medium: 'badge-warning',
  hard: 'badge-error',
} as const;

/** Labels for exercise difficulty levels */
export const DIFFICULTY_LABELS = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
} as const;

/** Badge CSS classes for course levels */
export const LEVEL_COLORS = {
  beginner: 'badge-success',
  intermediate: 'badge-warning',
  advanced: 'badge-error',
} as const;

/** Labels for course levels */
export const LEVEL_LABELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const;

export type Difficulty = keyof typeof DIFFICULTY_COLORS;
export type Level = keyof typeof LEVEL_COLORS;
