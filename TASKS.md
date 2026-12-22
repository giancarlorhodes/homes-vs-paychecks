# Homes vs. Paychecks progress

Read this before starting. Move a task between sections as work progresses. Include the owner, files, checks and next step. Suggested checks are unassigned until requested.

## In progress

No active implementation task recorded.

## Completed

- [x] Codex tested all three chapters on desktop and mobile widths. Navigation passed. See the label issues below.

- [x] Codex documented root commands in README.md and verified the production build.

- [x] Codex configured the project sidebar and verified Claude Code and Codex tabs in VS Code. Workspace preferences are in .vscode/settings.json.
- [x] Codex added AGENTS.md, CLAUDE.md and TASKS.md for shared instructions and handoffs.
- [x] Codex checked D3/public/datasets/metro-annual.json at setup. All 216 metro-year pairs are unique across six metros from 1990 to 2025. Both indexes are finite and start at 100. Prices outgrew pay in four metros by 2025.

## Browser checks

Codex tested the local production build from D3/dist in Chrome 159 with Playwright. Desktop was 1440 × 900. Mobile used touch emulation at 390 × 844 and 320 × 844, without physical devices.

| Chapter | Results at all three widths |
| --- | --- |
| Price and pay | All six metro charts rendered with index ticks and years. All six year sliders passed keyboard checks. |
| Metro ranking | All six metros and signed gaps appeared in descending order, from Denver (+324.1) to San Jose (−144.9). |
| Gap over time | Three series rendered with year and percentage-point labels. The year slider passed keyboard checks. |

- Tab reached the chapter controls. Left and Right wrapped between tabs. Home and End selected the first and last chapters. Focus followed selection and only one panel remained visible.
- Each year slider received keyboard focus. Home, Right, End and Left set the reported year to 1990, 1991, 2025 and 2024 respectively. Tapping the middle of the first trend chart and the gap chart selected 2007 on both mobile widths.
- All three chapter links completed the round trip with Enter on desktop and taps on mobile. No page had horizontal overflow or an uncaught JavaScript error.

## Open findings and reproduction steps

1. **Small mobile labels.** At 390 px wide, open each chapter at default zoom. Trend ticks render at about 5 px, ranking text at 7–8 px and gap ticks at 7 px. Repeat at 320 px and the range drops to 4–7 px. On Price and pay, the final letter of “readings” wraps to its own line at 320 px.
2. **Gridline through the units label.** At any tested width, open Gap over time and inspect the upper left. The 400 gridline runs through “Percentage points”.
3. **Missing favicon.** Serve D3/dist as static files and reload in desktop Chrome with the Network panel open. The request for /favicon.ico returned 404. Chart data loaded successfully.

## Latest handoff

Codex completed the requested browser checks and updated TASKS.md only. The findings remain open. Prioritize mobile label readability, then retest all three widths after layout changes.
