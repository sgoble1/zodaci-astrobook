import { supabase } from '@/integrations/supabase/client';
/** Pen-name rule, the same one the database enforces. A pen name is private until its owner switches it on, and carries no chart information. */
const SHAPE = /^[A-Za-z0-9][A-Za-z0-9 ._-]{1,28}[A-Za-z0-9]$/;
const RESERVED = /(zodaci|admin|official|support|staff|moderator)/i;
export function penNameProblem(name: string): string | null {
  if (name.length < 3 || name.length > 30) return 'Use 3 to 30 characters.';
  if (!SHAPE.test(name)) return 'Use letters, numbers, spaces, dots, dashes or underscores, starting and ending with a letter or number.';
  if (RESERVED.test(name)) return 'That name could be mistaken for Zodaci staff. Please choose another.';
  return null;
}

export type PenName = { name: string | null; enabled: boolean };
/** Loads the signed-in member's own pen-name setting. Null while loading or when it cannot be read. */
export async function loadPenName(userId: string): Promise<PenName | null> {
  const { data, error } = await supabase.from('profiles').select('pen_name,pen_name_enabled').eq('id', userId).maybeSingle();
  if (error) return null;
  return { name: data?.pen_name ?? null, enabled: !!data?.pen_name_enabled };
}

