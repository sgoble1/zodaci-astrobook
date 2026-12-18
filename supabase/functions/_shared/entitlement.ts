// deno-lint-ignore-file no-explicit-any
// One server-side answer for "what may this account use": plan tier, admin, shared space and owned founder editions.
// Edition ownership never implies admin or any other edition; admin never implies an edition.
export type Entitlement = { tier: "free" | "full" | "creator"; paid: boolean; isAdmin: boolean; sharedSpace: boolean; unlimited: boolean; editions: string[] };
const TIERS = new Set(["free", "full", "creator"]);

/** Reads exactly one effective_entitlement row; anything else is null (deny). */
export function entitlementRow(data: unknown): Entitlement | null {
  if (!Array.isArray(data) || data.length !== 1) return null;
  const r = data[0];
  if (!r || typeof r !== "object" || Array.isArray(r)) return null;
  const { tier, paid, is_admin, shared_space, unlimited, editions } = r as Record<string, unknown>;
  if (typeof tier !== "string" || !TIERS.has(tier)) return null;
  if (typeof paid !== "boolean" || typeof is_admin !== "boolean" || typeof shared_space !== "boolean" || typeof unlimited !== "boolean") return null;
  if (!Array.isArray(editions) || editions.some(e => typeof e !== "string" || !e)) return null;
  // Internal consistency: these are derived, so a row that disagrees with itself is not trusted.
  if (paid !== (tier !== "free" || is_admin || shared_space) || unlimited !== (is_admin || shared_space)) return null;
  return { tier: tier as Entitlement["tier"], paid, isAdmin: is_admin, sharedSpace: shared_space, unlimited, editions: [...editions] as string[] };
}

export async function effectiveEntitlement(admin: any, userId: string): Promise<Entitlement | null> {
  try {
    if (typeof userId !== "string" || !userId) return null;
    const res = await admin.rpc("effective_entitlement", { _user_id: userId });
    if (!res || res.error) { console.error("effective_entitlement failed", res?.error?.code ?? "no result"); return null; }
    return entitlementRow(res.data);
  } catch (e) { console.error("effective_entitlement threw", e instanceof Error ? e.name : "unknown"); return null; }
}
/** Pro/Cosmic features: a paid plan or grant, the shared space, or an admin. Unverifiable accounts are refused. */
export const hasPaidAccess = (e: Entitlement | null) => e?.paid === true;
