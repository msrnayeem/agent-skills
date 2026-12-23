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
  --template <name>       fullbleed-montage | letterbox-teaser | mood-edit (default: fullbleed-montage)
  --inputs <f1> [f2 ...]  One or more input image or video files (required)
  --audio <file>          Optional ambient/music audio file
  --voice <file>          Optional narration voiceover audio file (mixed over ambience)
  --subtitles <srt>       Optional .srt subtitle file for storytelling captions
  --synth-ambience <type> none | rain | fire (default: none)
  --title <text>          Primary title or prompt text
  --subtitle <text>       Secondary subtitle text
  --cta <text>            Bottom CTA text for letterbox-teaser (default: "FULL VIDEO ON THE CHANNEL")
  --watermark <text>      Optional bottom channel watermark
  --duration <sec>        Target duration in seconds (default: 15)
  --transition <type>     fade | dissolve | smoothleft | smoothup | cycle (default: cycle)
  --animate <mode>        none | glow | rain | all (default: all for images)
  --resolution <WxH>      Output resolution (default: 1080x1920)
  --fps <num>             Output frame rate (default: 24)
  --output <file>         Output .mp4 file path (required)
  --dry-run               Print the FFmpeg command without executing
  -h, --help              Show this help message`);
}

function parseArgs(argv) {
  const args = {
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
    duration: 15,
    transition: "cycle",
    animate: "all",
    resolution: "1080x1920",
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
      args.duration = Number(argv[++i]);
    } else if (tok === "--transition") {
      args.transition = argv[++i];
    } else if (tok === "--animate") {
      args.animate = argv[++i];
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

  const resParts = args.resolution.toLowerCase().split("x");
  if (resParts.length !== 2) {
    throw new Error(`Invalid --resolution '${args.resolution}'. Expected WxH (e.g. 1080x1920).`);
  }
  const width = Number(resParts[0]);
  const height = Number(resParts[1]);
  const fps = args.fps;
  const duration = args.duration;

  for (const inp of args.inputs) {
    if (!fs.existsSync(inp)) {
      throw new Error(`Input file not found: ${inp}`);
    }
  }

  const serifBold = findFont(["georgiab.ttf", "georgia.ttf", "pala.ttf", "times.ttf"]);
  const serifReg = findFont(["georgia.ttf", "pala.ttf", "times.ttf"]);
  const sansFont = findFont(["seguisb.ttf", "segoeui.ttf", "arial.ttf"]);

  const cmdArgs = ["-y"];
  const filterParts = [];

  const n = args.inputs.length;
  const xfadeDur = n > 1 ? 0.8 : 0.0;
  const segDur = (duration + xfadeDur * (n - 1)) / n;

  // 1. Visual inputs
  for (const inp of args.inputs) {
    if (isImage(inp)) {
      if (args.template === "letterbox-teaser") {
        cmdArgs.push("-loop", "1", "-t", segDur.toFixed(3), "-i", inp);
      } else {
        // Single-frame input for zoompan (avoids -loop 1 reset/jitter)
        cmdArgs.push("-i", inp);
      }
    } else {
      cmdArgs.push("-stream_loop", "-1", "-t", segDur.toFixed(3), "-i", inp);
    }
  }

  // 2. Audio input (external or synthesized placeholder) & optional voiceover
  let audioIdx = null;
  let nextIdx = args.inputs.length;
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
  args.inputs.forEach((inp, idx) => {
    const tag = `v${idx}`;
    const frames = Math.max(1, Math.round(segDur * fps));

    if (args.template === "letterbox-teaser") {
      filterParts.push(
        `[${idx}:v]scale=${width}:-2:force_original_aspect_ratio=decrease,` +
          `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,` +
          `fps=${fps},format=yuv420p,setsar=1[${tag}]`
      );
    } else if (isImage(inp)) {
      // 3x supersampling + varied cinematic camera motion per shot (zero jitter)
      const upW = width * 3;
      const upH = height * 3;
      const motionMode = idx % 4;
      let zpExpr;
      if (motionMode === 0) {
        // Smooth slow push-in
        zpExpr = `z='1+0.12*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
      } else if (motionMode === 1) {
        // Gentle zoom + slow pan right
        zpExpr = `z='1.10':x='(iw-iw/zoom)*(0.25+0.5*(on/${frames}))':y='ih/2-(ih/zoom/2)'`;
      } else if (motionMode === 2) {
        // Smooth slow pull-out
        zpExpr = `z='1.12-0.12*(on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'`;
      } else {
        // Gentle zoom + slow pan left
        zpExpr = `z='1.10':x='(iw-iw/zoom)*(0.75-0.5*(on/${frames}))':y='ih/2-(ih/zoom/2)'`;
      }
      filterParts.push(
        `[${idx}:v]scale=${upW}:${upH}:force_original_aspect_ratio=increase:flags=lanczos,` +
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
      const tr =
        args.transition === "cycle"
          ? cycleList[(idx - 1) % cycleList.length]
          : args.transition;
      filterParts.push(
        `[${prev}][v${idx}]xfade=transition=${tr}:duration=${xfadeDur.toFixed(3)}:offset=${offset.toFixed(3)}[${nxt}]`
      );
      prev = nxt;
      offset += segDur - xfadeDur;
    }
    currentV = prev;
  }

  // 5. Cozy color grade, candle-flicker glow & falling rain/motes animation
  const gradeFilters = [];
  if (args.template === "mood-edit") {
    gradeFilters.push("colorbalance=rs=0.06:gs=0.02:bs=-0.05:rm=0.04:bm=-0.03");
    gradeFilters.push("eq=contrast=1.04:saturation=1.08:brightness=-0.02");
    gradeFilters.push("vignette=PI/4");
  } else if (args.template === "fullbleed-montage") {
    gradeFilters.push("eq=contrast=1.03:saturation=1.06:brightness=0.01");
    gradeFilters.push("vignette=PI/5");
  }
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

  // 6. Typography & overlays
  const scaleK = width / 1080;
  const drawFilters = [];
  const fontOpt = (fp) => (fp ? `fontfile='${fp}':` : "");

  if (args.template === "fullbleed-montage") {
    const titleEnable = args.voice ? ":enable='between(t,0.3,4.2)'" : "";
    if (args.title) {
      const fsize = Math.round(66 * scaleK);
      const padB = Math.round(20 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifBold)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=white:x=(w-text_w)/2:y=h*0.36:` +
          `box=1:boxcolor=#D9A7C7@0.92:boxborderw=${padB}${titleEnable}`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round(42 * scaleK);
      const padB = Math.round(16 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=#2B1B17:x=(w-text_w)/2:y=h*0.44:` +
          `box=1:boxcolor=#F7EAD9@0.95:boxborderw=${padB}${titleEnable}`
      );
    }
  } else if (args.template === "letterbox-teaser") {
    if (args.title) {
      const fsize = Math.round(58 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifBold)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=#EBD9B4:x=(w-text_w)/2:y=h*0.16`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round(44 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=#D6C3A0:x=(w-text_w)/2:y=h*0.21`
      );
    }
    if (args.cta) {
      const fsize = Math.round(40 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(serifReg)}text='${escapeText(args.cta)}':` +
          `fontsize=${fsize}:fontcolor=#EBD9B4:x=(w-text_w)/2:y=h*0.79`
      );
    }
  } else if (args.template === "mood-edit") {
    if (args.title) {
      const fsize = Math.round(44 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(sansFont)}text='${escapeText(args.title)}':` +
          `fontsize=${fsize}:fontcolor=white@0.95:x=(w-text_w)/2:y=h*0.33:` +
          `shadowcolor=black@0.65:shadowx=2:shadowy=2`
      );
    }
    if (args.subtitle) {
      const fsize = Math.round(34 * scaleK);
      drawFilters.push(
        `drawtext=${fontOpt(sansFont)}text='${escapeText(args.subtitle)}':` +
          `fontsize=${fsize}:fontcolor=#F0E6D2@0.90:x=(w-text_w)/2:y=h*0.38:` +
          `shadowcolor=black@0.65:shadowx=2:shadowy=2`
      );
    }
  }

  if (args.watermark) {
    const fsize = Math.round(30 * scaleK);
    drawFilters.push(
      `drawtext=${fontOpt(serifBold)}text='${escapeText(args.watermark)}':` +
        `fontsize=${fsize}:fontcolor=white@0.80:x=(w-text_w)/2:y=h*0.86:` +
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
  console.log(`Rendering ${args.output} (${args.template}, ${args.duration}s, ${args.resolution})...`);
  const res = spawnSync("ffmpeg", cmdArgs, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error("FFmpeg rendering failed.");
    process.exit(res.status || 1);
  }
  console.log(`Done: ${args.output}`);
}

main();
