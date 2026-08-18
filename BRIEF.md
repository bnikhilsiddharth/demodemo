# Claude Code prompt

Save this file as `BRIEF.md` in an empty repo, put the client's raw images in `raw/`, then run Claude Code and paste:

> Read BRIEF.md. Work through it in the stage order at the bottom. Stop after each stage, run the dev server, screenshot the result, critique it against the brief, then continue. Do not ask me to confirm between stages.

Replace `AAVARANA` with the real brand name once the client gives it.

---

# BRIEF

## What this is

A demo site for a small atelier that hand-paints Indian motifs onto linen co-ord sets. It is shown to the client before the real build, so every link must work and every screen must be finished. No dead ends, no placeholder text, no lorem.

The client gave three things: a color palette, seven garment images, and one request in their own words: "slides of pictures where you can zoom in, like Amazon, to see the picture in clarity." That zoom is the feature they will judge this on. Overdeliver on it.

## Stage 0: asset pipeline (do this first, everything depends on it)

`raw/` contains phone screenshots and 2-up front/back composites. They need cutting before use.

1. Crop away all phone UI chrome, app bars, timestamps, "Crop" buttons, and neighbouring frames. Split the 2-up composites into separate front and back files.
2. Remove backgrounds with `rembg` using the `isnet-general-use` model, alpha matting on. The garment edges are soft linen against a beige studio backdrop, so naive thresholding will eat the fabric. Check every output at 100% and fix halos manually with PIL if needed.
3. Trim transparent padding, then export three sizes per garment: `@4x` (4000px tall, for the zoom source), `@2x` (2000px), `@1x` (1000px). WebP for display, PNG kept as master.
4. Generate 3 macro crops per garment from the 4x master, targeting the painted motif, for the mobile detail reel.
5. Write `scripts/prep_assets.py` so this is repeatable, and log a manifest at `public/garments/manifest.json`.

```bash
pip install rembg[cli] pillow onnxruntime
```

```python
# scripts/prep_assets.py  (starting point, adapt per image)
from rembg import remove, new_session
from PIL import Image
import io, json, pathlib

session = new_session("isnet-general-use")
SRC = pathlib.Path("raw"); OUT = pathlib.Path("public/garments"); OUT.mkdir(parents=True, exist_ok=True)

def cut(path, box=None):
    im = Image.open(path).convert("RGBA")
    if box: im = im.crop(box)                      # strip phone UI / split 2-up
    buf = io.BytesIO(); im.save(buf, "PNG")
    out = remove(buf.getvalue(), session=session,
                 alpha_matting=True,
                 alpha_matting_foreground_threshold=250,
                 alpha_matting_background_threshold=15,
                 alpha_matting_erode_size=8)
    im = Image.open(io.BytesIO(out)).convert("RGBA")
    return im.crop(im.getbbox())                   # trim transparent padding

def export(im, slug, view):
    for tag, h in (("4x", 4000), ("2x", 2000), ("1x", 1000)):
        r = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        r.save(OUT / f"{slug}-{view}@{tag}.png")
        r.convert("RGBA").save(OUT / f"{slug}-{view}@{tag}.webp", quality=92, method=6)
```

**Only Lotus Flow and Peacock Dream have usable back views.** For the other three, build the front/back toggle anyway and mirror the front with a subtle vertical flip and reduced opacity as a stand-in, or hide the toggle per-garment via a data flag. Do not fake a back view convincingly enough to mislead the client.

**Never recolor or restyle the garments.** The prints are the product.

## Stack

Next.js 15 (App Router) + TypeScript strict + Tailwind v4 + React Three Fiber + drei + GSAP/ScrollTrigger + Lenis + Zustand + Framer Motion for DOM transitions. No component library. No shadcn. Write the CSS.

## Art direction

Locked palette from the client's poster. Sample the poster to confirm, these are close:

```css
--paper:      #F6EFE4;  /* page */
--sand:       #E8D9C3;  /* panels */
--camel:      #CFA46B;  /* metal, lens rim, rules on dark */
--terracotta: #A8532F;  /* primary accent, focus, links */
--olive:      #5E6247;  /* secondary accent */
--sage:       #8E9179;  /* muted text */
--clay:       #B46A5B;  /* hairlines, error */
--ink:        #372C24;  /* all text */
```

