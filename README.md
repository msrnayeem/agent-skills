# Agent Skills

Reusable AI agent skills ready to use across projects and machines.

## Available Skills

| Skill | Description |
| :--- | :--- |
| [`cozy-ambient-shorts`](./skills/cozy-ambient-shorts/SKILL.md) | Create cozy, aesthetic, fantasy/fandom ambient ASMR YouTube Shorts (9:16 vertical, 15–35s) with Node.js + FFmpeg rendering templates, safe-zone typography, and layered ASMR audio. |
| [`motion-studio`](./skills/motion-studio/SKILL.md) | Code-driven short film workflow (three.js, Blender, HTML motion, physics, sound) with deterministic rendering, look-dev loops, motion checks, FFmpeg export, and 18 benchmark prompts. |

## Usage

### Option 1: Install with `skills` CLI
```bash
npx skills add msrnayeem/agent-skills
```

### Option 2: Install Globally in Antigravity
Clone or copy the skill folder into your global skills directory so it works in every workspace:
```powershell
git clone https://github.com/msrnayeem/agent-skills.git "$HOME\.gemini\config\agent-skills"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\cozy-ambient-shorts" "$HOME\.gemini\config\skills\cozy-ambient-shorts"
```

### Option 3: Install in a Single Project Workspace
Copy `skills/cozy-ambient-shorts` into `<your-project>/.agents/skills/cozy-ambient-shorts`.

## Requirements (`cozy-ambient-shorts`)
- Node.js 18+
- FFmpeg & FFprobe on `PATH`
