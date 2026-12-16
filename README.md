# 🎨 Miro Flow · Agent Skill

[🇺🇸 English](#english) | [🇪🇸 Español](#español)

---

<a name="english"></a>
## 🇺🇸 English

**Miro Flow** is a standalone, zero-dependency AI Agent *Skill* (compatible with Antigravity, Claude Code, Gemini CLI, Codex, and Cursor) that **helps you manage your Miro board and organize documentation, study/meeting notes, sticky notes, brainstorms, and technical diagrams** directly from plain text, Markdown files, or conversation context.

### ✨ Why Miro Flow?
- 🔑 **No extra AI API key required:** Your own AI agent acts as the brain—only your Miro token is needed.
- 📦 **Zero `npm install`:** Built on pure Node.js 20+ using native `fetch` (or direct Miro REST API v2 calls).
- 📐 **Non-overlapping smart layout:** Inspects existing frames on your board, detects occupied vertical space (`occupiedUntil`), and places new frames on a collision-free grid.
- 🛡️ **Rate-limit resilient:** Automatically retries `HTTP 429` responses using `Retry-After` or exponential backoff, and never retries `POST` on `5xx` to prevent duplicate items.

---

### 🚀 What Can It Do For You?
1. 📝 **Organize Documentation & Study/Meeting Notes**
   - Turn raw `.md` files, class notes, meeting transcripts, or brainstorming dumps into structured, color-coded frames with sticky notes, text blocks, and summary cards.
2. 🧹 **Clean Up & Extend Existing Boards**
   - Read existing frames on a board, group loose notes by topic, or append new content underneath existing sections without overlapping.
3. 📊 **Draw Technical Diagrams**
   - 🔀 **Flowcharts:** Rounded rectangles, decision `rhombus` nodes (`Yes`/`No` or `Sí`/`No`), and straight/elbowed connectors.
   - 🏗️ **System Architecture:** Services, modules, and labeled integrations.
   - 🗄️ **Entity-Relationship (ER) Models:** Two-part database tables (dark header + left-aligned fields with `PK`, `FK`, `UQ`) and `1 : N` connectors.

---

### 📁 Project Structure

```text
miro-flow/
├── 📄 SKILL.md                    # Main agent instructions, workflow, and credential onboarding
├── ⚙️ scripts/
│   └── miro.mjs                   # Zero-dependency Node.js CLI (read, layout, draw)
├── 📚 references/
│   └── miro-api-v2.md             # Plan JSON schema, color palette, sticky colors, and API v2 rules
├── 💡 examples/
│   ├── notes-and-docs.json        # Example: meeting notes (sticky notes) + documentation frame
│   └── architecture-and-er.json   # Example: flowchart + ER database model
├── 📥 INSTALLATION.md             # Cross-agent installation guide
├── 📝 CHANGELOG.md                # Version history
├── 📜 LICENSE                     # MIT License (Copyright © 2026 Joseph Rivera)
└── 📖 README.md                   # Full documentation (English & Spanish)
```

---

### 🔗 Prerequisites & Miro API Links

1. 🔐 **Miro Access Token** with `boards:read` and `boards:write` permissions:
   - 👉 Create or copy your token: https://miro.com/app/settings/user-profile/apps
   - 📘 OAuth / App setup guide: https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app
2. 🖼️ **Miro Board URL or ID** (e.g., `https://miro.com/app/board/XXXX=/`):
   - 👉 Open your Miro boards: https://miro.com/app/dashboard/
3. 🟢 **Node.js 20+** *(optional, required only if the agent executes `scripts/miro.mjs`)*.

> 💬 **Built-in Onboarding:** If `MIRO_ACCESS_TOKEN` or `MIRO_BOARD_ID` are not set in your environment, the skill instructs the agent to ask you for them and share these exact links.

---

### 📥 Installation

See [INSTALLATION.md](./INSTALLATION.md) for all agents, or copy the `miro-flow` folder into:

- 📂 **Project-scoped (recommended for teams):**
  - Antigravity / Universal: `.agents/skills/miro-flow/`
  - Claude Code: `.claude/skills/miro-flow/`
  - Codex: `.codex/skills/miro-flow/`
- 🌍 **Global (available across all your projects):**
  - Antigravity (Windows): `%USERPROFILE%\.gemini\config\skills\miro-flow\`
  - Antigravity (macOS / Linux): `~/.gemini/config/skills/miro-flow/`
  - Claude Code: `~/.claude/skills/miro-flow/`

---

### 💬 Example Prompts

Once installed, ask your agent:
- *"Organize the meeting notes in `notes.md` onto my Miro board."*
- *"Read my Miro board and structure this API documentation into color-coded frames."*
- *"Create an ER database model and authentication flowchart on Miro."*
- *"Preview the layout first (`--dry-run`) before drawing anything on Miro."*

---

### 🛠️ CLI Helper Reference (`scripts/miro.mjs`)

Set environment variables (or pass `--token` and `--board`):
```bash
export MIRO_ACCESS_TOKEN="your_token"
export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
```

Available commands:
```bash
# 1. 🔍 Read existing frames and occupied space on the board
node scripts/miro.mjs read --board "$MIRO_BOARD_ID"

# 2. 📐 Compute collision-free layout without modifying Miro
node scripts/miro.mjs layout --plan examples/notes-and-docs.json --out plan.json

# 3. 🧪 Simulate drawing (dry-run)
node scripts/miro.mjs draw --plan plan.json --board "$MIRO_BOARD_ID" --dry-run

# 4. 🎨 Draw frames, items, and connectors onto Miro
node scripts/miro.mjs draw --plan plan.json --board "$MIRO_BOARD_ID"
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
- 📝 `text` — Rich text blocks (`<p>`, `<strong>`, `<br>`).
- 🗄️ `entity` — Two-part ER database table (header + body).

---

### ⚠️ Limitations & Notes
- Free-space detection inspects existing `frames`; loose items outside frames are not tracked for frame-level collision checks.
- If drawing fails partway through (e.g., network interruption), already-created items remain on the Miro board.
- Never commit `.env` files or Miro tokens to version control.

### 📜 License
MIT License — Copyright © 2026 **Joseph Rivera**. See [LICENSE](./LICENSE).

---
---

<a name="español"></a>
## 🇪🇸 Español

**Miro Flow** es una *Skill* independiente y sin dependencias para agentes de IA (compatible con Antigravity, Claude Code, Gemini CLI, Codex y Cursor) que **te ayuda con tu tablero de Miro y a organizar documentación, apuntes, notas adhesivas, lluvias de ideas y diagramas técnicos** directamente desde texto, archivos Markdown o el contexto de tu conversación.

### ✨ ¿Por qué usar Miro Flow?
- 🔑 **Sin claves de IA adicionales:** Tu propio agente de IA actúa como el cerebro; solo necesitas tu token de Miro.
- 📦 **Cero `npm install`:** Funciona con Node.js 20+ puro usando `fetch` nativo (o llamadas directas a la API REST v2 de Miro).
- 📐 **Layout inteligente sin superposiciones:** Inspecciona los *frames* existentes en tu tablero, calcula hasta dónde está ocupado cada uno (`occupiedUntil`) y ubica los nuevos en una grilla libre de colisiones.
- 🛡️ **Resistente a límites de tasa:** Reintenta automáticamente errores `HTTP 429` respetando `Retry-After` o usando *backoff* exponencial, y nunca reintenta `POST` ante errores `5xx` para evitar duplicados.

---

### 🚀 ¿Qué puede hacer por ti?
1. 📝 **Organizar documentación y apuntes**
   - Convierte archivos `.md`, apuntes de clase, minutas de reunión o lluvias de ideas en *frames* estructurados por color con notas adhesivas (*sticky notes*), bloques de texto y tarjetas de resumen.
2. 🧹 **Ordenar y ampliar tableros existentes**
   - Lee los *frames* actuales del tablero, agrupa notas sueltas por tema o agrega contenido nuevo debajo de secciones existentes sin tapar nada.
3. 📊 **Dibujar diagramas técnicos**
   - 🔀 **Diagramas de flujo:** Rectángulos redondeados, rombos de decisión (`Sí`/`No` o `Yes`/`No`) y conectores rectos o en codo.
   - 🏗️ **Arquitectura de sistemas:** Servicios, módulos e integraciones etiquetadas.
   - 🗄️ **Modelos Entidad-Relación (E-R):** Tablas de base de datos en dos piezas (cabecera oscura + campos alineados a la izquierda con `PK`, `FK`, `UQ`) y relaciones `1 : N`.

---

### 📁 Estructura del proyecto

```text
miro-flow/
├── 📄 SKILL.md                    # Instrucciones principales, flujo de trabajo y onboarding de credenciales
├── ⚙️ scripts/
│   └── miro.mjs                   # CLI en Node.js puro sin dependencias (read, layout, draw)
├── 📚 references/
│   └── miro-api-v2.md             # Esquema JSON del plan, paleta de colores, sticky notes y reglas API v2
├── 💡 examples/
│   ├── notes-and-docs.json        # Ejemplo: apuntes de reunión (sticky notes) + documentación
│   └── architecture-and-er.json   # Ejemplo: diagrama de flujo + modelo entidad-relación (E-R)
├── 📥 INSTALLATION.md             # Guía de instalación multi-agente
├── 📝 CHANGELOG.md                # Historial de versiones
├── 📜 LICENSE                     # Licencia MIT (Copyright © 2026 Joseph Rivera)
└── 📖 README.md                   # Documentación completa (Inglés y Español)
```

---

### 🔗 Requisitos previos y enlaces de la API de Miro

1. 🔐 **Miro Access Token** con permisos `boards:read` y `boards:write`:
   - 👉 Crear o copiar tu token: https://miro.com/app/settings/user-profile/apps
   - 📘 Guía oficial de app / OAuth en Miro: https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app
2. 🖼️ **URL o ID de tu tablero de Miro** (ej. `https://miro.com/app/board/XXXX=/`):
   - 👉 Abrir tus tableros de Miro: https://miro.com/app/dashboard/
3. 🟢 **Node.js 20+** *(opcional, solo necesario si el agente ejecuta `scripts/miro.mjs`)*.

> 💬 **Onboarding integrado:** Si no tienes configurados `MIRO_ACCESS_TOKEN` o `MIRO_BOARD_ID`, la skill indica al agente que te los pida entregándote estos enlaces directos.

---

### 📥 Instalación

Consulta [INSTALLATION.md](./INSTALLATION.md) para ver todos los agentes, o copia la carpeta `miro-flow` en:

- 📂 **Por proyecto (recomendado para equipos):**
  - Antigravity / Universal: `.agents/skills/miro-flow/`
  - Claude Code: `.claude/skills/miro-flow/`
  - Codex: `.codex/skills/miro-flow/`
- 🌍 **Global (disponible en todos tus proyectos):**
  - Antigravity (Windows): `%USERPROFILE%\.gemini\config\skills\miro-flow\`
  - Antigravity (macOS / Linux): `~/.gemini/config/skills/miro-flow/`
  - Claude Code: `~/.claude/skills/miro-flow/`

---

### 💬 Ejemplos de uso (Prompts)

Una vez instalada, pídele a tu agente cosas como:
- *"Organiza los apuntes de `reunion.md` en mi tablero de Miro."*
- *"Lee mi tablero de Miro y ordena esta documentación técnica en frames por módulo."*
- *"Crea el modelo entidad-relación y el flujo de autenticación en Miro."*
- *"Previsualiza el layout primero (`--dry-run`) antes de dibujar nada en Miro."*

---

### 🛠️ Referencia del CLI (`scripts/miro.mjs`)

Define las variables de entorno (o pásalas con `--token` y `--board`):
```bash
export MIRO_ACCESS_TOKEN="tu_token"
export MIRO_BOARD_ID="https://miro.com/app/board/XXXX=/"
```

Comandos disponibles:
```bash
# 1. 🔍 Leer frames existentes y espacio ocupado en el tablero
node scripts/miro.mjs read --board "$MIRO_BOARD_ID"

# 2. 📐 Calcular layout libre de colisiones sin modificar Miro
node scripts/miro.mjs layout --plan examples/notes-and-docs.json --out plan.json

# 3. 🧪 Simular el dibujo (dry-run)
node scripts/miro.mjs draw --plan plan.json --board "$MIRO_BOARD_ID" --dry-run

# 4. 🎨 Dibujar frames, elementos y conectores en Miro
node scripts/miro.mjs draw --plan plan.json --board "$MIRO_BOARD_ID"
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
- 📝 `text` — Bloques de texto enriquecido (`<p>`, `<strong>`, `<br>`).
- 🗄️ `entity` — Tabla E-R en dos piezas (cabecera + cuerpo).

---

### ⚠️ Limitaciones y notas
- La detección de espacio libre inspecciona los `frames` existentes; los elementos sueltos fuera de *frames* no se consideran al calcular colisiones entre *frames*.
- Si el dibujo falla a la mitad (por ejemplo, por un corte de red), los elementos ya creados permanecen en el tablero.
- Nunca subas archivos `.env` ni tokens de Miro a tu repositorio.

### 📜 Licencia
Licencia MIT — Copyright © 2026 **Joseph Rivera**. Ver [LICENSE](./LICENSE).
