/** Step rules for the birth-details journey: the address bar holds the step, and nobody can skip past an unfinished one. */
export const ONBOARDING_STEPS = 5;

/** The first step whose own answer is still missing or invalid; the last step when all are complete. */
export function firstIncompleteStep(valid: boolean[]): number {
  const at = valid.findIndex(v => !v);
  return at === -1 ? valid.length - 1 : at;
}

/** The step to show for a requested 1-based `?step=` value: never before the first, never past an unfinished step. */
export function resolveStep(requested: string | null | undefined, valid: boolean[]): number {
  const n = Number.parseInt(requested ?? '', 10);
  const wanted = Number.isFinite(n) ? n - 1 : 0;
  return Math.max(0, Math.min(wanted, firstIncompleteStep(valid)));
}

/** A birth date must be a real calendar day that is not in the future and not before 1800 (the ephemeris range used). */
export function birthDateProblem(date: string, today = new Date()): string {
  if (!date) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return 'Enter the full date of birth.';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return 'That date does not exist. Check the day and month.';
  if (+m[1] < 1800) return 'Enter a birth year of 1800 or later.';
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (date > todayKey) return 'A birth date cannot be in the future.';
  return '';
}

const KEY = (uid: string) => `zodaci_onboarding_draft:${uid}`;
/** Unsaved answers stay in this browser tab only, under the signed-in account, until the chart is saved. */
export function readDraft<T>(uid: string): T | null {
  try { const raw = sessionStorage.getItem(KEY(uid)); return raw ? JSON.parse(raw) as T : null; } catch { return null; }
}
export function writeDraft(uid: string, draft: unknown) {
  try { sessionStorage.setItem(KEY(uid), JSON.stringify(draft)); } catch { /* storage unavailable */ }
}
export function clearDraft(uid?: string | null) {
  try {
    if (uid) { sessionStorage.removeItem(KEY(uid)); return; }
    Object.keys(sessionStorage).filter(k => k.startsWith('zodaci_onboarding_draft:')).forEach(k => sessionStorage.removeItem(k));
  } catch { /* storage unavailable */ }
}
