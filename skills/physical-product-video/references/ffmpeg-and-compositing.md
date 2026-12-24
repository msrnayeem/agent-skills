# FFmpeg Upscaling, Verification & Export Recipes

All commands are 100% free and local. Run `ffmpeg -version` and `ffprobe -version` first.

## 1. Check Product Image Dimensions

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "assets/raw/product.jpg"
```

## 2. Free Local Upscale (Lanczos + Light Sharpening)

Use when `Real-ESRGAN` is not installed and the input image is smaller than the target frame (e.g. `< 1080px` wide for 9:16 video). Preserves aspect ratio and pads cleanly if needed:

```bash
ffmpeg -nostdin -y -i "assets/raw/product.jpg" \
  -vf "scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos,unsharp=5:5:0.7:5:5:0.0,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=white" \
  "assets/product/product_upscaled.png"
```

*(For pure upscaling without padding, drop the `pad=...` filter and use `scale=iw*2:ih*2:flags=lanczos,unsharp=5:5:0.7:5:5:0.0`.)*

If `realesrgan-ncnn-vulkan` is installed on the machine, prefer it for photographic detail recovery (`-s 2` or `-s 4`).

## 3. Quick Ken Burns + `xfade` Clip (FFmpeg-only Fallback)

Example for a 3-second scene (`1080x1920`, `30 fps`, subtle zoom-in):

```bash
ffmpeg -nostdin -y -loop 1 -i "assets/scenes/scene_01.png" -t 3 \
  -vf "scale=2160:-2,zoompan=z='min(zoom+0.0012,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=90:s=1080x1920:fps=30,format=yuv420p" \
  -c:v libx264 -crf 18 "work/clip_01.mp4"
```

Chain clips with `xfade` (`transition=wipeleft`, `slideleft`, `fade`, `circleopen`, etc.) timed to script beats.

## 4. Final Loudness-Normalized Export

```bash
ffmpeg -nostdin -y -i "work/video_raw.mp4" -i "work/audio_mix.wav" \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11" \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 16 -profile:v high \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart \
  "output/product-video.mp4"
```

Keep `-nostdin` so FFmpeg never hangs inside agent shells.

## 5. Verify Final MP4 & Extract Inspection Frames

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of default=noprint_wrappers=1 "output/product-video.mp4"

ffmpeg -nostdin -y -ss 0.0 -i "output/product-video.mp4" -frames:v 1 "output/check_00_start.png"
ffmpeg -nostdin -y -ss 6.0 -i "output/product-video.mp4" -frames:v 1 "output/check_01_solution.png"
ffmpeg -nostdin -y -ss 15.0 -i "output/product-video.mp4" -frames:v 1 "output/check_02_steps.png"
ffmpeg -nostdin -y -sseof -0.2 -i "output/product-video.mp4" -frames:v 1 "output/check_03_end.png"
```
