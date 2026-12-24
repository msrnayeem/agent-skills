---
name: motion-studio
description: Turns one sentence into a finished short film made with code (three.js, Blender, HTML motion, physics, sound). Use when the user asks for a cinematic 3D shot, product film, motion graphics, launch video, explainer, looping hero animation, game-like scene or "make this clip look real", or wants an existing render to look less fake. Picks 1 to 3 GitHub repos that fit, builds on a deterministic clock, looks at its own frames, fixes the most fake things, checks motion with numbers, adds sound and exports an MP4. Not for editing footage that is already shot, and not for AI video generators.
license: MIT
---

# Motion Studio

Goal: a short film that a stranger would stop for, made from code, with every frame reproducible.

The loop is the skill: **brief, block out, look, fix the worst thing, repeat.** Repos only save time inside it.
Quality comes from how many times you look at your own frames and how honest you are about them.

## Ground rules

- Look at frames with your own eyes (open the PNG). "The code looks right" is not a check.
- Same `t`, same frame. No `Date`, no unseeded random, no state that depends on earlier frames unless it is baked.
- Ask before you install, download or open anything outside the project. Say the name, why, rough size and licence.
- Never edit things you did not make in a Blender or Unreal file. Work in a copy or your own collection.
- Do not copy real brands, logos, famous characters or a living artist's scene. Build a subject of your own.
- Report what is true: what was rendered, at what size, what still looks weak.

## 1. Write the shot brief

Turn the request into a brief of 8 to 12 lines before any code. Fill gaps with your own choice and say which
ones you chose. Ask only when the answer changes the engine, the length or the money.

| Line | What it must contain |
|---|---|
| Idea | one sentence, with a change in it: something is different at the end |
| Hero | the one thing people should remember, and its real size in metres |
| Frame | size, fps, length, where the text or UI will sit on top |
| Camera | lens in mm, height, one move with a reason |
| Light | where the key comes from, how warm, what stays dark |
| Material | 2 or 3 surfaces with their flaws: scratches, dust, wet edges |
| Motion | what drives it: weight, wind, engine, hand. When it hits, when it rests |
| Sound | the 3 to 6 things we hear and the moment each one lands |
| First and last frame | why frame 0 stops the scroll, how the end holds or loops |
| Done when | 3 checks you can fail |

A worked example and the usual gaps: [references/brief.md](references/brief.md).

## 2. Choose the engine

| Pick | When | Do not pick it when |
|---|---|---|
| **Browser page** (three.js, HTML, canvas) | default. Fast to look at, exact frames, no app needed | you need true photoreal interiors or hair |
| **Blender** (Cycles or Eevee) | photoreal light, cloth, complex models, and Blender is installed | the film is flat design or the deadline is minutes |
| **Unreal** | the user already has a project and wants a playable world | you only need a clip |

Check what is there before you decide: `node -v`, `ffmpeg -version`, `blender --version`, GPU and its memory.
A missing app is a reason to pick another route, not to install it silently.

## 3. Choose 1 to 3 repos

One repo for the thing that is hardest in this shot. A second only if it does a different job. Three is the limit.
If plain three.js or plain HTML can do it, take none.

| Repo | Take it for | Leave it when |
|---|---|---|
| Three.js | any 3D in a browser | the shot is flat 2D |
| Postprocessing | lights that glow, focus, grain on a three.js scene | the light itself is still wrong. Fix that first |
| GPU Pathtracer | product stills and slow shots with soft shadows | no WebGPU, or hundreds of frames on a weak GPU |
| LYGIA | noise and lighting functions inside your own shaders | paid client work without their licence (noncommercial) |
| three.quarks | spray, sparks, smoke, dust, trails | you need liquid that fills or pours |
| Rapier | vehicles, stacks, joints, things that fall and roll | one object moves on one curve |
| Genesis | soft bodies, cloth, liquid, sand solved together | a fake would do: it is a heavy Python and GPU setup |
| CesiumJS | a real place at real coordinates | an invented city, or you cannot show map credits |
| meshoptimizer | heavy glTF scenes that must load or play fast | the scene already runs fine |
| MCP for Blender | Claude working in a live Blender scene | no Blender. Headless `blender -b -P script.py` also works without it |
| Blender Skills | know-how for sand, cloth, foliage, light | no Blender link. Copy only the 2 to 4 skills you need |
| Infinigen | plants and rooms where every copy differs | one hero tree, or Windows and full terrain |
| UniRig | bones for a model that has none | no NVIDIA card with 8 GB, or the walk itself is missing: it makes no motion |
| Unreal MCP | placing actors and Blueprints in Unreal by chat | anything new: not updated since April 2025, no licence file. Look for a maintained one |
| GSAP | timelines, text, exact eases | physics should drive it |
| Lottie | light vector cartoons that must play in apps | 3D or a texture heavy look |
| HyperFrames | a cut film from HTML scenes with captions and audio | one continuous 3D shot: render that yourself |
| Tone.js | music and hits locked to the picture | you already have a finished track |

Install steps, licence, traps and how to drive each one frame by frame: [references/repos.md](references/repos.md).
Read only the entries you picked. Repos change, so check the README before you install.

Then ask once, in one message: *"I want to add X (what for, licence, size). OK?"* Pin the version and keep it
in the project folder. If the user says no, build it by hand and say what you lose.

## 4. One clock

Everything is a function of `t`. A page exposes this small contract, the scripts below rely on it:

