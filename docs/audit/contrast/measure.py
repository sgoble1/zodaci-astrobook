import asyncio, json, sys, re
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

HERE = Path(__file__).parent
AXE = (HERE / "axe.min.js").read_text()
mode = sys.argv[1]            # in | out
width = int(sys.argv[2])
routes = [r for r in (HERE / "routes.txt").read_text().split() if r]
if len(sys.argv) > 3: routes = sys.argv[3].split(",")
BASE = "http://localhost:8080"

RUN = """async () => {
  const r = await axe.run(document, { runOnly: ['color-contrast'], resultTypes: ['violations','incomplete'] });
  const pick = (list) => list.flatMap(v => v.nodes.map(n => {
    const d = (n.any[0] && n.any[0].data) || {};
    return { sel: n.target.join(' '), html: n.html.slice(0, 220), fg: d.fgColor, bg: d.bgColor, ratio: d.contrastRatio, size: d.fontSize, weight: d.fontWeight, need: d.expectedContrastRatio, why: d.messageKey };
  }));
  return { v: pick(r.violations), i: pick(r.incomplete) };
}"""

import io, numpy as np
from PIL import Image
INFO = """(sel) => { const el = document.querySelector(sel); if (!el) return null;
  const direct = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const cs = getComputedStyle(el); const svg = el instanceof SVGElement;
  const color = svg ? cs.fill : cs.color, fsz = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight) || 400;
  let op = svg ? parseFloat(cs.fillOpacity || 1) : 1; for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
  let r = el.getBoundingClientRect();
  if (!direct || r.width < 3 || r.height < 3 || cs.visibility === 'hidden' || op < 0.05) return null;
  el.scrollIntoView({block:'center'}); r = el.getBoundingClientRect();
  const scale = svg && el.getScreenCTM ? Math.hypot(el.getScreenCTM().a, el.getScreenCTM().b) : 1;
  return { color, op, size: fsz * scale, weight: fw, text: el.textContent.trim().slice(0,60), clip: {x: Math.max(0, r.x - 2), y: Math.max(0, r.y - 2), width: r.width + 4, height: r.height + 4} }; }"""
HIDE = "(sel) => document.querySelector(sel).setAttribute('data-cx','1')"
SHOW = "document.querySelectorAll('[data-cx]').forEach(e => e.removeAttribute('data-cx'))"
def lum(c):
    c = c / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
def arr(png): return np.asarray(Image.open(io.BytesIO(png)).convert("RGB")).astype(float)
async def pixel(page, nodes):
    out = []; seen = set()
    await page.add_style_tag(content="[data-cx] { color: transparent !important; -webkit-text-fill-color: transparent !important; fill: transparent !important; stroke: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; text-decoration-color: transparent !important; }")
    for n in nodes:
        if n["sel"] in seen or len(seen) >= 60: continue
        seen.add(n["sel"])
        try:
            info = await page.evaluate(INFO, n["sel"])
            if not info: continue
            A = arr(await page.screenshot(clip=info["clip"]))
            await page.evaluate(HIDE, n["sel"])
            B = arr(await page.screenshot(clip=info["clip"]))
            await page.evaluate(SHOW)
            if A.shape != B.shape: continue
            diff = np.abs(A - B).max(axis=2)
            if diff.max() < 6: continue   # nothing visible changed: covered or clipped text, not judged
            core = diff >= max(6, diff.max() * 0.3)   # pixels the glyphs cover
            m = re.findall(r"[\d.]+", info["color"])
            if len(m) < 3: continue
            bgpx = B[core]
            rgb = np.array([float(x) for x in m[:3]]); al = (float(m[3]) if len(m) > 3 else 1.0) * info["op"]
            fgpx = rgb * al + bgpx * (1 - al) if al > 0.05 else A[diff >= diff.max() * 0.8]
            if al <= 0.05: bgpx = B[diff >= diff.max() * 0.8]
            l1 = lum(fgpx); l2 = lum(bgpx)
            ratio = (np.maximum(l1, l2) + 0.05) / (np.minimum(l1, l2) + 0.05)
            large = info["size"] >= 24 or (info["size"] >= 18.66 and info["weight"] >= 700)
            need = 3 if large else 4.5
            p25 = float(np.percentile(ratio, 10)); med = float(np.median(ratio))
            if p25 < need:
                out.append({"sel": n["sel"], "html": n["html"], "why": n["why"], "p10": round(p25, 2), "med": round(med, 2), "need": need, "fg": [int(x) for x in np.median(fgpx, axis=0)], "op": round(info["op"], 2), "size": round(info["size"], 1), "text": info["text"], "bgmed": [int(x) for x in np.median(bgpx, axis=0)]})
        except Exception as e:
            print("pxerr", str(e)[:100], flush=True)
            try: await page.evaluate(SHOW)
            except Exception: pass
    return out

async def one(context, sem, route, out):
    async with sem:
        page = await context.new_page()
        try:
            await page.goto(BASE + route, wait_until="domcontentloaded")
            await page.wait_for_timeout(2500)
            h = await page.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < h:
                await page.evaluate(f"window.scrollTo(0,{y})"); await page.wait_for_timeout(120); y += 1400
            await page.evaluate("window.scrollTo(0,0)")
            await page.wait_for_timeout(300)
            await page.evaluate(AXE)
            res = await page.evaluate(RUN)
            res["px"] = await pixel(page, res["i"])
            out[route] = {"url": page.url, **res}
            print(route, "v", len(res["v"]), "i", len(res["i"]), flush=True)
        except Exception as e:
            out[route] = {"error": str(e)[:200], "v": [], "i": []}
            print(route, "ERR", str(e)[:120], flush=True)
        await page.close()

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        opts = dict(viewport={"width": width, "height": 1800}, reduced_motion="reduce")
        context = await (signed_in_context(browser, **opts) if mode == "in" else browser.new_context(**opts))
        ALLOW = ("protected-content", "private-edition", "shopify-sync")
        async def guard(route):
            name = route.request.url.split("/functions/v1/")[1].split("?")[0].split("/")[0]
            if name in ALLOW or route.request.method == "OPTIONS": await route.continue_()
            else:
                print("BLOCKED", name, flush=True); await route.fulfill(status=503, content_type="application/json", body='{"error":"blocked in check"}')
        await context.route("**/functions/v1/**", guard)
        p = await context.new_page()
        await p.goto(BASE + "/privacy", wait_until="domcontentloaded")
        await p.evaluate("localStorage.setItem('zodaci_access_granted','1'); localStorage.setItem('zodaci-welcome-tour-v1','1')")
        await p.close()
        out = {}; sem = asyncio.Semaphore(3)
        await asyncio.gather(*(one(context, sem, r, out) for r in routes))
        (HERE / f"res_{mode}_{width}.json").write_text(json.dumps(out))
        await browser.close()
asyncio.run(main())
