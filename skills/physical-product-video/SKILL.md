---
name: physical-product-video
description: Create free, high-converting physical product videos (Problem → Solution → How to Use → CTA) inside Antigravity Pro without paid video APIs. Takes real product photos, checks resolution and upscales if needed, asks for the script, builds a scene-by-scene shot list, generates consistent multi-scene visuals via the built-in image generator (while preserving the real product), edits the video with smooth motion, step callouts, captions, and SFX using free local tools (HTML/GSAP or FFmpeg), and exports a verified MP4.
license: MIT
---

# Physical Product Video (Free · Antigravity Pro)

Turn real photos of a **physical product** into a polished **Problem → Solution → How to Use → CTA** short video using **only free tools**: Antigravity's built-in `image-generator` subagent plus local `FFmpeg` (and optionally `Node.js` / `HTML + GSAP + Playwright` for animated callouts). No paid video APIs required.

## Core Rules

- **Preserve the real product.** Never let AI generation alter the product's shape, logo, label, color, or proportions. Use the real photo as a reference—and if a generated scene drifts, composite the real upscaled product photo onto a generated background instead.
- **Inspect every image and frame.** Open PNGs/extracted frames with your eyes. Code running without errors is not a quality check.
- **Ask for the script before generating scenes.** Confirm the script and shot list before spending image generation turns.
- **No paid external services.** Only use built-in Antigravity tools and free local tools (`ffmpeg`, `ffprobe`, `python`, `node`, Chromium). Ask before installing anything new.
- **Stay truthful.** Never invent fake reviews, download counts, certifications, or unverified claims.

---

## Workflow

### Step 1: Intake & Image Check (Upscale If Needed)

1. Ask the user for (or inspect what they already gave):
   - **Real product photos** (front, angle, detail, or in-use shots)
   - **Format** (default: `9:16` `1080x1920` for Reels/Shorts/TikTok; alternatives: `4:5` `1080x1350`, `1:1` `1080x1080`, `16:9` `1920x1080`)
   - **Brand colors / logo** (optional)
2. Copy originals into `assets/raw/` (never overwrite originals).
3. Inspect each image's dimensions and quality with `ffprobe` or Python (see [references/ffmpeg-and-compositing.md](references/ffmpeg-and-compositing.md)).
4. **If an image is low-resolution, blurry, or needs a cleaner aspect ratio:**
   - **Resolution below target** (e.g., short side `< 1080px` for vertical/square or `< 720px` for small inset cards): upscale with free local `Real-ESRGAN` (if available) or `ffmpeg` Lanczos + subtle `unsharp`, saving to `assets/product/`.
   - **Noisy, harsh background, or awkward crop:** use `image-generator` to cleanly outpaint/extend the background or place the product in a clean studio frame while strictly keeping the product itself unchanged.
   - Show/tell the user which images were upscaled (old size → new size) and confirm they look sharp before moving on.

### Step 2: Audience, Problem & Script Gate (Save `scripts.md`)

**Do NOT generate scene images yet.** Before asking the user to pick a script, proactively research/analyze the product photos and:

1. **Suggest Target Audiences & Core Issues/Problems:**
   - Propose **2–3 specific target audiences** (who feels the pain most strongly) and the **exact daily issue/problem** each one faces.
   - **Always make one clear recommendation** (marked `Recommended`) and briefly explain *why* it converts best on video.
2. **Draft Multiple Script Options & Save to `scripts.md`:**
   - Ask if the user already has a script—and **in the meantime**, write **3 distinct script options** (e.g., *Pain-First / Relatable*, *Before-After Demo*, *Fast 3-Step How-To*) tailored to the recommended audience & problem.
   - Save the audience/problem analysis, your recommendation, and all 3 scripts into a clean Markdown file: **`scripts.md`** (and share it with the user to review, edit, or replace with their own).
   - Structure every script around this proven **25–35s physical product arc**:

| Beat | Timing | Purpose |
| :--- | :--- | :--- |
| **1. Hook / Problem** | `0–5s` | Relatable frustration in plain words (4–7 word headline). Frame 0 must already be sharp and compelling. |
| **2. Solution Reveal** | `5–10s` | Introduce the physical product solving the problem cleanly (Before/After or wipe reveal). |
| **3. How to Use (Steps 1–3)** | `10–27s` | 2–4 concrete physical actions (`Step 1 → Step 2 → Step 3`) with visual focus and short callouts. |
| **4. Result & CTA** | `27–32s` | Finished payoff shot + product name, key benefit, price/link/handle held still for `2–3s`. |

