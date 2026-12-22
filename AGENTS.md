# Homes vs. Paychecks

Shared instructions for Codex and Claude Code. Keep project guidance here. CLAUDE.md imports this file.

## Coordinate work

- Read TASKS.md and run `git status --short` before editing. Inspect relevant diffs, including staged changes. Preserve existing work.
- For implementation, claim the task under In progress with your agent name and file scope. Recheck the file before saving. If work overlaps, coordinate with the user before editing those files.
- For a read-only review, report findings in chat with file locations and suggested checks. Leave all files, including TASKS.md, untouched.
- Before handing off edits, update TASKS.md with what changed, checks and results, and the next concrete action. Record skipped checks honestly. Keep chat history and secrets out of project files.
- Keep changes focused. Commit, push or publish only when the user requests it.

## Project map

This DSA 5200 visualization compares FHFA home prices and BLS QCEW average annual pay across six U.S. metros from 1990 through 2025. Start with D3/README.md. Consult documents/ for assignment and presentation context when relevant.

- D3/index.html and D3/src/main.js define the chapters, tab navigation and startup.
- D3/src/charts.js draws the charts. D3/src/style.css controls layout and styling.
- D3/src/data.js loads D3/public/datasets/metro-annual.json. Each row contains metro, year, price index and pay index, in that order.
- Preserve source files in data/ and D3/scripts/source-data/. For a requested data refresh, run `python scripts/prepare_metro_data.py` from D3 and inspect the generated diff. Avoid manual edits to generated data, dist/ and node_modules/.

## Verify changes

Run npm commands from D3. Use `npm ci` for a fresh checkout, `npm run dev` for local development, `npm run build` for production validation and `npm run preview` to inspect the build. There is no npm test script.

- For UI changes, check Price and pay, Metro ranking and Gap over time on wide and narrow screens. Test arrow keys, Home, End, visible focus and chapter links. Check the browser console.
- For data changes, verify one row per metro and year, finite values and both indexes at 100 in 1990. Compare metros at the same end year. The growth gap is price index minus pay index in percentage points. Positive values mean prices grew faster. Avoid inferring household affordability from these indexes alone.
- Review the final diff and untracked files. Explain the effect of changes and any remaining uncertainty.