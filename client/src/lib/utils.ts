import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PROFICIENCY_LABELS: Record<number, string> = {
  0: 'Not started',
  1: 'Beginner',
  2: 'Intermediate',
  3: 'Advanced',
  4: 'Proficient'
};
