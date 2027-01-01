# Changelog

## [1.1.0] - 2027-01-01
- Aligned `SKILL.md` with the official Google Antigravity Agent Skill specification: third-person `description`, `<skill-dir>` path resolution, black-box `--help` workflow, scratch-file guidance, and explicit `Verification` steps.
- Upgraded `scripts/miro.mjs` with full `--help` output, zero-dependency `.env` loading, dynamic frame width/height sizing (preventing bottom clamping on large frames), reference validation (`unmatchedShapes`, `unmatchedConnectors`), and structured JSON summaries for `draw --dry-run` and `draw`.
- Expanded `references/miro-api-v2.md` with direct Miro REST API v2 endpoint payloads and per-kind geometry rules.
- Updated `README.md` and `INSTALLATION.md` with one-command installation (`npx skills add` and `git clone` into lowercase `miro-flow`) and cross-platform setup for Windows PowerShell, macOS/Linux, and `.env`.

## [1.0.0] - 2026-12-16
- Initial release of `miro-flow` as a standalone, zero-dependency Agent Skill.
- Added `SKILL.md`, `scripts/miro.mjs`, `references/miro-api-v2.md`, and `examples/`.
- Added bilingual documentation (`README.md`) and `INSTALLATION.md`.
