# Installation / Instalación (`miro-flow`)

## Antigravity / Gemini CLI
Copy the full skill folder (`SKILL.md`, `scripts/`, `references/`, `examples/`) into:
- **Project-scoped:** `.agents/skills/miro-flow/`
- **Global (Windows):** `%USERPROFILE%\.gemini\config\skills\miro-flow\`
- **Global (macOS/Linux):** `~/.gemini/config/skills/miro-flow/`

## Claude Code / Codex / Cursor
Copy the skill folder into your agent's skills directory:
- **Claude Code:** `.claude/skills/miro-flow/` or `~/.claude/skills/miro-flow/`
- **Codex:** `.codex/skills/miro-flow/` or `~/.codex/skills/miro-flow/`

## Miro Token Setup
1. Go to [Miro User Profile Apps](https://miro.com/app/settings/user-profile/apps).
2. Create or select an app and grant `boards:read` and `boards:write`.
3. Export your environment variables (or provide them when asked by your agent):
   ```bash
   export MIRO_ACCESS_TOKEN="your_miro_token"
   export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
   ```
4. *(Optional)* Node.js 20+ is only needed if the agent runs `scripts/miro.mjs` (zero `npm install` required).
