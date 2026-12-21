import type { NodeMode } from './lunarNodes';

/** The app's node method everywhere a member has not chosen otherwise, and for every saved chart, reading and order. */
export const DEFAULT_NODE_MODE: NodeMode = 'mean';
export const isNodeMode = (v: unknown): v is NodeMode => v === 'mean' || v === 'true';
/** Anything unreadable (missing row, old value, tampered storage) falls back to the default rather than guessing. */
export const parseNodeMode = (v: unknown): NodeMode => (isNodeMode(v) ? v : DEFAULT_NODE_MODE);
/** The device copy is kept per account, so one member's choice is never shown to the next person who signs in here. */
export const nodeModeKey = (uid: string) => `zodaci-node-mode:${uid}`;
type Store = Pick<Storage, 'getItem'>;
/** What to show before the account's saved choice arrives: that account's own device copy, or the default. Signed out: always the default. */
export function cachedNodeMode(uid: string | null | undefined, store: Store | null | undefined): NodeMode {
  if (!uid || !store) return DEFAULT_NODE_MODE;
  try { return parseNodeMode(store.getItem(nodeModeKey(uid))); } catch { return DEFAULT_NODE_MODE; }
}
/** Plain words under the switch: where the choice is kept and what it never changes. */
export function nodePreferenceNote(kept: 'account' | 'device' | 'visit', failed = false): string {
  if (failed) return 'Your choice could not be saved, so it was not changed. Try again.';
  if (kept === 'account') return 'Saved to your account for this page and Shapes & daily speeds. Your saved chart, readings and books keep the mean node.';
  if (kept === 'device') return 'Kept on this device, because your birth details are not saved to your account yet. Readings and books use the mean node.';
  return 'Kept for this visit only. Sign in to save it. Readings and books use the mean node.';
}
