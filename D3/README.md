# Homes vs. Paychecks

A DSA 5200 final project using D3 and Vite, based on the Module 11 weather exercise. The presentation version uses FHFA home prices and BLS QCEW pay for six U.S. metros from 1990 to 2025. See [Lightning video rehearsal](../documents/LIGHTNING-VIDEO.md) for a timed walkthrough.

## Run the project

From Bash, go to the final project's D3 folder. This path is for Git Bash on Windows. In WSL, use /mnt/c instead of /c.

```bash
# Change to the D3 project folder. The quotes keep the spaces in the path together.
cd "/c/MS UCM Data and AI/DSA 5200 Meongsu Lee/Final Term Project/D3"
# Install the exact dependency versions in package-lock.json. This replaces any existing node_modules folder.
npm ci
# Start the Vite development server. Open the URL it prints to see changes as you edit.
npm run dev
```

Run `npm ci` when setting up a fresh copy. Open the local URL printed by Vite. To check the production build, run:

```bash
# Build the production site and write its files to dist/.
npm run build
# Serve the production build locally. Open the URL it prints to check the built site.
npm run preview
```

The build is written to `dist/`. Open the preview URL in your browser.

## Story chapters

- **Price and pay** compares indexed growth over time using small multiples with shared scales.
- **Metro ranking** uses sorted horizontal bars to compare growth gaps, in percentage points, at the same end year.
- **Gap over time** follows Denver, St. Louis, and San Jose. The zero line marks equal cumulative growth.

Each tab shows one chart. Use the tab buttons or the links between chapters to follow the story. The price and pay tab presents up to six metro rows in a table with shared-scale trends and ending index values.

## Prepare the chart data

Run the Python script from the D3 folder to reproduce the dataset from the source files in the parent project’s data folder.

```bash
# Validate the sources and regenerate the JSON used by the three tabs.
python scripts/prepare_metro_data.py
```

The script averages four quarterly FHFA observations per metro-year, selects total-ownership and all-industry QCEW pay, and rebases both to 100 in 1990. The San Francisco extracts in `scripts/source-data/` cover the full San Francisco–Oakland–Fremont metro (FHFA 41860, BLS C4186). The loader reads `public/datasets/metro-annual.json`. The original mock data is still in `public/datasets/mock.json`.

## Project layout

- `index.html` holds the story and chart containers.
- `src/main.js` loads the data and tracks the current chapter.
- `src/data.js` selects the dataset.
- `src/charts.js` draws the charts and calculates the takeaways.
- `src/style.css` styles the page and navigation.
- `public/datasets/` contains the data served by Vite.

## To-do

- [x] Set up the D3 and Vite project and verify the dev, build, and preview commands.
- [x] Build all three mock charts and add chapter navigation.
- [x] Download FHFA housing data and BLS QCEW annual pay data.
- [x] Match six metro IDs, verify overlapping years, document BLS boundary changes, and exclude Detroit because the available geographies differ.
- [x] Prepare and validate the full six-metro extract in Python.
- [x] Choose a common base year and end year, rebase both series to 100, and export the verified metro-year data to JSON.
- [x] Load the real data in Vite and spot-check the chart values against the prepared dataset.
- [x] Write the story takeaway from the real results and annotate the charts where the evidence supports it.
- [x] Write the short project article covering sources, transformations, limitations, task/mark/channel choices, and any required AI citation.
- [ ] Record and submit the lightning video by December 7. Keep it to five minutes or less.
- [ ] Verify the final output in the chosen submission format and submit the narrative, datasets, and article by December 11.
