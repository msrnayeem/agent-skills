# Cozy Ambient Shorts — Templates & Style Reference

Distilled from cozy fantasy/fandom ASMR YouTube Shorts (`ASMR WEEKLY` style).

## 1. Technical Specifications

| Property | Recommended Target | Notes |
| :--- | :--- | :--- |
| Aspect Ratio | `9:16` vertical | Standard YouTube Shorts / Reels / TikTok |
| Resolution | `1080x1920` (or `720x1280` draft) | Upscale/crop cleanly without stretching |
| Frame Rate | `24 fps` (cinematic/cozy) or `30 fps` (montage) | Smooth Ken Burns zoompan at 24–30 fps |
| Video Codec | H.264 (`libx264`), `yuv420p`, CRF `18–20` | Universal playback compatibility |
| Audio Codec | AAC stereo, `44100 Hz`, `192 kbps` | Smooth stereo ambience field |
| Loudness | `-14 LUFS`, true peak `-1.5 dBTP` | YouTube Shorts loudness target |
| Duration | `15s` (loop/teaser) or `25–36s` (mood edit) | Hook visually & aurally in the first 1.0s |

## 2. The Three Core Templates

### A. `fullbleed-montage` (e.g., *Hogsmeade Tea Shop*)
- **Layout**: Full-bleed `9:16` visuals. 2–3 shots of 5–8 seconds each with gentle
  slow zoom-in / pan (Ken Burns effect) and 0.6s cross-dissolves.
- **Typography**: Centered pill-box cards with serif lettering (e.g., Georgia /
  Palatino).
  - Primary card: soft pastel/blush or muted lavender box (`#D9A7C7` / `#E8C5D8`)
    with crisp white or deep espresso serif text.
  - Secondary card: warm cream box (`#F7EAD9`) with dark espresso text (`#2B1B17`).
- **Color Grade**: Soft warm highlights, slightly lifted shadows, dreamy contrast.
- **Audio**: Rich spatial ambience (porcelain clinks, quiet café murmur, subtle
  whimsical music-box or soft strings).

### B. `letterbox-teaser` (e.g., *Library Study Session*)
- **Layout**: `16:9` horizontal ambient/POV clip centered vertically on a solid
  black `#000000` `9:16` canvas (occupying roughly the middle 35–40% of height).
- **Typography**:
  - Top black bar: Warm antique gold/cream serif (`#EBD9B4`), uppercase title
    (`LIBRARY STUDY SESSION`) + slightly smaller lowercase/mixed subtitle
    (`with thunderstorm sounds`).
  - Bottom black bar: Clean uppercase serif CTA (`FULL VIDEO ON THE CHANNEL`).
  - Center-upper zone: Left clear for a native YouTube Shorts interactive Q&A
    sticker (e.g., *"Is it better to study with Rain?"*).
- **Audio**: Pure immersive ASMR foley & environmental bed (page turns, rain on
  glass, distant rolling thunder, subtle room tone). No loud music.

### C. `mood-edit` (e.g., *Spending Valentines by the Fire*)
- **Layout**: Full-bleed `9:16` multi-shot edit alternating between a cozy
  character/subject shot and an atmospheric detail shot (e.g., crackling hearth,
  rainy window, glowing lantern).
- **Typography**:
  - Upper-middle clean uppercase sans-serif prompt (`FOUND LOVE OR STILL LOOKING?`)
    in off-white with subtle drop shadow.
  - Bottom center subtle channel watermark (`ASMR WEEKLY`) in small serif caps.
- **Color Grade**: Warm amber/firelight shadows, gentle vignette (`PI/4`).
- **Audio**: Nostalgic orchestral swell or lo-fi ambient score layered over subtle
  fireplace crackle / rain bed.

## 3. YouTube Shorts Safe Zones (1080×1920)

Avoid placing critical text where platform UI overlaps:
- **Top margin**: Keep titles below `y = 220 px` (top ~11%).
- **Bottom margin**: Keep CTAs/watermarks above `y = 1520 px` (bottom ~20% is
  covered by channel handle, caption, and audio pill).
- **Right edge**: Keep text left of `x = 920 px` (right ~15% holds like/comment/share
  buttons).
- **Interactive Q&A Sticker zone**: If using a native YouTube Q&A sticker, leave
  `y = 460–760 px` uncluttered or place the prompt text immediately below it.

## 4. Visual Generation Prompt Patterns (`image-generator`)

When generating 9:16 scenes from scratch, aim for cohesive lighting and lens feel:

- **Wide establishing shot**:
  > Vertical 9:16 cinematic still of a cozy magical [setting, e.g., Victorian tea
  > shop in a snowy wizarding village], tall gothic arched windows with soft
  > morning sunlight, warm pastel and dark wood palette, delicate hanging
  > decorations, shallow depth of field, painterly photorealism, 35mm film grain,
  > no text, no watermark.
- **Intimate close-up detail shot**:
  > Vertical 9:16 cinematic close-up of a [focal object, e.g., vintage floral
  > porcelain teapot and steaming teacup on a rustic wooden table], soft rising
  > luminous steam, dreamy blurred cozy café background with warm bokeh,
  > magical cozy atmosphere, 50mm lens f/1.8, painterly photorealism, no text.
- **First-person study POV**:
  > Horizontal 16:9 first-person POV sitting at an old wooden desk in a grand
  > candlelit fantasy library at night, open aged leather spellbook in the
  > foreground, glowing green banker's lamp on the right, rain streaks on tall
  > arched windows in the blurred background, moody warm shadows, cinematic
  > realism, no text.

## 5. Audio Layering & Packaging Checklist

- **Fade in / Fade out**: 0.4s audio fade-in and 0.8s audio fade-out (or seamless
  crossfade loop for 15s ambience teasers).
- **Engagement hook**: Pair every Short with a low-friction question for the
  YouTube Q&A sticker or pinned comment (e.g., *"Rain or fireplace for studying?"*,
  *"Who are you bringing here?"*).
- **Hashtags**: 4–6 concise tags mixing fandom/aesthetic + ambience niche:
  e.g. `#cozyambience #asmr #rainysounds #studysession #fantasyvibes`.
