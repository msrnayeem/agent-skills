# Agent Skills

Reusable AI agent skills ready to use across projects and machines.

## Available Skills

| Skill | Description | Copy Link for Agent |
| :--- | :--- | :--- |
| [`cozy-ambient-shorts`](./skills/cozy-ambient-shorts/SKILL.md) | Create cozy, aesthetic, fantasy/fandom ambient ASMR YouTube Shorts (9:16 vertical, 15–35s) with Node.js + FFmpeg rendering templates, safe-zone typography, and layered ASMR audio. | `https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/cozy-ambient-shorts/SKILL.md` |
| [`motion-studio`](./skills/motion-studio/SKILL.md) | Code-driven short film workflow (three.js, Blender, HTML motion, physics, sound) with deterministic rendering, look-dev loops, motion checks, FFmpeg export, and [18 benchmark prompts](./skills/motion-studio/prompts/benchmark-prompts.md). | `https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/motion-studio/SKILL.md` |
| [`physical-product-video`](./skills/physical-product-video/SKILL.md) | Free Antigravity Pro workflow for physical product videos (Problem → Solution → How to Use → CTA): inspects & upscales product photos, asks for the script, generates consistent multi-scene visuals, edits with motion/callouts/SFX, and exports MP4. | `https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/physical-product-video/SKILL.md` |

> **Quick tip:** Paste a raw link into any AI agent with internet access and tell it *"Read this skill and follow it."*

## Usage

### Option 1: Install with `skills` CLI
```bash
npx skills add msrnayeem/agent-skills
```

### Option 2: Install Globally in Antigravity
Clone or copy the skill folders into your global skills directory so they work in every workspace:
```powershell
git clone https://github.com/msrnayeem/agent-skills.git "$HOME\.gemini\config\agent-skills"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\cozy-ambient-shorts" "$HOME\.gemini\config\skills\cozy-ambient-shorts"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\motion-studio" "$HOME\.gemini\config\skills\motion-studio"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\physical-product-video" "$HOME\.gemini\config\skills\physical-product-video"
```

### Option 3: Install in a Single Project Workspace
Copy the skill folder(s) you need from `skills/` into `<your-project>/.agents/skills/`.

## Requirements (`cozy-ambient-shorts`)
- Node.js 18+
- FFmpeg & FFprobe on `PATH`