Read this next part carefully. Cream background + high-contrast serif + terracotta accent is the single most common look AI design tools produce. The client locked the palette, so you cannot differentiate there. Spend the originality on typography, grid, motion, and one signature element. If a section looks like something a Shopify theme could ship, rebuild it.

Type roles:
- Display: **Bodoni Moda**, monumental scale, tight tracking, used no more than four times across the entire site. When it appears it should be large enough to be cropped by the viewport edge.
- Body: **Instrument Sans**, 16px, generous leading.
- Utility: **Geist Mono**, 10px uppercase, 0.2em tracking. All labels, prices, sizes, numbers, captions.
- Accent: **Noto Serif Devanagari** for one small line under each garment name.

Rules: zero border-radius sitewide. Hairlines 1px at 15% ink. Twelve-column grid with deliberately asymmetric placement, never a centered card stack. No box shadows except inside the zoom lens. No gradients. Motion is slow, weighted, and eased with custom cubic-beziers, never bouncy.

The one risk to take: **the site opens with no visible navigation.** Nav is the motif field. A thin vertical index in the left gutter is the only persistent chrome.

## The five signature systems

### 1. THE UNFURLING (landing)
On load, a bolt of linen unrolls across the viewport as a WebGL cloth plane and settles into a drape. The wordmark is revealed as it passes, appearing woven into the weave rather than overlaid. Cursor acts as wind on the cloth. Scroll continues the unfurl and hands off to the motif field. Under 2.5s to interactive.

### 2. THE MOTIF FIELD (navigation)
Five hand-drawn SVG line sigils (elephant, lotus, peacock, temple, jasmine) suspended in 3D space, slowly orbiting, parallaxing to cursor. Hover draws the stroke in via stroke-dashoffset and surfaces the garment name. Click flies the camera through the sigil into that garment's page with a continuous transition, no page flash. Draw the sigils yourself in SVG, do not use icon fonts.

### 3. THE GARMENT (product hero)
Do not model 3D clothing. Map the cutout PNG onto a 64x64 subdivided plane in R3F, displace vertices with layered simplex noise so the fabric breathes, drive a wind vector from cursor position, apply a linen normal map, light with one soft key and one warm camel bounce. Drag to sway with damped inertia on release. Dragging past 40% horizontally flips to the back view with a cloth turn. Cap DPR at 2, lazy-mount with IntersectionObserver, unmount offscreen, static fallback when WebGL is missing or reduced motion is set.

### 4. THE ATELIER LENS (the client's request, make this the best thing on the site)

Desktop hover:
- 180px circular lens tracking the cursor, lerped 0.12 so it trails slightly
- 4x magnification sampled from the `@4x` master
- 1px camel rim, faint inner shadow, 1px chromatic fringe, native cursor hidden inside image bounds
- Lens clamps inside the image, never leaks past the edge

Deep View (click to enter):
- Fullscreen, wheel and pinch zoom 1x to 8x with cursor-anchored scaling
- Drag to pan with momentum and rubber-band edges
- Double click toggles 1x and 4x, Esc closes, arrow keys pan, +/- zoom, focus trapped, body scroll locked, returns focus to the trigger

Three additions beyond what was asked:
- **True scale**: overlay a 10cm ruler on the print so the buyer can judge how large the painted motif really is
- **Weave view**: fade in a 1:1 linen texture at max zoom so fabric grain is legible
- **Detail pins**: three numbered pins on each garment. Clicking animates the viewport to that crop and shows a caption naming the motif and its making time, e.g. "peacock plume, hand-painted over three days"

Mobile: pinch, double tap, momentum pan, and a horizontal reel of the pre-cropped macro shots under the image.

Slides: a filmstrip of views (front, back, three macros) with keyboard arrow support and swipe on touch, thumbnails in the left gutter on desktop.

### 5. THE PIGMENT WELL (interactive object)
Seven palette colors as draggable spheres with a matte pigment material and soft collisions. Dragging one to center shifts the page's ambient tint and reveals a short dye story: what the color is made from and which garment carries it. Spring back on release. Lives on the craft page alongside THE MINIATURE, a scroll-driven SVG where the elephant, lotus, and temple motifs draw themselves stroke by stroke as you scroll.

## Catalogue

