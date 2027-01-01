# 🎨 Miro Flow · Agent Skill

[🇺🇸 English](#english) | [🇪🇸 Español](#español)

---

<a name="english"></a>
## 🇺🇸 English

**Miro Flow** (`miro-flow`) is a standalone, zero-dependency AI Agent *Skill* (conforming to the official Google Antigravity Skill specification and compatible with Claude Code, Gemini CLI, Cursor, and Codex) that **manages Miro boards and organizes Markdown documentation, study/meeting notes, sticky notes, brainstorms, and technical diagrams** directly from plain text, files, or conversation context.

### ✨ Why Miro Flow?
- 🔑 **No extra AI API key required:** Your own AI agent designs the board structure—only your Miro token is needed.
- 📦 **Zero `npm install`:** Built on pure Node.js 20+ using native `fetch` and built-in `.env` loading (with direct Miro REST API v2 fallback).
- 📐 **Collision-free dynamic layout:** Inspects existing frames on your board (`occupiedUntil`), dynamically expands frame dimensions to fit large diagrams without crushing items, and places new frames on a collision-free grid.
- 🧪 **Validated dry-run & structured JSON output:** Detects broken `frameKey` or connector references (`unmatchedShapes`, `unmatchedConnectors`) before touching your board.
- 🛡️ **Rate-limit resilient:** Automatically retries `HTTP 429` responses using `Retry-After` or exponential backoff, and never retries `POST` on `5xx` to prevent duplicate items.

---

### 🚀 What Can It Do For You?
1. 📝 **Organize Documentation & Study/Meeting Notes**
   - Turn raw `.md` files, class notes, meeting transcripts, or brainstorming dumps into structured, color-coded frames with sticky notes, text blocks, and summary cards.
2. 🧹 **Clean Up & Extend Existing Boards**
   - Read existing frames on a board, append new items underneath matching sections when space permits, or create continuation frames (`(cont.)`) automatically.
3. 📊 **Draw Technical Diagrams**
   - 🔀 **Flowcharts:** Rounded rectangles, decision `rhombus` nodes (`Yes`/`No` or `Sí`/`No`), and straight/elbowed/curved connectors.
   - 🏗️ **System Architecture:** Services, modules, and labeled integrations.
   - 🗄️ **Entity-Relationship (ER) Models:** Two-part database tables (dark header + left-aligned fields with `PK`, `FK`, `UQ`) and `1 : N` connectors.

---

### 📥 Quick Installation

> Always clone into a lowercase **`miro-flow`** folder so it matches `name: miro-flow` in `SKILL.md` and enables `/miro-flow`.

**Using `skills` CLI:**
```bash
npx skills add rjoserivera/Miro-Flow
```

**Using `git clone` (Antigravity / Gemini CLI):**
```bash
# Project-scoped (recommended for teams)
git clone https://github.com/rjoserivera/Miro-Flow.git .agents/skills/miro-flow

# Global (macOS / Linux)
git clone https://github.com/rjoserivera/Miro-Flow.git ~/.gemini/config/skills/miro-flow
```
```powershell
# Global (Windows PowerShell)
git clone https://github.com/rjoserivera/Miro-Flow.git "$env:USERPROFILE\.gemini\config\skills\miro-flow"
```

For **Claude Code**, **Cursor**, and **Codex**, see [INSTALLATION.md](./INSTALLATION.md). After a global install, open a new chat (or reload the window) and invoke naturally or via `/miro-flow`.

---

### 🔗 Prerequisites & Miro Credentials

1. 🔐 **Miro Access Token** with `boards:read` and `boards:write` scopes:
   - 👉 Create or copy your token: https://miro.com/app/settings/user-profile/apps
   - 📘 OAuth / App setup guide: https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app
2. 🖼️ **Miro Board URL or ID** (e.g., `https://miro.com/app/board/XXXX=/`):
   - 👉 Open your Miro boards: https://miro.com/app/dashboard/
3. 🟢 **Node.js 20+** *(optional, required only when running `scripts/miro.mjs`)*.

Set credentials in `.env`, your shell, or provide them in chat when prompted by the agent's built-in onboarding:

```powershell
# Windows PowerShell
$env:MIRO_ACCESS_TOKEN = "your_token"
$env:MIRO_BOARD_ID = "https://miro.com/app/board/XXXX=/"
```
```bash
# macOS / Linux (or put MIRO_ACCESS_TOKEN and MIRO_BOARD_ID in .env)
export MIRO_ACCESS_TOKEN="your_token"
export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
```

---

### 💬 Example Prompts

Once installed, ask your agent (or prefix with `/miro-flow`):
- *"Organize the meeting notes in `notes.md` onto my Miro board."*
- *"Read my Miro board and structure this API documentation into color-coded frames."*
- *"Create an ER database model and authentication flowchart on Miro."*
- *"Preview the layout first (`--dry-run`) before drawing anything on Miro."*

---

### 📁 Project Structure

```text
miro-flow/
├── 📄 SKILL.md                    # Official Antigravity skill instructions & verification workflow
├── ⚙️ scripts/
│   └── miro.mjs                   # Zero-dependency Node.js CLI (--help, read, layout, draw)
├── 📚 references/
│   └── miro-api-v2.md             # Plan JSON schema, color palette, and direct REST API v2 specs
├── 💡 examples/
│   ├── notes-and-docs.json        # Example: meeting notes (sticky notes) + documentation frame
│   └── architecture-and-er.json   # Example: flowchart + ER database model
├── 📥 INSTALLATION.md             # Cross-platform & multi-agent installation guide
├── 📝 CHANGELOG.md                # Release history
├── 📜 LICENSE                     # MIT License
└── 📖 README.md                   # Bilingual documentation (English & Spanish)
```

---

### 🛠️ CLI Helper Reference (`scripts/miro.mjs`)

Run from the skill folder (or pass the path to `<skill-dir>/scripts/miro.mjs`):

```bash
# 0. 📖 Show full CLI usage and options
node scripts/miro.mjs --help

# 1. 🔍 Read existing frames and occupied space on the board
node scripts/miro.mjs read --board "https://miro.com/app/board/XXXX=/"

# 2. 📐 Compute collision-free layout without modifying Miro
node scripts/miro.mjs layout --plan examples/notes-and-docs.json --out plan.json

# 3. 🧪 Validate references and preview creation summary (dry-run)
node scripts/miro.mjs draw --plan plan.json --dry-run

# 4. 🎨 Draw frames, items, and connectors onto Miro
node scripts/miro.mjs draw --plan plan.json --board "https://miro.com/app/board/XXXX=/"
```

---

### 🎨 Supported Elements & Color Palette

| `frame.type` | Color | Hex | Recommended Use |
| :--- | :---: | :--- | :--- |
| `notes` / `apuntes` / `flujo` | 🟨 | `#fff6b6` | Study notes, meeting takeaways, flowcharts |
| `docs` / `documento` | 🟥 | `#ffd4d4` | Documentation sections, specs, summaries |
| `architecture` / `arquitectura` | 🟩 | `#adf0c7` | System architecture, services, integrations |
| `data` / `datos` / `cases` / `casos` | 🟦 | `#c6dcff` | ER database models, use cases |
| `mockup` / `ideas` | 🟪 | `#dedaff` | Wireframes, brainstorming, backlog ideas |

Supported item kinds inside a frame (`shapes[].kind`):
- 📌 `sticky` — Miro sticky notes (`light_yellow`, `light_green`, `light_pink`, `cyan`, etc.).
- 🔷 `shape` — `round_rectangle`, `rectangle`, `rhombus`.
- 📝 `text` — Rich text blocks (`<p>`, `<strong>`, `<em>`, `<br>`).
- 🗄️ `entity` — Two-part ER database table (dark header + white body).

---

### ⚠️ Limitations & Notes
- Free-space detection inspects existing `frames`; loose items outside frames are not tracked for frame-level collision checks.
- If drawing fails partway through (e.g., network interruption), already-created items remain on the Miro board.
- Never commit `.env` files or Miro tokens to version control.

### 📜 License
MIT License — Copyright © 2026–2027 **Joseph Rivera**. See [LICENSE](./LICENSE).

---
---

<a name="español"></a>
## 🇪🇸 Español

**Miro Flow** (`miro-flow`) es una *Skill* independiente y sin dependencias para agentes de IA (validada con la especificación oficial de Google Antigravity y compatible con Claude Code, Gemini CLI, Cursor y Codex) que **gestiona tableros de Miro y organiza documentación Markdown, apuntes, notas adhesivas, lluvias de ideas y diagramas técnicos** directamente desde texto, archivos o el contexto de tu conversación.

### ✨ ¿Por qué usar Miro Flow?
- 🔑 **Sin claves de IA adicionales:** Tu propio agente de IA diseña la estructura; solo necesitas tu token de Miro.
- 📦 **Cero `npm install`:** Construida en Node.js 20+ puro con `fetch` nativo y lectura integrada de `.env` (con fallback directo a Miro REST API v2).
- 📐 **Layout dinámico sin superposiciones:** Inspecciona los *frames* actuales (`occupiedUntil`), expande automáticamente el tamaño de los *frames* grandes para no aplastar elementos y ubica los nuevos en una grilla libre de colisiones.
- 🧪 **Validación `--dry-run` y salida JSON estructurada:** Detecta referencias rotas en `frameKey` o conectores (`unmatchedShapes`, `unmatchedConnectors`) antes de tocar tu tablero.
- 🛡️ **Resistente a límites de tasa:** Reintenta automáticamente errores `HTTP 429` respetando `Retry-After` o *backoff* exponencial, y nunca reintenta `POST` ante errores `5xx` para evitar duplicados.

---

### 🚀 ¿Qué puede hacer por ti?
1. 📝 **Organizar documentación y apuntes**
   - Convierte archivos `.md`, apuntes de clase, minutas de reunión o lluvias de ideas en *frames* estructurados por color con notas adhesivas (*sticky notes*), bloques de texto y tarjetas de resumen.
2. 🧹 **Ordenar y ampliar tableros existentes**
   - Lee los *frames* actuales del tablero, agrega contenido nuevo debajo de secciones existentes si hay espacio disponible o crea *frames* de continuación (`(cont.)`) automáticamente.
3. 📊 **Dibujar diagramas técnicos**
   - 🔀 **Diagramas de flujo:** Rectángulos redondeados, rombos de decisión (`Sí`/`No` o `Yes`/`No`) y conectores rectos, curvos o en codo.
   - 🏗️ **Arquitectura de sistemas:** Servicios, módulos e integraciones etiquetadas.
   - 🗄️ **Modelos Entidad-Relación (E-R):** Tablas de base de datos en dos piezas (cabecera oscura + campos alineados a la izquierda con `PK`, `FK`, `UQ`) y relaciones `1 : N`.

---

### 📥 Instalación Rápida

> Clona siempre en una carpeta en minúsculas **`miro-flow`** para que coincida con `name: miro-flow` en `SKILL.md` y active el comando `/miro-flow`.

**Con el CLI de `skills`:**
```bash
npx skills add rjoserivera/Miro-Flow
```

**Con `git clone` (Antigravity / Gemini CLI):**
```bash
# Por proyecto (recomendado para equipos)
git clone https://github.com/rjoserivera/Miro-Flow.git .agents/skills/miro-flow

# Global (macOS / Linux)
git clone https://github.com/rjoserivera/Miro-Flow.git ~/.gemini/config/skills/miro-flow
```
```powershell
# Global (Windows PowerShell)
git clone https://github.com/rjoserivera/Miro-Flow.git "$env:USERPROFILE\.gemini\config\skills\miro-flow"
```

Para **Claude Code**, **Cursor** y **Codex**, revisa [INSTALLATION.md](./INSTALLATION.md). Tras instalarla globalmente, abre una nueva conversación (o recarga la ventana) e invócala en lenguaje natural o con `/miro-flow`.

---

### 🔗 Requisitos previos y credenciales de Miro

1. 🔐 **Miro Access Token** con permisos `boards:read` y `boards:write`:
   - 👉 Crear o copiar tu token: https://miro.com/app/settings/user-profile/apps
   - 📘 Guía oficial de app / OAuth en Miro: https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app
2. 🖼️ **URL o ID de tu tablero de Miro** (ej. `https://miro.com/app/board/XXXX=/`):
   - 👉 Abrir tus tableros de Miro: https://miro.com/app/dashboard/
3. 🟢 **Node.js 20+** *(opcional, solo necesario si el agente ejecuta `scripts/miro.mjs`)*.

Configura las variables en `.env`, en tu terminal o entrégaselas en el chat cuando el onboarding de la skill te las pida:

```powershell
# Windows PowerShell
$env:MIRO_ACCESS_TOKEN = "tu_token"
$env:MIRO_BOARD_ID = "https://miro.com/app/board/XXXX=/"
```
```bash
# macOS / Linux (o agrégalas a un archivo .env)
export MIRO_ACCESS_TOKEN="tu_token"
export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
```

---

### 💬 Ejemplos de uso (Prompts)

Una vez instalada, pídele a tu agente (o usa `/miro-flow`):
- *"Organiza los apuntes de `reunion.md` en mi tablero de Miro."*
- *"Lee mi tablero de Miro y ordena esta documentación técnica en frames por módulo."*
- *"Crea el modelo entidad-relación y el flujo de autenticación en Miro."*
- *"Previsualiza el layout primero (`--dry-run`) antes de dibujar nada en Miro."*

---

### 📁 Estructura del proyecto

```text
miro-flow/
├── 📄 SKILL.md                    # Instrucciones oficiales para el agente y pasos de verificación
├── ⚙️ scripts/
│   └── miro.mjs                   # CLI en Node.js puro sin dependencias (--help, read, layout, draw)
├── 📚 references/
│   └── miro-api-v2.md             # Esquema JSON del plan, paleta de colores y endpoints REST API v2
├── 💡 examples/
│   ├── notes-and-docs.json        # Ejemplo: apuntes de reunión (sticky notes) + documentación
│   └── architecture-and-er.json   # Ejemplo: diagrama de flujo + modelo entidad-relación (E-R)
├── 📥 INSTALLATION.md             # Guía de instalación multiplataforma y multi-agente
├── 📝 CHANGELOG.md                # Historial de versiones
├── 📜 LICENSE                     # Licencia MIT
└── 📖 README.md                   # Documentación completa (Inglés y Español)
```

---

### 🛠️ Referencia del CLI (`scripts/miro.mjs`)

Ejecuta desde la carpeta de la skill (o indicando `<skill-dir>/scripts/miro.mjs`):

```bash
# 0. 📖 Ver ayuda completa de comandos y opciones
node scripts/miro.mjs --help

# 1. 🔍 Leer frames existentes y espacio ocupado en el tablero
node scripts/miro.mjs read --board "https://miro.com/app/board/XXXX=/"

# 2. 📐 Calcular layout libre de colisiones sin modificar Miro
node scripts/miro.mjs layout --plan examples/notes-and-docs.json --out plan.json

# 3. 🧪 Validar referencias y previsualizar resumen JSON (dry-run)
node scripts/miro.mjs draw --plan plan.json --dry-run

# 4. 🎨 Dibujar frames, elementos y conectores en Miro
node scripts/miro.mjs draw --plan plan.json --board "https://miro.com/app/board/XXXX=/"
```

---

### 🎨 Elementos soportados y paleta de colores

| `frame.type` | Color | Hex | Uso recomendado |
| :--- | :---: | :--- | :--- |
| `notes` / `apuntes` / `flujo` | 🟨 | `#fff6b6` | Apuntes de estudio, minutas, diagramas de flujo |
| `docs` / `documento` | 🟥 | `#ffd4d4` | Secciones de documentación, especificaciones, resúmenes |
| `architecture` / `arquitectura` | 🟩 | `#adf0c7` | Arquitectura de sistemas, servicios, integraciones |
| `data` / `datos` / `cases` / `casos` | 🟦 | `#c6dcff` | Modelos E-R de base de datos, casos de uso |
| `mockup` / `ideas` | 🟪 | `#dedaff` | Bocetos, lluvias de ideas, backlog |

Tipos de elementos soportados dentro de un *frame* (`shapes[].kind`):
- 📌 `sticky` — Notas adhesivas de Miro (`light_yellow`, `light_green`, `light_pink`, `cyan`, etc.).
- 🔷 `shape` — `round_rectangle`, `rectangle`, `rhombus`.
- 📝 `text` — Bloques de texto enriquecido (`<p>`, `<strong>`, `<em>`, `<br>`).
- 🗄️ `entity` — Tabla E-R en dos piezas (cabecera oscura + cuerpo blanco).

---

### ⚠️ Limitaciones y notas
- La detección de espacio libre inspecciona los `frames` existentes; los elementos sueltos fuera de *frames* no se consideran al calcular colisiones entre *frames*.
- Si el dibujo falla a la mitad (por ejemplo, por un corte de red), los elementos ya creados permanecen en el tablero.
- Nunca subas archivos `.env` ni tokens de Miro a tu repositorio.

### 📜 Licencia
Licencia MIT — Copyright © 2026–2027 **Joseph Rivera**. Ver [LICENSE](./LICENSE).
