import { createClient } from "npm:@supabase/supabase-js@2";
import { admitAi, releaseAi, requestKey, settleAi, settled, withProvider, recordReply } from '../_shared/ai-admission.ts';
import { hasFullAccess } from "../_shared/chat-guard.ts";
import { requestDeadline } from '../_shared/request-deadline.ts';

// Turns a member's own photo into a 1950s observatory comic stand-in. The photo is used once and never stored;
// only the drawn result is saved to the member's private library ({uid}/creation/), as a Cosmic Studio creation.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const PROMPT = "Redraw the person in this photo as a 1950s atomic-age educational comic character: an observatory research staff member in a simple period cardigan or lab coat, clean ink lines, flat halftone colour in cream, deep indigo, warm yellow and red, plain cream background, head and shoulders. Keep their general hairstyle, skin tone and expression recognisable but stylised. No text, no logos, no jumpsuits, no thumbs-up, no fantasy or sci-fi armour.";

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
    if (!(await hasFullAccess(admin, u.user.id))) return json({ error: "Photo characters are part of Pro and Cosmic." }, 403);
    const form = await req.formData().catch(() => null);
    const photo = form?.get("image");
    if (!(photo instanceof File) || !TYPES.includes(photo.type)) return json({ error: "Choose a JPG, PNG or WebP photo." }, 400);
    if (photo.size > 8 * 1024 * 1024) return json({ error: "Keep the photo under 8 MB." }, 400);
    if (form?.get("consent") !== "yes") return json({ error: "Confirm the photo is of you, or that you have permission." }, 400);
    // Hold the 3 credits before the provider is called; they are charged only once the drawing is saved.
    const adm = await admitAi(admin, { userId: u.user.id, feature: "photo-character", gateCost: 3, key: await requestKey(req, null), snapshot: { consent: true } });
    if (!adm.ok) return json({ error: adm.error }, adm.status);
    held = adm.id;
    const refuse = async (error: string, status: number, reason: string, provider?: "failed" | "interrupted") => { await releaseAi(admin, adm.id, reason, provider); held = null; return json({ error }, status); };

    const up = new FormData();
    up.append("model", "openai/gpt-image-2.5-sunburst"); up.append("prompt", PROMPT); up.append("image", photo, photo.name || "photo.png");
    up.append("size", "1024x1024"); up.append("stream", "false");
    const r = await withProvider(admin, adm.id, () => fetch("https://ai.gateway.lovable.dev/v1/images/edits", { signal: requestDeadline(120_000, req.signal), method: "POST", headers: { "Lovable-API-Key": apiKey }, body: up }));
    if (!r.ok) {
      const msg = r.status === 429 ? "Too many requests. Try again in a moment." : r.status === 402 ? "AI credits have run out." : r.status === 403 ? "This photo could not be drawn." : "The drawing could not be made right now.";
      await r.body?.cancel();
      return await refuse(msg, [402, 403, 429].includes(r.status) ? r.status : 502, `provider ${r.status}`, "failed");
    }
    const out = await r.json().catch(() => null);
    await recordReply(admin, adm.id, "openai/gpt-image-2.5-sunburst", out);
    const b64 = out?.data?.[0]?.b64_json;
    if (typeof b64 !== "string" || !b64) return await refuse("No drawing came back. This photo may not be usable. You were not charged.", 502, "empty output", "failed");
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const path = `${u.user.id}/creation/character-${Date.now()}.png`;
    const st = await admin.storage.from("library").upload(path, bytes, { contentType: "image/png" });
    if (st.error) return await refuse("The drawing was made but could not be saved. You were not charged.", 500, "storage failed");
    const ins = await admin.from("library_items").insert({ kind: "creation", title: "My comic character", category: "Comic characters", file_path: path, file_name: "character.png", mime_type: "image/png", size_bytes: bytes.length, owner_id: u.user.id, shared_with_space: false }).select("id").single();
    if (ins.error || !ins.data) { await admin.storage.from("library").remove([path]); return await refuse("The drawing was made but could not be saved. You were not charged.", 500, "save failed"); }
    const done = await settleAi(admin, adm.id, ins.data.id); held = null;
    if (!settled(done)) {
      await admin.from("library_items").delete().eq("id", ins.data.id).eq("owner_id", u.user.id);
      await admin.storage.from("library").remove([path]);
      return json({ error: "The drawing could not be finalised. You were not charged. Please try again." }, 500);
    }
    const { data: signed } = await admin.storage.from("library").createSignedUrl(path, 600);
    return json({ id: ins.data.id, url: signed?.signedUrl ?? null });
  } catch (e) {
    if (held && admin) await releaseAi(admin, held, req.signal.aborted ? "cancelled" : "error");
    console.error(e instanceof Error ? e.name : "error"); return json({ error: "Something went wrong." }, 500);
  }
});
