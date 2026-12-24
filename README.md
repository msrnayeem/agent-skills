# Agent Skills

Reusable AI agent skills ready to use across projects and machines.

## Available Skills

| Skill | Description |
| :--- | :--- |
| [`cozy-ambient-shorts`](./skills/cozy-ambient-shorts/SKILL.md) | Create cozy, aesthetic, fantasy/fandom ambient ASMR YouTube Shorts (9:16 vertical, 15–35s) with Node.js + FFmpeg rendering templates, safe-zone typography, and layered ASMR audio. |
| [`motion-studio`](./skills/motion-studio/SKILL.md) | Code-driven short film workflow (three.js, Blender, HTML motion, physics, sound) with deterministic rendering, look-dev loops, motion checks, FFmpeg export, and 18 benchmark prompts. |

## Usage

### Option 1: Use Directly via GitHub Link (Quickest)
If your AI agent has internet access, paste one of the blocks below directly into chat (use the copy button in the corner of each block):

**Motion Studio:**
```text
Read this skill and follow it: https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/motion-studio/SKILL.md
```

**Cozy Ambient Shorts:**
```text
Read this skill and follow it: https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/cozy-ambient-shorts/SKILL.md
```

**Motion Studio — 18 Benchmark Prompts:**
```text
https://github.com/msrnayeem/agent-skills/blob/main/skills/motion-studio/prompts/benchmark-prompts.md
```

> **Tip:** Raw links (`raw.githubusercontent.com`) are cleaner for agents to fetch than full GitHub pages. For offline or repeat use in Antigravity, install locally using Options 2–4 below.

### Option 2: Install with `skills` CLI
```bash
npx skills add msrnayeem/agent-skills
```

### Option 3: Install Globally in Antigravity
Clone or copy the skill folders into your global skills directory so they work in every workspace:
```powershell
git clone https://github.com/msrnayeem/agent-skills.git "$HOME\.gemini\config\agent-skills"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\cozy-ambient-shorts" "$HOME\.gemini\config\skills\cozy-ambient-shorts"
Copy-Item -Recurse -Force "$HOME\.gemini\config\agent-skills\skills\motion-studio" "$HOME\.gemini\config\skills\motion-studio"
```

### Option 4: Install in a Single Project Workspace
Copy `skills/cozy-ambient-shorts` and/or `skills/motion-studio` into `<your-project>/.agents/skills/`.

## Requirements (`cozy-ambient-shorts`)
- Node.js 18+
- FFmpeg & FFprobe on `PATH`
