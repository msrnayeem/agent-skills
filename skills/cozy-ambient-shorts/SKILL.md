---
name: cozy-ambient-shorts
description: >-
  Create cozy, aesthetic, fantasy/fandom ambient ASMR & storytelling videos in both
  vertical Reel/Short format (9:16, 15s–3m) and full horizontal YouTube format
  (16:9, 5–15+ min). Use this skill when the user wants to plan, generate visuals/audio
  for, or render cozy ambient videos, long-form narrated bedtime/folklore stories,
  study-session teasers, or mood edits with word-synced captions and layered ASMR soundscapes.
---

# Cozy Ambient Shorts Creator

Build vertical 9:16 cozy/ambient ASMR Shorts (15–35 seconds) featuring immersive
atmospheric visuals, layered sensory audio (rain, fireplace, café murmur, gentle
orchestral/music-box underscore), and clean serif or pill-card typography.

For visual templates, safe zones, color/font specs, image-generation prompts, and
audio targets, read [templates-and-style.md](./references/templates-and-style.md).

## Variation Rule (No Two Videos Alike)

Never produce consecutive Shorts with the same template, color palette, narrator
voice, pacing, or transition pattern. Vary at least **4 dimensions** per video:

- **Template**: Rotate across `fullbleed-montage`, `letterbox-teaser`, and `mood-edit`.
- **Theme (`--theme`)**: Rotate across `apothecary`, `midnight-rain`,
  `autumn-hearth`, `winter-nordic`, `emerald-library`, or leave `--theme random`
  (default) so color grade and typography palettes differ automatically.
- **Motion & Transitions**: Leave `--transition random` (default) so camera
  moves (`push-in`, `pull-out`, `pan-left`, `pan-right`, `pan-up`, `pan-down`)
  and transitions (`dissolve`, `smoothleft`, `smoothright`, `smoothup`,
  `smoothdown`, `radial`, `fadeblack`, `fade`) shuffle uniquely per video.
- **Voice & Delivery**: Alternate expressive narrator voices (e.g.
  `en-US-AvaMultilingualNeural`, `en-US-EmmaMultilingualNeural`,
  `en-GB-SoniaNeural`, `en-US-BrianMultilingualNeural`) and pure-ASMR
  non-narrated episodes.
- **Story Structure & Shot Count**: Vary between 2, 3, 4, or 5 scenes, 15s vs
  22–32s pacing, and different hooks (second-person immersion, folklore
  mystery, POV study teaser, atmospheric mood question).

## Workflow

### 0. Ask the User First (Intake)

Before generating any images, voiceovers, or rendering, **always ask the user**
(using `ask_question` or a short structured prompt) to confirm:

1. **Format**: Vertical Reel/Short (`reel`, 9:16) or Full YouTube Video (`full`, 16:9).
2. **Duration**: Short teaser (15–35s), medium story (1–3 min), or long-form story (5–15+ min).
3. **Story / Setting**: Their own story idea, or ask you to propose 2–3 original concepts.
4. **Tone & Audio**: Expressive storytelling narration (choose voice style), pure ASMR ambience (no voice), or both; plus soundscape mood (rain/thunder, crackling fireplace, train/wind, café murmur).
5. **Captions**: Word-highlighted compact captions (`.ass`), minimal title/prompt only, or no captions.

Only proceed to Step 1 once the user confirms these choices (or explicitly says "pick for me").

### 1. Define Concept & Pick a Template

Confirm (or propose) the short's core parameters:

- **Theme / Setting**: e.g., rainy Hogwarts library, cozy Hogsmeade tea shop,
  fireplace common room, autumn cabin study.
- **Template** (pick one from [templates-and-style.md](./references/templates-and-style.md)):
  1. `fullbleed-montage` — 2–3 full-bleed 9:16 aesthetic shots (still images with
     slow Ken Burns zoom/pan or short video loops) with pastel/cream pill title cards.
  2. `letterbox-teaser` — 16:9 POV/ambient video clip centered on a black 9:16
     canvas, gold/cream serif title + subtitle in the top bar, and a CTA
     (`FULL VIDEO ON THE CHANNEL`) in the bottom bar.
  3. `mood-edit` — Full-bleed warm-graded multi-shot edit with uppercase prompt
     text, optional soft glow/vignette, and subtle bottom watermark.
- **Format & Duration**:
  - **Reel / Short (`--format reel`, 1080×1920, 9:16)**: 15–60s teasers, loops,
    or micro-stories.
  - **Full Video (`--format full`, 1920×1080, 16:9)**: **5+ minutes (300–900s)**
    long-form narrated stories or immersive study/sleep ambience. Use `--duration auto`
    with `--voice` so the video automatically matches the full narration length!
  - **Anti-Boredom Shot Pacing (`--shot-seconds 15`)**: Never hold a single
    static image for 45–60+ seconds. Cut or reframe every **12–18 seconds**
    (up to 24 dynamic cuts per video) using distinct scenes, detail crops,
    camera moves, and transitions (`build_short.mjs` does this automatically
    for videos longer than 45s).
