const VISIT_STORAGE_KEY = 'xat_intro_seen_v1';

export function hasVisitedBefore(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(VISIT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroVisited(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VISIT_STORAGE_KEY, '1');
  } catch {
    // Storage may be unavailable in strict private browsing modes.
  }
}
