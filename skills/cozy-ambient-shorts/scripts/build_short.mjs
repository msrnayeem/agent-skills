#!/usr/bin/env node
/**
 * Build cozy ambient 9:16 YouTube Shorts using FFmpeg.
 *
 * Templates modeled on cozy/ASMR ambience channels:
 *   1. fullbleed-montage : Full-bleed 9:16 shots (images w/ Ken Burns or videos) + pill title cards
 *   2. letterbox-teaser  : 16:9 POV/ambient video on black 9:16 canvas + gold serif top/bottom bars
 *   3. mood-edit         : Full-bleed warm-graded multi-shot edit + clean prompt text & watermark
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".bmp"]);

function printHelp() {
  console.log(`Usage: node build_short.mjs --inputs <file1> [file2 ...] --output <out.mp4> [options]

Options:
  --format <mode>         reel (1080x1920, 9:16) | full (1920x1080, 16:9) (default: reel)
  --template <name>       fullbleed-montage | letterbox-teaser | mood-edit (default: fullbleed-montage)
  --inputs <f1> [f2 ...]  One or more input image or video files (required)
  --audio <file>          Optional ambient/music audio file
  --voice <file>          Optional narration voiceover audio file (mixed over ambience)
  --subtitles <srt|ass>   Optional .srt or .ass subtitle file for storytelling captions
  --synth-ambience <type> none | rain | fire (default: none)
  --title <text>          Primary title or prompt text
  --subtitle <text>       Secondary subtitle text
  --cta <text>            Bottom CTA text for letterbox-teaser (default: "FULL VIDEO ON THE CHANNEL")
  --watermark <text>      Optional bottom channel watermark
  --duration <sec|auto>   Target duration in seconds, or "auto" to match --voice (default: auto if --voice, else 15)
  --shot-seconds <sec>    Max seconds per visual shot before cutting/reframing (default: 15 for >45s videos)
  --theme <name>          apothecary | midnight-rain | autumn-hearth | winter-nordic | emerald-library | random (default: random)
  --transition <type>     fade | dissolve | smoothleft | smoothup | cycle | random (default: random)
  --animate <mode>        none | glow | rain | all (default: all for images)
  --seed <num>            Optional integer seed for reproducible motion/transition variation
  --resolution <WxH>      Override output resolution (e.g. 1920x1080 or 1080x1920)
  --fps <num>             Output frame rate (default: 24)
  --output <file>         Output .mp4 file path (required)
  --dry-run               Print the FFmpeg command without executing
  -h, --help              Show this help message`);
}

function parseArgs(argv) {
  const args = {
    format: "reel",
    template: "fullbleed-montage",
    inputs: [],
    audio: "",
    voice: "",
    subtitles: "",
    synthAmbience: "none",
    title: "",
    subtitle: "",
    cta: "FULL VIDEO ON THE CHANNEL",
    watermark: "",
    duration: null,
    shotSeconds: null,
    theme: "random",
    transition: "random",
    animate: "all",
    seed: null,
    resolution: "",
    fps: 24,
    output: "",
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === "-h" || tok === "--help") {
      args.help = true;
    } else if (tok === "--dry-run") {
      args.dryRun = true;
    } else if (tok === "--inputs") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        args.inputs.push(argv[++i]);
      }
    } else if (tok === "--format") {
      args.format = argv[++i];
    } else if (tok === "--template") {
      args.template = argv[++i];
    } else if (tok === "--audio") {
      args.audio = argv[++i];
    } else if (tok === "--voice") {
      args.voice = argv[++i];
    } else if (tok === "--subtitles") {
      args.subtitles = argv[++i];
    } else if (tok === "--synth-ambience") {
      args.synthAmbience = argv[++i];
    } else if (tok === "--title") {
      args.title = argv[++i];
    } else if (tok === "--subtitle") {
      args.subtitle = argv[++i];
    } else if (tok === "--cta") {
      args.cta = argv[++i];
    } else if (tok === "--watermark") {
      args.watermark = argv[++i];
    } else if (tok === "--duration") {
      const val = argv[++i];
      args.duration = val === "auto" ? "auto" : Number(val);
    } else if (tok === "--shot-seconds") {
      args.shotSeconds = Number(argv[++i]);
    } else if (tok === "--theme") {
      args.theme = argv[++i];
    } else if (tok === "--transition") {
      args.transition = argv[++i];
    } else if (tok === "--animate") {
      args.animate = argv[++i];
    } else if (tok === "--seed") {
      args.seed = Number(argv[++i]);
    } else if (tok === "--resolution") {
      args.resolution = argv[++i];
    } else if (tok === "--fps") {
      args.fps = Number(argv[++i]);
    } else if (tok === "--output") {
      args.output = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${tok}`);
    }
  }
  return args;
}

function findFont(preferred) {
  const winDir = process.env.WINDIR || "C:\\Windows";
  const fontDirs = [
    path.join(winDir, "Fonts"),
    "/usr/share/fonts",
    "/System/Library/Fonts",
  ];
  for (const name of preferred) {
    for (const dir of fontDirs) {
      const candidate = path.join(dir, name);
      if (fs.existsSync(candidate)) {
        return candidate.replace(/\\/g, "/").replace(/:/g, "\\:");
      }
    }
  }
  return "";
}

function escapeText(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/\n/g, "\\n");
}

function isImage(filePath) {
  return IMAGE_EXTS.has(path.extname(filePath).toLowerCase());
}

function probeDuration(filePath) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8" }
  );
  const val = Number((res.stdout || "").trim());
  return Number.isFinite(val) && val > 0 ? val : null;
}

function probeHasAudio(filePath) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "a",
      "-show_entries",
      "stream=codec_type",
      "-of",
      "csv=p=0",
      filePath,
    ],
    { encoding: "utf8" }
  );
  return Boolean((res.stdout || "").trim());
}

const THEMES = {
  apothecary: {
    grade: "colorbalance=rs=0.04:gs=0.01:bs=-0.03,eq=contrast=1.03:saturation=1.06:brightness=0.01,vignette=PI/5",
    pillBg: "#D9A7C7@0.92",
    pillFg: "white",
    subBg: "#F7EAD9@0.95",
    subFg: "#2B1B17",
    barTitle: "#EBD9B4",
    barSub: "#D6C3A0",
  },
  "midnight-rain": {
    grade: "colorbalance=rs=-0.04:gs=0.00:bs=0.07:rm=-0.02:bm=0.04,eq=contrast=1.05:saturation=0.96:brightness=-0.02,vignette=PI/4",
    pillBg: "#2C3E57@0.90",
    pillFg: "#F4EFE6",
    subBg: "#E6D5B8@0.94",
    subFg: "#1A222E",
    barTitle: "#E8D8B5",
    barSub: "#B8C7D9",
  },
  "autumn-hearth": {
    grade: "colorbalance=rs=0.08:gs=0.03:bs=-0.06:rm=0.05:bm=-0.04,eq=contrast=1.05:saturation=1.10:brightness=-0.01,vignette=PI/4",
    pillBg: "#9E472A@0.92",
    pillFg: "#FFF5E8",
    subBg: "#F3DEC0@0.95",
    subFg: "#2E170F",
    barTitle: "#F2C98A",
    barSub: "#DFB88C",
  },
  "winter-nordic": {
    grade: "colorbalance=rs=-0.03:gs=0.02:bs=0.06,eq=contrast=1.04:saturation=0.92:brightness=0.01,vignette=PI/5",
    pillBg: "#4B657A@0.90",
    pillFg: "#F7FAFC",
    subBg: "#EAF0F6@0.94",
    subFg: "#1B2936",
    barTitle: "#E6EEF5",
    barSub: "#B9CADA",
  },
  "emerald-library": {
    grade: "colorbalance=rs=-0.02:gs=0.04:bs=-0.02:rm=0.02,eq=contrast=1.05:saturation=1.04:brightness=-0.02,vignette=PI/4",
    pillBg: "#234235@0.92",
    pillFg: "#F3E5C2",
    subBg: "#EFE3C6@0.95",
    subFg: "#1B2B23",
    barTitle: "#EBD9B4",
    barSub: "#C5D4C8",
  },
};

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleWith(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildCommand(args) {
  const validTemplates = new Set(["fullbleed-montage", "letterbox-teaser", "mood-edit"]);
  if (!validTemplates.has(args.template)) {
    throw new Error(`Invalid --template '${args.template}'.`);
  }
  if (!args.inputs.length) {
    throw new Error("At least one file is required for --inputs.");
  }
  if (!args.output) {
    throw new Error("--output is required.");
  }

  if (!args.resolution) {
    if (args.format === "full") {
      args.resolution = "1920x1080";
    } else if (args.format === "reel") {
      args.resolution = "1080x1920";
    } else {
      throw new Error(`Invalid --format '${args.format}'. Use 'reel' or 'full'.`);
    }
  }

  const resParts = args.resolution.toLowerCase().split("x");
  if (resParts.length !== 2) {
    throw new Error(`Invalid --resolution '${args.resolution}'. Expected WxH (e.g. 1080x1920 or 1920x1080).`);
  }
  const width = Number(resParts[0]);
  const height = Number(resParts[1]);
  const isLandscape = width > height;
  const fps = args.fps;

  let duration = args.duration;
  if (duration === null || duration === "auto") {
    if (args.voice) {
      if (!fs.existsSync(args.voice)) {
        throw new Error(`Voiceover file not found: ${args.voice}`);
      }
      const vDur = probeDuration(args.voice);
      duration = vDur ? Math.ceil(vDur + 2.5) : 300;
    } else {
      duration = 15;
    }
  }
  args._resolvedDuration = duration;

  for (const inp of args.inputs) {
    if (!fs.existsSync(inp)) {
      throw new Error(`Input file not found: ${inp}`);
    }
  }

  const serifBold = findFont(["georgiab.ttf", "georgia.ttf", "pala.ttf", "times.ttf"]);
  const serifReg = findFont(["georgia.ttf", "pala.ttf", "times.ttf"]);
  const sansFont = findFont(["seguisb.ttf", "segoeui.ttf", "arial.ttf"]);

  const seed =
    Number.isFinite(args.seed) && args.seed !== null
      ? args.seed
      : hashString(`${args.output}:${args.title}:${Date.now()}`);
  const rng = makeRng(seed);

  const themeNames = Object.keys(THEMES);
  const resolvedThemeName =
    args.theme === "random"
      ? themeNames[Math.floor(rng() * themeNames.length)]
      : args.theme;
  if (!THEMES[resolvedThemeName]) {
    throw new Error(`Invalid --theme '${args.theme}'. Choose: ${themeNames.join(", ")}, or random.`);
  }
  const theme = THEMES[resolvedThemeName];
  args._resolvedTheme = resolvedThemeName;
  args._resolvedSeed = seed;

  const motionPool = shuffleWith(
    ["push-in", "pan-right", "pull-out", "pan-left", "pan-up", "pan-down"],
    rng
  );
  const transitionPool = shuffleWith(
    ["dissolve", "smoothleft", "smoothright", "smoothup", "smoothdown", "fade", "radial", "fadeblack"],
    rng
  );

  const cmdArgs = ["-y"];
  const filterParts = [];

  const nOrig = args.inputs.length;
  const maxShotSec = args.shotSeconds || (duration > 45 ? 15 : duration);
  const targetShots = Math.max(nOrig, Math.min(24, Math.ceil(duration / maxShotSec)));

  // Expand shot list for long-form videos so no single image stays on screen too long
  const shotSpecs = [];
  const cropModes = ["full", "detail-left", "detail-right", "detail-center"];
  for (let s = 0; s < targetShots; s++) {
    const inp = args.inputs[s % nOrig];
    const pass = Math.floor(s / nOrig);
    const cropMode = pass === 0 ? "full" : cropModes[(s + pass) % cropModes.length];
    shotSpecs.push({ inp, cropMode });
  }

  const n = shotSpecs.length;
  const xfadeDur = n > 1 ? 0.8 : 0.0;
  const segDur = (duration + xfadeDur * (n - 1)) / n;

  // 1. Visual inputs
  for (const { inp } of shotSpecs) {
    if (isImage(inp)) {
      // Single-frame input for zoompan (avoids -loop 1 reset/jitter)
      cmdArgs.push("-i", inp);
    } else {
      cmdArgs.push("-stream_loop", "-1", "-t", segDur.toFixed(3), "-i", inp);
    }
  }

  // 2. Audio input (external or synthesized placeholder) & optional voiceover
  let audioIdx = null;
  let nextIdx = shotSpecs.length;
  if (args.audio) {
    if (!fs.existsSync(args.audio)) {
      throw new Error(`Audio file not found: ${args.audio}`);
    }
    audioIdx = nextIdx++;
    cmdArgs.push("-stream_loop", "-1", "-t", duration.toFixed(3), "-i", args.audio);
  } else if (args.synthAmbience !== "none") {
    audioIdx = nextIdx++;
    const src =
      args.synthAmbience === "rain"
        ? `anoisesrc=color=pink:amplitude=0.08:sample_rate=44100:duration=${duration.toFixed(3)}`
        : `anoisesrc=color=brown:amplitude=0.12:sample_rate=44100:duration=${duration.toFixed(3)}`;
    cmdArgs.push("-f", "lavfi", "-i", src);
  }

  let voiceIdx = null;
  if (args.voice) {
    if (!fs.existsSync(args.voice)) {
      throw new Error(`Voiceover file not found: ${args.voice}`);
    }
    voiceIdx = nextIdx++;
    cmdArgs.push("-i", args.voice);
  }

  // 3. Per-clip scaling / framing / Ken Burns
  shotSpecs.forEach(({ inp, cropMode }, idx) => {
    const tag = `v${idx}`;
    const frames = Math.max(1, Math.round(segDur * fps));

    if (args.template === "letterbox-teaser") {
      if (isImage(inp)) {
        const boxH = Math.round((width * 9) / 16 / 2) * 2;
        const upW = width * 2;
        const upH = boxH * 2;
        const motion = motionPool[idx % motionPool.length];
        const zpExpr =
          motion === "pull-out" || motion === "pan-left"
            ? `z='1.08-0.08*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`
            : `z='1+0.08*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
        filterParts.push(
          `[${idx}:v]scale=${upW}:${upH}:force_original_aspect_ratio=increase:flags=lanczos,` +
            `crop=${upW}:${upH},` +
            `zoompan=${zpExpr}:d=${frames}:s=${width}x${boxH}:fps=${fps},` +
            `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,` +
            `format=yuv420p,setsar=1[${tag}]`
        );
      } else {
        filterParts.push(
          `[${idx}:v]scale=${width}:-2:force_original_aspect_ratio=decrease,` +
            `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,` +
            `fps=${fps},format=yuv420p,setsar=1[${tag}]`
        );
      }
    } else if (isImage(inp)) {
      // 2x-3x supersampling + varied cinematic camera motion & detail crops per shot
      const ss = frames > 400 ? 2 : 3;
      const upW = width * ss;
      const upH = height * ss;
      const preCrop =
        cropMode === "detail-left"
          ? `crop=iw*0.68:ih*0.68:iw*0.04:ih*0.18,`
          : cropMode === "detail-right"
            ? `crop=iw*0.68:ih*0.68:iw*0.28:ih*0.18,`
            : cropMode === "detail-center"
              ? `crop=iw*0.72:ih*0.72:iw*0.14:ih*0.14,`
              : "";
      const motion = motionPool[idx % motionPool.length];
      let zpExpr;
      if (motion === "push-in") {
        zpExpr = `z='1+0.12*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
      } else if (motion === "pull-out") {
        zpExpr = `z='1.12-0.12*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
      } else if (motion === "pan-right") {
        zpExpr = `z='1.10':x='(iw-iw/zoom)*(0.2+0.6*(on/${frames}))':y='ih/2-(ih/zoom/2)'`;
      } else if (motion === "pan-left") {
        zpExpr = `z='1.10':x='(iw-iw/zoom)*(0.8-0.6*(on/${frames}))':y='ih/2-(ih/zoom/2)'`;
      } else if (motion === "pan-up") {
        zpExpr = `z='1.10':x='iw/2-(iw/zoom/2)':y='(ih-ih/zoom)*(0.75-0.5*(on/${frames}))'`;
      } else {
        // pan-down
        zpExpr = `z='1.10':x='iw/2-(iw/zoom/2)':y='(ih-ih/zoom)*(0.25+0.5*(on/${frames}))'`;
      }
      filterParts.push(
        `[${idx}:v]${preCrop}scale=${upW}:${upH}:force_original_aspect_ratio=increase:flags=lanczos,` +
          `crop=${upW}:${upH},` +
          `zoompan=${zpExpr}:d=${frames}:s=${width}x${height}:fps=${fps},` +
          `format=yuv420p,setsar=1[${tag}]`
      );
    } else {
      filterParts.push(
        `[${idx}:v]scale=${width}:${height}:force_original_aspect_ratio=increase,` +
          `crop=${width}:${height},fps=${fps},format=yuv420p,setsar=1[${tag}]`
      );
    }
  });

  // 4. Cinematic transitions between scenes
  let currentV = "v0";
  if (n > 1) {
    const cycleList = ["dissolve", "smoothleft", "smoothup", "fade"];
    let prev = "v0";
    let offset = segDur - xfadeDur;
    for (let idx = 1; idx < n; idx++) {
      const nxt = `xf${idx}`;
      let tr = args.transition;
      if (args.transition === "random") {
        tr = transitionPool[(idx - 1) % transitionPool.length];
      } else if (args.transition === "cycle") {
        tr = cycleList[(idx - 1) % cycleList.length];
      }
      filterParts.push(
        `[${prev}][v${idx}]xfade=transition=${tr}:duration=${xfadeDur.toFixed(3)}:offset=${offset.toFixed(3)}[${nxt}]`
      );
      prev = nxt;
      offset += segDur - xfadeDur;
    }
    currentV = prev;
  }

  // 5. Theme-driven color grade, candle-flicker glow & falling rain/motes animation
  const gradeFilters = [theme.grade];
  if (args.animate === "glow" || args.animate === "all") {
    // Organic candle-flicker warmth breathing
    gradeFilters.push(
      "eq=brightness='0.018*sin(2*PI*t/2.4)+0.01*sin(2*PI*t/0.9)':eval=frame"
    );
  }
  if (gradeFilters.length) {
    filterParts.push(`[${currentV}]${gradeFilters.join(",")}[vgrade]`);
    currentV = "vgrade";
  }

  if (args.animate === "rain" || args.animate === "all") {
    // Subtle animated falling rain/sparkle overlay blended cleanly via screen
    const rw = Math.round(width / 2);
    const rh = Math.round(height / 2);
    filterParts.push(
      `color=c=black:s=${rw}x${rh}:r=${fps}:d=${duration.toFixed(3)},` +
        `noise=alls=22:allf=t+u,` +
        `lut=y='if(gt(val,244),220,0)':u=128:v=128,` +
        `boxblur=1:1,` +
        `scale=${width}:${height}:flags=bilinear,` +
        `tmix=frames=3:weights='1 2 1',format=yuv420p[rainfx]`
    );
    filterParts.push(
      `[${currentV}][rainfx]blend=c0_mode=screen:c0_opacity=0.22:c1_mode=normal:c2_mode=normal[vanim]`
    );
    currentV = "vanim";
  }

  // 6. Typography & overlays (adapts to both 9:16 reel and 16:9 full video)
  const scaleK = Math.min(width, height) / 1080;
  const drawFilters = [];
  const fontOpt = (fp) => (fp ? `fontfile='${fp}':` : "");

  if (args.template === "fullbleed-montage") {
    const titleEnable = args.voice ? ":enable='between(t,0.3,4.8)'" : "";
    if (args.title) {
      const fsize = Math.round((isLandscape ? 72 : 66) * scaleK);
      const padB = Math.round(20 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifBold)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=${theme.pillFg}:x=(w-text_w)/2:y=${isLandscape ? "h*0.38" : "h*0.36"}:` +
          `box=1:boxcolor=${theme.pillBg}:boxborderw=${padB}${titleEnable}`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round((isLandscape ? 46 : 42) * scaleK);
      const padB = Math.round(16 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=${theme.subFg}:x=(w-text_w)/2:y=${isLandscape ? "h*0.49" : "h*0.44"}:` +
          `box=1:boxcolor=${theme.subBg}:boxborderw=${padB}${titleEnable}`
      );
    }
  } else if (args.template === "letterbox-teaser") {
    if (args.title) {
      const fsize = Math.round(58 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifBold)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=${theme.barTitle}:x=(w-text_w)/2:y=h*0.16`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round(44 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=${theme.barSub}:x=(w-text_w)/2:y=h*0.21`
      );
    }
    if (args.cta && args.cta.toLowerCase() !== "none") {
      const fsize = Math.round(40 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.cta)}':` +
          `fontsize=${fsize}:fontcolor=${theme.barTitle}:x=(w-text_w)/2:y=h*0.79`
      );
    }
  } else if (args.template === "mood-edit") {
    const titleEnable = args.voice && isLandscape ? ":enable='between(t,0.3,4.8)'" : "";
    if (args.title) {
      const fsize = Math.round((isLandscape ? 54 : 44) * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(sansFont)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=white@0.95:x=(w-text_w)/2:y=${isLandscape ? "h*0.40" : "h*0.33"}:` +
          `shadowcolor=black@0.65:shadowx=2:shadowy=2${titleEnable}`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round((isLandscape ? 38 : 34) * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(sansFont)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=#F0E6D2@0.90:x=(w-text_w)/2:y=${isLandscape ? "h*0.48" : "h*0.38"}:` +
          `shadowcolor=black@0.65:shadowx=2:shadowy=2${titleEnable}`
      );
    }
  }

  if (args.watermark) {
    const fsize = Math.round(30 * scaleK);
    drawFilters.push(
      `drawtext=${fontOpt(serifBold)}text='${escapeText(args.watermark)}':` +
        `fontsize=${fsize}:fontcolor=white@0.80:x=(w-text_w)/2:y=${isLandscape ? "h*0.92" : "h*0.86"}:` +
        `shadowcolor=black@0.5:shadowx=1:shadowy=1`
    );
  }

  if (args.subtitles) {
    if (!fs.existsSync(args.subtitles)) {
      throw new Error(`Subtitles file not found: ${args.subtitles}`);
    }
    const escapedSub = path
      .resolve(args.subtitles)
      .replace(/\\/g, "/")
      .replace(/:/g, "\\:");
    if (path.extname(args.subtitles).toLowerCase() === ".ass") {
      drawFilters.push(`ass='${escapedSub}'`);
    } else {
      const subStyle =
        "FontName=Georgia,FontSize=12,PrimaryColour=&H00F8F2E7,OutlineColour=&H80140E0C," +
        "BackColour=&H60000000,BorderStyle=1,Outline=1.2,Shadow=1,Alignment=2,MarginV=68,MarginL=28,MarginR=28";
      drawFilters.push(`subtitles='${escapedSub}':force_style='${subStyle}'`);
    }
  }

  const fadeOutStart = Math.max(0, duration - 0.5).toFixed(3);
  drawFilters.push("fade=t=in:st=0:d=0.35");
  drawFilters.push(`fade=t=out:st=${fadeOutStart}:d=0.5`);

  filterParts.push(`[${currentV}]${drawFilters.join(",")}[vout]`);

  // 7. Audio chain (optional voiceover mixed over ambience bed, normalized to -14 LUFS)
  let audioMap = null;
  const afadeOut = Math.max(0, duration - 0.8).toFixed(3);

  let bedTag = null;
  if (audioIdx !== null) {
    let extra = "";
    if (!args.audio && args.synthAmbience === "rain") {
      extra = "highpass=f=220,lowpass=f=4200,";
    } else if (!args.audio && args.synthAmbience === "fire") {
      extra = "highpass=f=60,lowpass=f=900,";
    }
    const bedVol = voiceIdx !== null ? "volume=0.26," : "";
    filterParts.push(
      `[${audioIdx}:a]${extra}${bedVol}atrim=0:${duration.toFixed(3)},asetpts=PTS-STARTPTS[abed]`
    );
    bedTag = "abed";
  } else if (!isImage(args.inputs[0]) && probeHasAudio(args.inputs[0])) {
    const bedVol = voiceIdx !== null ? "volume=0.26," : "";
    filterParts.push(
      `[0:a]${bedVol}atrim=0:${duration.toFixed(3)},asetpts=PTS-STARTPTS[abed]`
    );
    bedTag = "abed";
  }

  if (voiceIdx !== null && bedTag) {
    filterParts.push(
      `[${voiceIdx}:a]adelay=700|700,volume=1.15,apad=whole_dur=${duration.toFixed(3)},atrim=0:${duration.toFixed(3)},asetpts=PTS-STARTPTS[avox]`
    );
    filterParts.push(
      `[${bedTag}][avox]amix=inputs=2:duration=first:normalize=0,` +
        `loudnorm=I=-14:TP=-1.5:LRA=11,` +
        `afade=t=in:st=0:d=0.4,afade=t=out:st=${afadeOut}:d=0.8[aout]`
    );
    audioMap = "[aout]";
  } else if (voiceIdx !== null) {
    filterParts.push(
      `[${voiceIdx}:a]adelay=700|700,apad=whole_dur=${duration.toFixed(3)},atrim=0:${duration.toFixed(3)},asetpts=PTS-STARTPTS,` +
        `loudnorm=I=-14:TP=-1.5:LRA=11,` +
        `afade=t=in:st=0:d=0.4,afade=t=out:st=${afadeOut}:d=0.8[aout]`
    );
    audioMap = "[aout]";
  } else if (bedTag) {
    filterParts.push(
      `[${bedTag}]loudnorm=I=-14:TP=-1.5:LRA=11,` +
        `afade=t=in:st=0:d=0.4,afade=t=out:st=${afadeOut}:d=0.8[aout]`
    );
    audioMap = "[aout]";
  }

  cmdArgs.push("-filter_complex", filterParts.join(";"), "-map", "[vout]");
  if (audioMap) {
    cmdArgs.push("-map", audioMap, "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2");
  } else {
    cmdArgs.push("-an");
  }

  cmdArgs.push(
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-t",
    duration.toFixed(3),
    args.output
  );

  return cmdArgs;
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const ffCheck = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (ffCheck.error) {
    console.error("Error: ffmpeg not found on PATH.");
    process.exit(1);
  }

  let cmdArgs;
  try {
    cmdArgs = buildCommand(args);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (args.dryRun) {
    const rendered = ["ffmpeg", ...cmdArgs]
      .map((c) => (/\s/.test(c) ? `"${c}"` : c))
      .join(" ");
    console.log(rendered);
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(path.resolve(args.output)), { recursive: true });
  console.log(
    `Rendering ${args.output} (${args.format} ${args.resolution}, ${args.template}, theme=${args._resolvedTheme}, seed=${args._resolvedSeed}, ${args._resolvedDuration}s)...`
  );
  const res = spawnSync("ffmpeg", cmdArgs, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error("FFmpeg rendering failed.");
    process.exit(res.status || 1);
  }
  console.log(`Done: ${args.output}`);
}

main();
