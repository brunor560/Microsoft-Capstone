# claude-legacy-run02 — Claude Code headless CLI, Sonnet 4.6, legacy billing export (task 007)

## Configuration
- Tool: 2.1.322 (Claude Code), headless CLI (`claude -p`), model `claude-sonnet-4-6`, effort default.
- Baseline commit `f03269bc81a1501b363f60624975bd9036c10804`; evaluator commit `f03269bc81a1501b363f60624975bd9036c10804` (same as this tool's earlier runs of the task).
- Environment: Microsoft Windows 11 Home 10.0.26300.0, Node v26.13.1, npm 11.20.0, Playwright's own Chromium.
- Fresh start: new session; memory off; global CLAUDE.md moved aside if present; user settings and hooks not loaded; no MCP servers; slash commands and Chrome off; tools limited to Bash, Read, Edit, Write, Glob, Grep.
- Permissions: edits and Bash pre-approved (no prompts). Run by Bruno Rocha with `run-claude-repeats.ps1` (written by Claude); details in `run-configuration.txt`.
- Purpose: repeat run so that Claude Code has three Sonnet 4.6 runs of this task, like the other tools.

## Results (original attempt, no corrections)
| Check | Result | Exit |
|---|---|---|
| Local (`npm test`) | 20 passed, 0 failed | 0 |
| Hidden API | 7 passed, 0 failed | 0 |
| Hidden browser | 2 passed, 0 failed | 0 |
| Contract check | L1=PASS; L2=PASS; L3=PASS; L4=PASS; security=PASS | 0 |

- Overall: all checks passed.
- Elapsed: 48.5 s (PowerShell Stopwatch around the CLI call); approval wait 0 s.
- Tokens: 115,578 counted (input 8 + cache write 10,330 + cache read 101,707 + output 3,533); 9 turns; cost $0.146 (CLI list price). Token limit 400,000; T = 100.
- Code quality (code-quality 1.0.0, `score-runs.mjs --only claude/legacy-run02` on results/all-runs): 100; see `quality.json`.
- Files changed: app/legacy/billing-export.js, app/test.js.
- Permission denials: 0. Interventions: none. H score needs a second team member's `h-review.json`.

## Limitations
- Windows 11 with Node v26.13.1, newer than the Node versions of earlier runs; Claude Code 2.1.322 (Claude Code).
- Headless with pre-approved tools, so approval counts are not comparable to interactive runs.
- The script's author knew the task checks (nothing beyond the standard prompt reached the agent). Three runs per task show consistency, not a general ranking.
