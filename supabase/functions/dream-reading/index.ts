import { createClient } from "npm:@supabase/supabase-js@2";
import { admitAi, beginProvider, endedAs, releaseAi, requestKey, settleAi, settled, recordReply } from "../_shared/ai-admission.ts";
import { counselorContext } from "../_shared/member-profile.ts";
import { hasFullAccess } from "../_shared/chat-guard.ts";
import { dreamReadingMessages } from "../_shared/dream-reading-prompt.ts";
import { requestDeadline } from '../_shared/request-deadline.ts';

// One optional symbolic reading of a member's own dream. The browser supplies the
// ephemeris-calculated sky at the member's recorded local dream time.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  // Frees the credit hold if anything below fails before the result is delivered.
  let undo: ((reason: string, provider?: "failed" | "interrupted") => Promise<void>) | null = null;
  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    const url = Deno.env.get("SUPABASE_URL")!;
    const sb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: "Sign in first." }, 401);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    if (!(await hasFullAccess(admin, u.user.id))) return json({ error: "Dream readings are part of Pro and Cosmic." }, 403);

    const body = await req.json().catch(() => ({})) as { id?: string; sky?: unknown[] };
    if (!body.id) return json({ error: "Choose a dream first." }, 400);
    const { data: entry } = await sb.from("dream_entries").select("id,body,dream_date,dream_time,feelings,recurring,ai_reading,ai_reading_at").eq("id", body.id).maybeSingle();
    if (!entry) return json({ error: "That dream was not found." }, 404);

    const profile = await counselorContext(sb, admin, u.user.id, u.user.email ?? "");
    if (!profile.ok) return json({ error: profile.error }, 400);
    // A repeat of the same request within a few minutes returns the saved reading instead of charging again.
    const adm = await admitAi(admin, { userId: u.user.id, feature: "dream", key: await requestKey(req, ["dream", entry.id, String(entry.body ?? ""), JSON.stringify(body.sky ?? [])]), snapshot: { dream: entry.id } });
    if (!adm.ok) return adm.outcome === "replay" && entry.ai_reading ? json({ reading: entry.ai_reading, replay: true }) : json({ error: adm.error }, adm.outcome === "replay" ? 409 : adm.status);
    undo = async (reason, provider) => { undo = null; await releaseAi(admin, adm.id, reason, provider); };

    const messages = dreamReadingMessages(profile.context, body.sky, entry);

    await beginProvider(admin, adm.id);
    const r = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      signal: requestDeadline(90_000, req.signal),
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({ model: "openai/gpt-6-astra", ...messages, store: false, max_output_tokens: 1500, reasoning: { effort: "low" } }),
    });
    if (!r.ok) {
      await r.body?.cancel(); await undo?.(`provider ${r.status}`, "failed");
      if (r.status === 429) return json({ error: "Too many requests. Try again in a moment." }, 429);
      if (r.status === 402) return json({ error: "AI credits have run out." }, 402);
      return json({ error: "The reading could not be written right now." }, 502);
    }
    const out = await r.json().catch(() => ({}));
    await recordReply(admin, adm.id, "openai/gpt-6-astra", out);
    // deno-lint-ignore no-explicit-any
    const text = (out.output ?? []).flatMap((o: any) => o.content ?? []).filter((c: any) => c.type === "output_text").map((c: any) => c.text).join("").trim();
    if (!text) { await undo?.("empty output", "failed"); return json({ error: "The reading came back empty. You were not charged. Please try again." }, 502); }
    const { error } = await sb.from("dream_entries").update({ ai_reading: text, ai_reading_at: new Date().toISOString() }).eq("id", entry.id);
    if (error) { await undo?.("save failed"); return json({ error: "The reading was written but could not be saved. You were not charged." }, 500); }
    // Charge only against the saved reading; if the charge cannot be recorded, the earlier reading is put back.
    const done = await settleAi(admin, adm.id, entry.id); undo = null;
    if (!settled(done)) {
      await sb.from("dream_entries").update({ ai_reading: entry.ai_reading ?? null, ai_reading_at: entry.ai_reading_at ?? null }).eq("id", entry.id);
      return json({ error: "The reading could not be finalised. You were not charged. Please try again." }, 500);
    }
    return json({ reading: text });
  } catch (e) {
    await undo?.(req.signal.aborted ? "cancelled" : "error", endedAs(req, e));
    console.error(e instanceof Error ? e.name : "error");
    return json({ error: "Something went wrong." }, 500);
  }
});