```ts
// data/garments.ts
[
  { slug:"elephant-grace", n:1, name:"Elephant Grace", virtues:"strength. wisdom. calm.",
    devanagari:"शक्ति · प्रज्ञा · शांति", fabric:"oat linen", paint:"rust, olive",
    silhouette:"halter top + wide-leg palazzo", price:7400, views:["front"] },
  { slug:"lotus-flow", n:2, name:"Lotus Flow", virtues:"purity. flow. feminine.",
    devanagari:"शुद्धि · प्रवाह · कोमलता", fabric:"ivory linen", paint:"rose, green",
    silhouette:"corset + wide-leg palazzo", price:8600, views:["front","back"] },
  { slug:"peacock-dream", n:4, name:"Peacock Dream", virtues:"beauty. pride. elegance.",
    devanagari:"सौंदर्य · गर्व · लालित्य", fabric:"sage linen", paint:"teal, gold",
    silhouette:"corset + wide-leg palazzo", price:9400, views:["front","back"] },
  { slug:"sun-temple", n:5, name:"Sun Temple", virtues:"energy. light. confidence.",
    devanagari:"ऊर्जा · प्रकाश · आत्मविश्वास", fabric:"sand linen", paint:"amber",
    silhouette:"flutter-sleeve top + palazzo", price:7900, views:["front"] },
  { slug:"mogra-moon", n:7, name:"Mogra Moon", virtues:"grace. purity. calm.",
    devanagari:"लालित्य · शुद्धि · शांति", fabric:"ivory linen", paint:"olive, marigold",
    silhouette:"flutter-sleeve top + palazzo", price:6800, views:["front"] },
]
```

Keep the client's original numbering (1, 2, 4, 5, 7). Two pieces are missing from the set and the gaps read as an ongoing collection. Prices are placeholders in INR, flag them for the client. Sizes XS to XL, made to order, 12 to 14 days.

Verify the Devanagari with a native reader before showing the client. Wrong script on a garment page is worse than no script.

## Pages

```
/                     unfurling, motif field, three-piece edit, atelier teaser
/collection           five garments, filter by motif and color, sort
/collection/[slug]    garment viewer, lens, deep view, details, add to bag, related
/lookbook             editorial full-bleed sequence, scroll-driven
/craft                pigment well, miniature, process, fabric sourcing
/atelier              made-to-measure enquiry form
/cart                 also available as a drawer
/checkout             mock three steps, then /checkout/confirmed with an order number
/size-guide           measurements in cm and inches, how to measure
/faq  /shipping  /care  /contact  /404
```

## Commerce (all functional, all local)

Cart and wishlist in Zustand persisted to localStorage. Quantity, size, remove, subtotal, free shipping threshold. Quick view from the grid. Recently viewed. Fuzzy search. Newsletter capture. WhatsApp and Instagram DM buttons in the footer, the client sells over DM so make these prominent. Toasts for every state change. Mock checkout writes an order to localStorage and renders a confirmation. No payment integration, label it clearly in a dev-only banner that can be switched off before the client sees it.

Copy: write it all. Two sentences per garment on what the motif means, one line on the making. Empty states in the brand voice, never "no items found". Errors say what happened and what to do.

## Quality floor

- Responsive 360px to 2560px, real mobile layouts not squeezed desktop
- `prefers-reduced-motion` disables all 3D and scroll-jacking, static images throughout, the site must be fully usable
- Keyboard access to lens, deep view, filmstrip, drawer, forms. Visible terracotta focus rings
- Alt text describes the motif and garment, never "product image"
- aria-live on cart and toasts, focus returned on modal close
- Lighthouse: performance 90+ on desktop, no CLS, 60fps scroll, LCP under 2.5s
- Code-split every 3D route, preload only the landing cloth
- No console errors or warnings

## Stage order

1. Asset pipeline, manifest, cutouts verified at 100%
2. Tokens, type scale, layout primitives, index, footer, one static garment page
3. Atelier lens and deep view, complete, including true scale, weave, pins, mobile
4. The garment cloth viewer, front/back flip
5. Unfurling and motif field, page transitions
6. Collection, lookbook, craft, pigment well, miniature
7. Cart, wishlist, checkout, forms, all remaining pages and copy
8. Accessibility and performance pass, reduced-motion pass, mobile pass, screenshot every route and fix what looks unfinished

After stage 3, stop and show me the lens. If that is not exceptional, nothing else matters.
