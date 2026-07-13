import { emptyProgress, parseProgress, STORAGE_KEY, type LearningProgress } from '../lib/progress';

export function loadProgress(): LearningProgress {
  const value = localStorage.getItem(STORAGE_KEY);
  if (!value) return emptyProgress();
  try {
    return parseProgress(value);
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: LearningProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new CustomEvent('learning-progress-changed', { detail: progress }));
}