3. **Confirm Before Moving On:**
   - Ask the user to pick one script from `scripts.md` (or share their own edits), plus:
     - **Audio choice:** voiceover provided by user / silent with captions + music & SFX / specific mood.
     - **Language:** caption language (default: match the chosen script).
4. Once approved, write a **Scene-by-Scene Shot List** table:
   `Scene # | Start–End | Script Line / Caption | Visual Source (Real / Generated / Composite) | Camera Motion & Transition | SFX`

### Step 3: Generate Multiple Consistent Scenes

For each scene in the approved shot list, generate a high-res image at the target aspect ratio via Antigravity's **`image-generator`** subagent and save it to `assets/scenes/scene_01.png`, `scene_02.png`, etc.:

- **Problem scene(s):** Slightly cooler/muted lighting, everyday relatable setting, clear visual friction (no product yet, or old frustrating method).
- **Solution reveal:** Warmer, crisp lighting; product is the largest and brightest subject; clean negative space for the headline.
- **How-to-use steps:** Keep **lighting direction, surface, background palette, and hands/props consistent** across all step images so it feels like one shoot. Reference the real upscaled product photo on every scene where the product appears.
- **CTA / Hero shot:** Clean studio or lifestyle finish with calm negative space in the safe zone for product name, price/offer, and CTA text.

**Consistency check (mandatory):**
- Open every generated PNG and compare it side by side with `assets/product/` originals.
- If the product label, shape, buttons, or color drifted: **regenerate** with tighter constraints OR composite the real product photo cleanly over the generated background.
- Keep captions clear of platform safe zones (`9:16`: leave ~160px top, ~260px bottom, ~120px right for UI icons).

### Step 4: Edit the Video (Free Local Pipeline)

Pick the best free editing route available on the user's machine:

1. **Best quality (HTML/CSS + GSAP + Playwright + FFmpeg):**  
   Ideal for animated `Step 1 / 2 / 3` badges, crisp callout arrows, Before/After slider wipes, kinetic captions, smooth eased pan/zoom (Ken Burns), subtle paper/film grain, and exact beat-synced transitions. Capture frames deterministically (`seek(t)`) and encode with `ffmpeg`.
2. **Fast zero-dependency fallback (FFmpeg only):**  
   Use `zoompan` (subtle push/pull/pan), `xfade` (wipe/slide/fade transitions aligned to beats), overlaid transparent PNG badges/captions, and direct audio mixing. See [references/ffmpeg-and-compositing.md](references/ffmpeg-and-compositing.md).

**Editing & pacing standards:**
- Frame 0 is immediately readable and strong — **no black screen, no slow fade-in**.
- Change visual energy every **2–4 seconds** (cut, zoom push, callout pop, or angle change).
- Match transitions to meaning:
  - Problem → Solution: **wipe / Before-After split** or punchy scale cut
  - Step 1 → Step 2 → Step 3: **consistent directional slide** + pop badge
  - Final Step → CTA: **calm settle**, hold `2–3s` so viewers can read
- Keep text concise: max **5–7 words per line**, high contrast (subtle dark scrim/pill behind text if over busy photos), readable on a phone at arm's length.

### Step 5: Audio & Export

1. Layer sound cleanly:
   - **Bed:** subtle room tone or royalty-free music (ducked under voiceover if present)
   - **Transitions / Hits:** soft whoosh on wipes, crisp click/pop on `Step 1 / 2 / 3` badges, warm hit on solution reveal
   - **Voiceover:** if the user supplied one, sync scene cuts to the actual spoken timestamps
2. Normalize audio near **`-14 LUFS`** with true peak **`<= -1 dB`**.
3. Export final MP4 (`H.264`, `yuv420p`, `bt709`, `AAC 192k`, `48kHz`, `+faststart`) to `output/<product-slug>.mp4`.

### Step 6: Verify & Hand Over

1. Run `ffprobe` on `output/<product-slug>.mp4` to confirm resolution, fps, duration, and audio stream.
2. Extract and **visually inspect** frames at:
   - `0.0s` (hook/poster frame)
   - Solution reveal transition
   - Midpoint of each `How to Use` step
   - Final CTA frame
3. Fix any clipping, unreadable text, cropped product, or jarring cut, then re-export.
4. Hand over:
   - Final MP4 path, dimensions, duration, file size
   - Which product photos were upscaled (with before/after resolution)
   - Which scenes were generated vs. real photos
   - Honest note on audio (agent cannot listen—ask user to watch and listen once) and any weak spot worth improving.
