# Motion Studio Skill

A code-driven short-film workflow skill (`SKILL.md`) paired with 18 benchmark prompts for testing different 3D, simulation, physics, and motion-design engines.

## Folder Structure

```text
motion-studio/
├── SKILL.md                        # Agent skill definition (copy into your skills folder)
├── README.md                       # Usage & Git push instructions (this file)
└── prompts/
    └── benchmark-prompts.md        # All 18 test prompts with a quick-reference table
```

> **Note:** `SKILL.md` references helper files from the upstream package (`references/*.md`, `assets/stage.html`, `scripts/shoot.py`, `scripts/motion.py`). Those files are not included here—add them from the original skill repository if you want the full scripted capture workflow.

---

## How to Use

### Option 1: Share via GitHub Link (Quickest)

If your AI agent has internet access, click the copy button on the block below and paste it into chat:

```text
Read this skill and follow it: https://raw.githubusercontent.com/msrnayeem/agent-skills/main/skills/motion-studio/SKILL.md
```

Benchmark prompts link:

```text
https://github.com/msrnayeem/agent-skills/blob/main/skills/motion-studio/prompts/benchmark-prompts.md
```

### Option 2: Install the Skill Locally

Copy the `motion-studio/` folder into either:

- **Workspace-only** (this project):
  ```text
  <your-project>/.agents/skills/motion-studio/SKILL.md
  ```
- **Global** (all Antigravity workspaces):
  ```text
  %USERPROFILE%\.gemini\config\skills\motion-studio\SKILL.md
  ```

### 2. Prerequisites

Depending on the prompt you pick:

- **Browser / WebGL2 / three.js / HTML prompts** (#1, #3, #4, #7, #10, #11, #13–#18):
  - Node.js (`node -v`)
  - FFmpeg (`ffmpeg -version`)
  - Python + `playwright` + Chrome (for headless frame capture)
- **Blender prompts** (#2, #5, #9): Blender (Cycles / AgX) and optionally MCP for Blender
- **Unreal prompt** (#6): Unreal Engine 5.5 + Unreal MCP server
- **Heavy GPU / Python prompts** (#8, #12): Python, PyTorch, NVIDIA GPU (8 GB+ VRAM for UniRig)

### 3. Run a Prompt

Open a chat in your workspace and send **one** prompt from [prompts/benchmark-prompts.md](prompts/benchmark-prompts.md) (or write your own 1-sentence film brief).

The agent follows the `motion-studio` loop:

1. **Shot brief & installs:** Writes an 8–12 line brief and asks before installing repos.
2. **Blockout:** Grey shapes, real sizes, final camera, 6 stills (`sheet.png`).
3. **Look-dev loop:** Lighting → materials → detail → list and fix the "three most fake things."
4. **Motion checks:** Verifies deterministic clock (`window.studio`), loop seams, contact slide, and physics numbers.
5. **Sound & export:** Adds sound layers, encodes `.mp4` with `ffmpeg`, and reports checks and weak spots.

---

## How to Push to `msrnayeem/agent-skills`

The repo stores skills under `skills/<skill-name>/` on branch `main`:

```powershell
# 1. Clone (or pull if already cloned)
git clone https://github.com/msrnayeem/agent-skills.git
cd agent-skills
git pull origin main

# 2. Copy motion-studio into skills/
Copy-Item -Recurse -Force "c:\Users\AI\Documents\Videos\motion-studio" ".\skills\motion-studio"

# 3. Review, commit, and push
git status
git add skills/motion-studio README.md
git commit -m "Add motion-studio skill and 18 benchmark prompts"
git push origin main
```

### Verify

Run `git log -1 --stat` or check https://github.com/msrnayeem/agent-skills in the browser to confirm the files are live.
