---
name: miro-flow
description: >-
  Manages Miro boards and organizes Markdown documentation, meeting or study notes, sticky notes,
  flowcharts, architecture diagrams, and ER database models via the Miro REST API v2. Use when the
  user asks to read, organize, clean up, structure, or draw notes, documentation, or diagrams on a
  Miro board.
---

# Miro Flow

Organize unformatted notes, Markdown documentation, meeting transcripts, or technical specs into color-coded, collision-free frames, sticky notes, and diagrams on a Miro board.

## Helper Script (Black Box)

Resolve all relative paths from this skill's directory (`<skill-dir>`). Run [miro.mjs](./scripts/miro.mjs) with `--help` first to inspect commands and flags instead of reading its source code:

```bash
node "<skill-dir>/scripts/miro.mjs" --help
```

*(Requires Node.js 20+ with zero `npm install`.)*

## 1. Credential & Board Onboarding

Before calling the Miro API, check whether `MIRO_ACCESS_TOKEN` and the target board URL or ID (`MIRO_BOARD_ID` or user-supplied URL) are available in environment variables or `.env`.

If either value is missing, stop and ask the user for it, always providing these direct links:
1. **Miro Access Token** (requires `boards:read` and `boards:write` permissions):
   - Create or copy token: `https://miro.com/app/settings/user-profile/apps`
   - OAuth / App setup docs: `https://developers.miro.com/docs/rest-api-build-your-first-hello-world-app`
2. **Miro Board URL or ID** (e.g., `https://miro.com/app/board/XXXX=/`):
   - Open Miro dashboard: `https://miro.com/app/dashboard/`

If the target scope is ambiguous, ask whether to create **new frames**, **append to an existing frame**, or **preview with `--dry-run` first**. Never hardcode, echo into tracked files, or commit `MIRO_ACCESS_TOKEN`.

## 2. Workflow

1. **Read current board state** before planning changes so existing frames and occupied space (`occupiedUntil`) are respected:
   ```bash
   node "<skill-dir>/scripts/miro.mjs" read --board "<board_url_or_id>"
   ```
2. **Build a JSON plan** conforming to the schema, frame types, HTML constraints, and coordinate rules in [miro-api-v2.md](./references/miro-api-v2.md). Use [notes-and-docs.json](./examples/notes-and-docs.json) or [architecture-and-er.json](./examples/architecture-and-er.json) as canonical templates. Save temporary plan files in a scratch or OS temp directory rather than inside the user's repository.
3. **Compute layout and preview with `--dry-run`** to calculate collision-free frame slots, clamp child coordinates, and inspect `framesToCreate`, `framesReused`, `itemsToCreate`, `connectorsToCreate`, `unmatchedShapes`, and `unmatchedConnectors`:
   ```bash
   node "<skill-dir>/scripts/miro.mjs" layout --plan "<plan.json>" --board "<board_url_or_id>" --out "<plan.json>"
   node "<skill-dir>/scripts/miro.mjs" draw --plan "<plan.json>" --board "<board_url_or_id>" --dry-run
   ```
   *(Omit `--board` when testing layout locally without credentials.)* Fix any `unmatchedShapes` or `unmatchedConnectors` before proceeding. If the user asked for a preview or the batch is large, present the dry-run summary and confirm before writing to Miro.
4. **Draw onto Miro**:
   ```bash
   node "<skill-dir>/scripts/miro.mjs" draw --plan "<plan.json>" --board "<board_url_or_id>"
   ```

## 3. Direct API Fallback

If Node.js 20+ is unavailable, call the Miro REST API v2 endpoints documented in [miro-api-v2.md](./references/miro-api-v2.md) directly in dependency order (`frames` -> child items -> `connectors`). Respect `Retry-After` on `HTTP 429` and never retry `POST` requests on `5xx` responses to prevent duplicate items.

## Verification

1. Confirm `draw --dry-run` exits with code `0` and returns `"unmatchedShapes": []` and `"unmatchedConnectors": []`.
2. Confirm `draw` exits with code `0` and outputs `"ok": true` with the expected `createdFrames`, `reusedFrames`, `createdItems`, and `createdConnectors` counts.
3. Run `read --board "<board_url_or_id>"` when final board state confirmation is needed.
