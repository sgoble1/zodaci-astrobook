import { profileSnapshotId } from "../_shared/chart-snapshot.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { admitAi, releaseAi, requestKey, settleAi, settled, withProvider, recordReply } from '../_shared/ai-admission.ts';
import { hasFullAccess } from "../_shared/chat-guard.ts";
import { requestDeadline } from '../_shared/request-deadline.ts';

// Sky Portrait: a 1950s observatory poster drawn from the member's own saved chart (Sun, Moon, Rising signs and
// the most-occupied element only). It never depicts the member as a person or claims anything about their life.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const sign = (lon: unknown) => typeof lon === "number" ? SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)] : null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  // deno-lint-ignore no-explicit-any
  let admin: any = null; let held: string | null = null;
  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI is not configured." }, 500);
    const url = Deno.env.get("SUPABASE_URL")!;
    const sb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: "Sign in first." }, 401);
    admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    if (!(await hasFullAccess(admin, u.user.id))) return json({ error: "Sky Portraits are part of Pro and Cosmic." }, 403);
    const { data: prof } = await admin.from("profiles").select("chart,birth_date,birth_time,lat,lon,tz,house_system").eq("id", u.user.id).maybeSingle();
    const chart = (prof as { chart?: { bodies?: { key: string; lon: number }[]; asc?: number | null; elements?: Record<string, number> } } | null)?.chart;
    const sun = sign(chart?.bodies?.find(b => b.key === "sun")?.lon);
    const moon = sign(chart?.bodies?.find(b => b.key === "moon")?.lon);
    if (!sun || !moon) return json({ error: "Save your birth details first so the portrait can use your chart." }, 400);
    const rising = sign(chart?.asc);
    const element = Object.entries(chart?.elements ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    // Hold the 3 credits before the provider is called; they are charged only once the portrait is saved.
    const adm = await admitAi(admin, { userId: u.user.id, feature: "chart-portrait", gateCost: 3, key: await requestKey(req, null), snapshot: { sun, moon, rising } });
    if (!adm.ok) return json({ error: adm.error }, adm.status);
    held = adm.id;
    const refuse = async (error: string, status: number, reason: string, provider?: "failed" | "interrupted") => { await releaseAi(admin, adm.id, reason, provider); held = null; return json({ error }, status); };

    const prompt = `A 1950s atomic-age educational observatory poster, square, screen-printed look with grain and halftone. Central motif: the ${sun} zodiac symbol drawn as a large brass instrument medallion, with a crescent Moon emblem for ${moon} ${rising ? `and a rising-horizon arc for ${rising}` : ""} around it, ${element ? `accents themed on the ${element} element,` : ""} constellation lines and orbit rings. Palette: archive cream, deep indigo, warm yellow, signal red, brass. Clean ink linework, mid-century geometry. No people, no faces, no text or letters, no logos, no fantasy, no crystals, no cyberpunk.`;
    const r = await withProvider(admin, adm.id, () => fetch("https://ai.gateway.lovable.dev/v1/images/generations", { signal: requestDeadline(120_000, req.signal), method: "POST", headers: { "Lovable-API-Key": apiKey, "Content-Type": "application/json" }, body: JSON.stringify({ model: "openai/gpt-image-2.5-sunburst", prompt, size: "1024x1024", stream: false }) }));
    if (!r.ok) {
      const msg = r.status === 429 ? "Too many requests. Try again in a moment." : r.status === 402 ? "AI credits have run out." : "The portrait could not be drawn right now.";
      await r.body?.cancel();
      return await refuse(msg, [402, 429].includes(r.status) ? r.status : 502, `provider ${r.status}`, "failed");
    }
    const reply = await r.json().catch(() => null);
    await recordReply(admin, adm.id, "openai/gpt-image-2.5-sunburst", reply);
    const b64 = reply?.data?.[0]?.b64_json;
    if (typeof b64 !== "string" || !b64) return await refuse("No portrait came back. You were not charged. Please try again.", 502, "empty output", "failed");
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const path = `${u.user.id}/creation/sky-portrait-${Date.now()}.png`;
    const st = await admin.storage.from("library").upload(path, bytes, { contentType: "image/png" });
    if (st.error) return await refuse("The portrait was drawn but could not be saved. You were not charged.", 500, "storage failed");
    const title = `Sky Portrait · ${sun} Sun, ${moon} Moon${rising ? `, ${rising} Rising` : ""}`;
    const ins = await admin.from("library_items").insert({ kind: "creation", title, category: "Sky Portraits", file_path: path, file_name: "sky-portrait.png", mime_type: "image/png", size_bytes: bytes.length, owner_id: u.user.id, shared_with_space: false, chart_snapshot: profileSnapshotId(prof) }).select("id").single();
    if (ins.error || !ins.data) { await admin.storage.from("library").remove([path]); return await refuse("The portrait was drawn but could not be saved. You were not charged.", 500, "save failed"); }
    // Charge only against the saved portrait; if the charge cannot be recorded, nothing is left behind.
    const done = await settleAi(admin, adm.id, ins.data.id); held = null;
    if (!settled(done)) {
      await admin.from("library_items").delete().eq("id", ins.data.id).eq("owner_id", u.user.id);
      await admin.storage.from("library").remove([path]);
      return json({ error: "The portrait could not be finalised. You were not charged. Please try again." }, 500);
    }
    const { data: signed } = await admin.storage.from("library").createSignedUrl(path, 600);
    return json({ id: ins.data.id, title, url: signed?.signedUrl ?? null });
  } catch (e) {
    if (held && admin) await releaseAi(admin, held, req.signal.aborted ? "cancelled" : "error");
    console.error(e instanceof Error ? e.name : "error"); return json({ error: "Something went wrong." }, 500);
  }
});