```js
window.studio = {
  width: 1080, height: 1350, fps: 60, duration: 8,
  ready,                 // Promise: fonts, models, textures, baked physics
  seek(t) {},            // draw exactly this moment, may return a Promise
  probe(t) {},           // optional: { wheel: [x, y, z], foot: [x, y, z] } for motion checks
  contacts: {},          // optional: { foot: [[1.2, 1.6]] } seconds when it must not slide
  hits: []               // optional: seconds where a sudden stop is on purpose
};
```

- Start from [assets/stage.html](assets/stage.html). It also handles `?t=2.5` and live preview.
- Physics, particles and cloth: simulate once with a fixed step, store the result, read it by `t`.
- Random: seeded only. Replace `Math.random` before a library loads if that library uses it.
- Blender: set `scene.frame_set(f)`, bake simulations to a cache, fix the seed, and keep one script that rebuilds the scene.

## 5. Block out first

Grey shapes, real sizes, final camera, final timing. No textures yet. Render 6 stills and a sheet:

```bash
python "${CLAUDE_SKILL_DIR}/scripts/shoot.py" index.html --stills 6 --out out/block
```

It needs Python with `playwright`, Chrome and ffmpeg. Python may be called `python3` or `py` here. If something is
missing, ask before you install it.

Open `out/block/sheet.png`. Move on only if you can tell the idea from the six pictures alone, the hero is the
biggest or brightest thing, and frame 0 already works as a poster. If two neighbours on the sheet look the same, that
stretch of time is wasted: start the move earlier or shorten the film. Changing the camera now costs a minute.

Use `--scale 0.5` for drafts and `--software` when there is no free GPU. The first run prints seconds per still:
multiply before you promise a render time. Keep every round in its own folder so you can go back.

## 6. The look loop

1. Light first, on grey. One key, one reason for it to exist, real dark areas.
2. Then materials with flaws, then small detail near the camera, then atmosphere.
3. Render the 6 stills again at final size. Open the sheet, then two frames at 100%.
4. Write down **the three most fake things**, worst first. Be specific: "shadow under the wheel is grey and
   floats", not "improve realism". [references/fake-list.md](references/fake-list.md) has the usual suspects and fixes.
5. Fix number one only. One change per round: two at once and you cannot tell which one helped. Render the same frames,
   put old and new side by side (command below). If it is not better, undo it. After any change to a big surface or a light,
   check the exposure again: blown out white is the usual price.
6. Go back to 3.

```bash
ffmpeg -nostdin -y -i out/look1/t_003.50.png -i out/look2/t_003.50.png -filter_complex hstack out/compare.png
```

Three rounds is the minimum for a clip, six to ten is normal for a hero shot. Stop when the three things left are
ones a viewer would not name, or when two rounds in a row change nothing you can see. If you can start subagents,
let a fresh one judge the sheet without telling it what you fixed.

## 7. Check the motion with numbers

Stills hide bad motion. Expose `probe`, then:

```bash
python "${CLAUDE_SKILL_DIR}/scripts/shoot.py" index.html --probe out/probe.json --repeat 1.37 --loop
python "${CLAUDE_SKILL_DIR}/scripts/motion.py" out/probe.json
```

| Check | Pass |
|---|---|
| Same `t` twice (`--repeat`) | identical image |
| Sudden speed change in one frame | only at times listed in `hits` |
| Contact slide | under 1% of the hero's size while it should stand still |
| Loop seam (`--loop`, only if it loops) | SSIM of `seek(0)` and `seek(duration)` at least 0.999, and no speed jump at the seam |
| First frame | hero visible, not black, not a fade |
| Last frame | holds 1 to 2.5 s when there is something to read |

Then make a small fast draft (half size, 30 fps) and look at a strip of 8 frames in a row around each hit.
How to read the numbers and what good weight looks like: [references/motion.md](references/motion.md).

## 8. Sound

Sound is half of the feeling. Plan it from the hit list, not after the fact.

- Layers: a room or air bed, the thing itself, the hits, then music under it.
- Land hits within one or two frames of the picture. Vary repeated sounds in pitch and level.
- Render to a WAV of the exact film length. Aim near -14 LUFS with true peak at or below -1 dB.
- You cannot hear it. Measure loudness, look at the waveform against the hit list, and tell the user to listen.

Recipes: [references/sound-export.md](references/sound-export.md).

## 9. Final render and export

Ask before a render that will take long, and give an estimate from 10 timed frames. Then:

```bash
python "${CLAUDE_SKILL_DIR}/scripts/shoot.py" index.html --frames --out out/frames
ffmpeg -nostdin -y -framerate 60 -i out/frames/f_%05d.png -i sound.wav \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 16 -profile:v high \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -t 8 -movflags +faststart film.mp4
```

Set `-framerate` and `-t` to your fps and length. Keep `-nostdin`: without it ffmpeg can hang when an agent runs it.
Frames already on disk are skipped, so a stopped render continues. Delete the folder if the scene changed.
Finish with `ffprobe` for size, fps, length and audio, then open the first, middle and last frame **of the MP4**.

## 10. Hand over

Give the user: the file path, length and size, the brief in two lines, repos used with licences, what you checked
with the numbers, and the honest weak spots. If a check failed or you skipped one, say so. Never call a draft final.

## Limits

- Long photoreal films need hours and a strong GPU. Say it early and offer a shorter shot that will look better.
- People up close are the hardest thing here. Prefer hands off screen, backs, silhouettes, objects.
- Software rendering works for stills and simple pages. It is slow for full films.
- You judge pictures from stills. The user should watch the draft once before the final render.
