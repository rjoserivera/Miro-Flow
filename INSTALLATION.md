# 📥 Installation / Instalación (`miro-flow`)

[🇺🇸 English](#english) | [🇪🇸 Español](#español)

---

<a name="english"></a>
## 🇺🇸 English

> **Important:** Always install into a lowercase `miro-flow` folder so the folder name matches `name: miro-flow` in `SKILL.md` and enables the `/miro-flow` slash command cleanly across Windows, macOS, and Linux.

### Option 1: Quick Install with `skills` CLI
```bash
npx skills add rjoserivera/Miro-Flow
```

### Option 2: `git clone` (Zero Dependencies)

#### Antigravity / Gemini CLI
- **Project-scoped (recommended for teams):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .agents/skills/miro-flow
  ```
- **Global — Windows (PowerShell):**
  ```powershell
  git clone https://github.com/rjoserivera/Miro-Flow.git "$env:USERPROFILE\.gemini\config\skills\miro-flow"
  ```
- **Global — macOS / Linux:**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git ~/.gemini/config/skills/miro-flow
  ```

#### Claude Code / Cursor / Codex
- **Claude Code (project or global):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .claude/skills/miro-flow
  # or global:
  git clone https://github.com/rjoserivera/Miro-Flow.git ~/.claude/skills/miro-flow
  ```
- **Cursor (project):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .cursor/skills/miro-flow
  ```
- **Codex (project or global):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .codex/skills/miro-flow
  ```

> After installing globally, open a **new conversation** (or reload your IDE window) so the agent discovers `miro-flow`. You can trigger it naturally by mentioning Miro or manually with `/miro-flow`.

### Miro Token & Board Setup
1. Open [Miro User Profile → Apps](https://miro.com/app/settings/user-profile/apps) (see [Miro OAuth / App Quickstart](https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app)).
2. Create or select an app with `boards:read` and `boards:write` permissions and copy your access token.
3. Configure your credentials via environment variables, a local `.env` file (never commit `.env`), or simply paste them in chat when the agent asks:

   **Windows (PowerShell):**
   ```powershell
   $env:MIRO_ACCESS_TOKEN = "your_miro_token"
   $env:MIRO_BOARD_ID = "https://miro.com/app/board/XXXX=/"
   ```

   **macOS / Linux (Bash / Zsh):**
   ```bash
   export MIRO_ACCESS_TOKEN="your_miro_token"
   export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
   ```

   **`.env` file (auto-loaded by `scripts/miro.mjs`):**
   ```dotenv
   MIRO_ACCESS_TOKEN=your_miro_token
   MIRO_BOARD_ID=https://miro.com/app/board/XXXX=/
   ```

4. *(Optional)* **Node.js 20+** is used to run `scripts/miro.mjs` with zero `npm install`. If Node.js is not installed, the agent falls back to calling the Miro REST API v2 directly.

---

<a name="español"></a>
## 🇪🇸 Español

> **Importante:** Instala siempre la carpeta con el nombre en minúsculas `miro-flow` para que coincida exactamente con `name: miro-flow` en `SKILL.md` y habilite el comando `/miro-flow` sin advertencias en Windows, macOS y Linux.

### Opción 1: Instalación rápida con `skills` CLI
```bash
npx skills add rjoserivera/Miro-Flow
```

### Opción 2: `git clone` (Cero dependencias)

#### Antigravity / Gemini CLI
- **Por proyecto (recomendado para equipos):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .agents/skills/miro-flow
  ```
- **Global — Windows (PowerShell):**
  ```powershell
  git clone https://github.com/rjoserivera/Miro-Flow.git "$env:USERPROFILE\.gemini\config\skills\miro-flow"
  ```
- **Global — macOS / Linux:**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git ~/.gemini/config/skills/miro-flow
  ```

#### Claude Code / Cursor / Codex
- **Claude Code (proyecto o global):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .claude/skills/miro-flow
  # o global:
  git clone https://github.com/rjoserivera/Miro-Flow.git ~/.claude/skills/miro-flow
  ```
- **Cursor (proyecto):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .cursor/skills/miro-flow
  ```
- **Codex (proyecto o global):**
  ```bash
  git clone https://github.com/rjoserivera/Miro-Flow.git .codex/skills/miro-flow
  ```

> Tras instalarla de forma global, abre una **nueva conversación** (o recarga la ventana del IDE) para que el agente detecte `miro-flow`. Puedes activarla pidiendo cualquier tarea de Miro en lenguaje natural o escribiendo `/miro-flow`.

### Configuración del Token y Tablero de Miro
1. Entra a [Miro User Profile → Apps](https://miro.com/app/settings/user-profile/apps) (guía oficial: [Miro REST API Quickstart](https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app)).
2. Crea o selecciona una app con permisos `boards:read` y `boards:write` y copia tu token.
3. Configura tus variables en la terminal, en un archivo `.env` local (nunca subas `.env` a Git) o entrégaselas al agente cuando te las solicite:

   **Windows (PowerShell):**
   ```powershell
   $env:MIRO_ACCESS_TOKEN = "tu_token_de_miro"
   $env:MIRO_BOARD_ID = "https://miro.com/app/board/XXXX=/"
   ```

   **macOS / Linux (Bash / Zsh):**
   ```bash
   export MIRO_ACCESS_TOKEN="tu_token_de_miro"
   export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
   ```

   **Archivo `.env` (cargado automáticamente por `scripts/miro.mjs`):**
   ```dotenv
   MIRO_ACCESS_TOKEN=tu_token_de_miro
   MIRO_BOARD_ID=https://miro.com/app/board/XXXX=/
   ```

4. *(Opcional)* **Node.js 20+** permite ejecutar `scripts/miro.mjs` sin `npm install`. Si no tienes Node.js, el agente usará directamente los endpoints de Miro REST API v2.
