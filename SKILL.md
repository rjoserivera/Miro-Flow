---
name: miro-flow
description: >-
  Helps you manage your Miro board and organize documentation, study/meeting notes, sticky notes,
  flowcharts, architecture diagrams, and ER database models directly from text, Markdown, or
  conversation context using the Miro REST API v2. Use whenever the user wants to organize notes
  or documentation on Miro, clean up or structure a Miro board, or draw diagrams on Miro.
---

# Miro Flow

Turn unorganized notes, Markdown documentation, meeting summaries, or system specs into clean, color-coded, non-overlapping structures on a **Miro board** using the **Miro REST API v2**.

No extra AI API key is needed: **you (the AI agent)** read the user's files/notes, inspect the board, design the plan, and use the zero-dependency helper [scripts/miro.mjs](./scripts/miro.mjs) (requires Node.js 20+, zero `npm install`) or direct `fetch` calls.

## 1. Onboarding: Ask for Credentials & Links

Before calling the Miro API, check if `MIRO_ACCESS_TOKEN` and `MIRO_BOARD_ID` are already available in environment variables or `.env`.

**If either is missing, ask the user directly and always include these links so they can get them right away:**
1. **Miro Access Token** (needs `boards:read` and `boards:write` permissions):
   - Direct link to create/copy token: https://miro.com/app/settings/user-profile/apps
   - OAuth / App setup docs: https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app
2. **Miro Board URL or ID** (e.g., `https://miro.com/app/board/XXXX=/`):
   - Direct link to open their Miro boards: https://miro.com/app/dashboard/
3. **Target & Scope**: Ask if they want to organize into a **new frame**, **append to an existing frame**, or **preview the layout (`layout --dry-run`) before drawing**.

Never hardcode or commit tokens.

## 2. What This Skill Helps With

- **Organize documentation & notes**: Turn `.md` files, class notes, brainstorming dumps, or meeting transcripts into structured frames with sticky notes, text blocks, and summary cards.
- **Clean up & group existing boards**: Inspect existing frames, group loose notes by topic, or append new sections below existing content without overlapping.
- **Draw technical diagrams**: Flowcharts (`rhombus` decisions labeled `Sí`/`No` or `Yes`/`No`), architecture diagrams, use cases, and Entity-Relationship (ER) database tables.

## 3. Workflow

1. **Read the current board state** before creating anything:
   ```bash
   node scripts/miro.mjs read --board "$MIRO_BOARD_ID"
   ```
   This returns all existing frames with their coordinates, dimensions, and `occupiedUntil`.
2. **Design the JSON plan** following [references/miro-api-v2.md](./references/miro-api-v2.md) (and see [examples/notes-and-docs.json](./examples/notes-and-docs.json) or [examples/architecture-and-er.json](./examples/architecture-and-er.json)).
3. **Validate layout (dry-run)** to compute collision-free frame positions and clamp child coordinates:
   ```bash
   node scripts/miro.mjs layout --plan plan.json --board "$MIRO_BOARD_ID" --out plan.json
   ```
   *(If `MIRO_BOARD_ID` / token aren't set yet, omit `--board` to test layout locally).*
4. **Draw onto Miro** (frames → shapes/sticky notes/entities/texts → connectors, with automatic `429` retry):
   ```bash
   node scripts/miro.mjs draw --plan plan.json --board "$MIRO_BOARD_ID"
   ```

## 4. Direct API Fallback

If Node.js 20+ is unavailable, call the Miro REST API v2 directly as documented in [references/miro-api-v2.md](./references/miro-api-v2.md). Always create items in strict order (`frames` → child items → `connectors`) and never retry `POST` on `5xx` errors to avoid duplicates.
