// deno-lint-ignore-file no-explicit-any
// Re-checks, just before a result is saved, that everything the request was admitted on is still true:
// same saved chart, writing not stopped, plan still active, and every personal note still opted in.
import { effectiveEntitlement } from "./entitlement.ts";
import { readingJobIsCurrent } from "./reading-job-rules.ts";
import { allowsPurpose, type Purpose } from "./context-consent.ts";

/** birthSavedAt undefined = the request did not use a saved chart row (April's verified profile), so the chart check is skipped. */
export type Fence = { userId: string; birthSavedAt?: string | null; needsPaid: boolean; contextIds: string[]; workspaceId?: string | null; /** What the notes were used for; each must still be allowed for it. */ purpose?: Purpose };
export type FenceResult = { ok: true } | { ok: false; reason: "chart_changed" | "membership_changed" | "consent_revoked" | "workspace_left" | "unverified" };

export async function stillCurrent(admin: any, f: Fence): Promise<FenceResult> {
  try {
    if (f.birthSavedAt !== undefined) {
      const { data: current, error } = await admin.from("profiles").select("generation_cancelled,onboarded_at").eq("id", f.userId).maybeSingle();
      if (error) return { ok: false, reason: "unverified" };
      if (!readingJobIsCurrent(current, f.birthSavedAt)) return { ok: false, reason: "chart_changed" };
    }
    if (f.needsPaid) {
      const e = await effectiveEntitlement(admin, f.userId);
      if (!e) return { ok: false, reason: "unverified" };
      if (!e.paid) return { ok: false, reason: "membership_changed" };
    }
    if (f.contextIds.length) {
      const { data, error: ce } = await admin.from("personal_context").select("id,use_in_generation,purposes").eq("owner_id", f.userId).eq("use_in_generation", true).in("id", f.contextIds);
      if (ce) return { ok: false, reason: "unverified" };
      const still = (data ?? []).filter((n: any) => !f.purpose || allowsPurpose(n, f.purpose));
      if (still.length !== new Set(f.contextIds).size) return { ok: false, reason: "consent_revoked" };
    }
    if (f.workspaceId) {
      const { data, error: we } = await admin.from("space_members").select("user_id").eq("space_id", f.workspaceId).eq("user_id", f.userId).maybeSingle();
      if (we) return { ok: false, reason: "unverified" };
      if (!data) return { ok: false, reason: "workspace_left" };
    }
    return { ok: true };
  } catch { return { ok: false, reason: "unverified" }; }
}
export const FENCE_MESSAGE: Record<string, string> = {
  chart_changed: "Your birth details changed or writing was stopped, so this result was not saved. You were not charged.",
  membership_changed: "Your plan changed while this was being made, so it was not saved. You were not charged.",
  consent_revoked: "A personal note used here was switched off for this use while this was being made, so it was not saved. You were not charged.",
  workspace_left: "You are no longer a member of that workspace, so this was not saved. You were not charged.",
  unverified: "This result could not be verified for saving. You were not charged. Please try again.",
};