- **Audio mood**: Pure ASMR ambience (rain/thunder, crackling fire, café clinks)
  and/or soft orchestral/music-box underscore.
- **Text overlays**: Title, subtitle/prompt, optional CTA, optional watermark.
  Keep the upper-middle safe zone clear if the user plans to add a native
  YouTube Shorts Q&A sticker in the YouTube app.

### 2. Gather or Generate Assets

- **Visuals**:
  - If the user provides video clips or images, inspect them first (`ffprobe` or
    `read_file`) to verify aspect ratio and quality.
  - If generating new visuals for `fullbleed-montage` or `mood-edit`, invoke the
    `image-generator` subagent to create 2–3 cohesive 9:16 vertical scenes using
    the prompt guidelines in [templates-and-style.md](./references/templates-and-style.md).
    Save generated assets in a dedicated project subfolder (e.g. `./assets/`).
- **Audio**:
  - Use user-provided ambience/music tracks (`.mp3`, `.wav`, `.m4a`), or keep
    the original audio from a POV video clip.
  - If no audio track is supplied and the input is still images, pass
    `--synth-ambience rain` or `--synth-ambience fire` to `scripts/build_short.mjs`
    to synthesize a gentle placeholder rain/fireplace ambience bed until real
    foley is swapped in.
  - For **storytelling / narrated Shorts**, generate an expressive neural
    voiceover (e.g. `en-US-AvaMultilingualNeural` via `msedge-tts` with
    `wordBoundaryEnabled: true`) and export a compact 2–3 word active-highlighted
    `.ass` subtitle file, then pass `--voice` and `--subtitles` to mix the
    narration cleanly over the ducked ambience bed.

### 3. Render the Short

Run [scripts/build_short.mjs](./scripts/build_short.mjs) with Node.js and FFmpeg.

Examples:

```powershell
# 1. Full 5+ minute horizontal storytelling video (16:9, auto-matched to narration length)
node .agents/skills/cozy-ambient-shorts/scripts/build_short.mjs `
  --format full `
  --template mood-edit `
  --inputs assets/ch1.jpg assets/ch2.jpg assets/ch3.jpg assets/ch4.jpg assets/ch5.jpg assets/ch6.jpg `
  --voice assets/story-5min-voice.mp3 `
  --subtitles assets/story-5min.ass `
  --synth-ambience rain `
  --duration auto `
  --title "THE MIDNIGHT APOTHECARY" `
  --subtitle "A 5-MINUTE RAINY TALE" `
  --output output/midnight-apothecary-full.mp4

# 2. Vertical Reel/Short animated storytelling montage (9:16, word-synced .ass captions)
node .agents/skills/cozy-ambient-shorts/scripts/build_short.mjs `
  --format reel `
  --template fullbleed-montage `
  --inputs assets/scene-01.jpg assets/scene-02.jpg assets/scene-03.jpg assets/scene-04.jpg `
  --voice assets/story-voice.mp3 `
  --subtitles assets/story-captions.ass `
  --synth-ambience rain `
  --transition random `
  --animate all `
  --title "THE MIDNIGHT" `
  --subtitle "APOTHECARY" `
  --duration auto `
  --output output/the-midnight-apothecary-reel.mp4

# 2. Letterboxed POV ambience teaser from a 16:9 clip
node .agents/skills/cozy-ambient-shorts/scripts/build_short.mjs `
  --template letterbox-teaser `
  --inputs assets/library-pov.mp4 `
  --title "LIBRARY STUDY SESSION" `
  --subtitle "with thunderstorm sounds" `
  --cta "FULL VIDEO ON THE CHANNEL" `
  --duration 15 `
  --output output/library-study-session.mp4

# 3. Warm mood edit with watermark and prompt text
node .agents/skills/cozy-ambient-shorts/scripts/build_short.mjs `
  --template mood-edit `
  --inputs assets/couch-clip.mp4 assets/fireplace-clip.mp4 `
  --audio assets/orchestral-warm.mp3 `
  --title "FOUND LOVE OR STILL LOOKING?" `
  --watermark "ASMR WEEKLY" `
  --duration 30 `
  --output output/cozy-valentines.mp4
```

Use `--dry-run` first to verify the generated FFmpeg filtergraph and command
before rendering.

### 4. Verify Output Quality

Always verify the rendered `.mp4` before handing it off:

1. **Technical check** with `ffprobe`:
   - Vertical 9:16 (`1080x1920` or `720x1280`), H.264 (`yuv420p`), AAC stereo
     44.1 kHz, exact target duration.
2. **Visual & audio review**:
   - Inspect the rendered video with `read_file` (`VideoOptions`: `FPS: 0.5`,
     `MediaResolution: medium`, `ContentLayers: ["frames", "audio"]`).
   - Confirm text is readable, centered inside YouTube Shorts safe zones, and
     not clipping; transitions are smooth; audio fades cleanly without harsh
     peaks.
3. **Delivery**:
   - Present the output file link along with a ready-to-paste YouTube Shorts
     title, pinned-comment/Q&A sticker prompt, and 4–6 targeted hashtags.
