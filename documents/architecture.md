# Homes vs. Paychecks — Project Architecture

**DSA 5200 Advanced Data Visualization** · Final term project · Giancarlo Rhodes

In this project, I compare home-price growth with average annual pay across six U.S. metropolitan areas from 1990 through 2025. I prepare the annual data in Python and present it with D3 in a three-tab Vite application.

## Tech Stack and Libraries

- **Python standard library.** I use `csv` to read source records, `pathlib` to resolve file paths, `statistics.mean` to average quarterly housing observations, and `json` to export the prepared dataset.
- **HTML, CSS, and JavaScript ES modules.** I use HTML for the story and chart containers, CSS for layout and styling, and JavaScript for loading data and handling tab navigation.
- **D3.js 7.** I use D3 to load the prepared JSON, draw SVG charts, map values to positions with scales, and handle chart inspection with mouse, touch, and keyboard input.   
- **D3 stands for Data-Driven Documents.** It’s the JavaScript library that turns data into visual elements on the page, such as lines, bars, axes, and labels. D3 draws and updates the charts, while Vite serves and builds the site.
- **Node.js, npm, and Vite 8.** I use Node.js and npm to run the frontend tools. I use Vite to serve the site during development, build it for production, and preview the build locally.

## Data choices

- **Home prices.** I use the FHFA All-Transactions House Price Index for all six metros. I take five metros from the FHFA master CSV and average four non-seasonally adjusted quarterly values per metro-year for all six. For San Francisco, I use FHFA’s supplemental index for the full San Francisco–Oakland–Fremont metro.
- **San Francisco source files.** I used separate extracts because my local data files lacked a matching full-metro pair. The FHFA master CSV contains the San Francisco–San Mateo–Redwood City metropolitan division (41884). I use the supplemental FHFA series for the full San Francisco–Oakland–Fremont metro (41860) and the matching BLS QCEW pay series (C4186), which was absent from my original local pay extracts. I load both files from [scripts/source-data](../D3/scripts/source-data/) alongside the main data files.
- **Freddie Mac House Price Index.** I considered this source and kept the download in my project data folder. I use FHFA as the housing input for my analysis and charts.
- **Pay.** I use BLS QCEW average annual pay per covered job across all industries and ownership categories. I compare both measures in nominal terms.
- **Coverage.** I match six metros by source area code and year for 216 metro-year observations. I excluded Detroit because the selected housing and pay series cover different areas.
- **Why 1990–2025.** I start in 1990 because it is the first year in my selected BLS series with a published all-ownership, all-industry annual pay value for all six metros. I have all four FHFA housing quarters for each metro throughout the period. I end in 2025, the latest complete year in my extracts. This lets me join by metro and year using the same published pay measure throughout.
- **Metro geography.** I match metro codes to align the housing and pay data as closely as possible. I account for a limitation of that approach by documenting the different BLS metro delineations for 1990–2012, 2013–2023, and 2024 onward. Using the published metro series keeps my cleaning and joining steps manageable while acknowledging that the counties behind a code can change.
- **Extending the history.** I found FHFA housing observations for all six metros from 1985 through 1989 and earlier BLS wage records that use older metro definitions and separate ownership rows. For example, I found Las Vegas labeled Las Vegas, NV–AZ in the historical wage series. With more time, I could verify county membership, check that all ownership groups are present, and reconstruct pay by dividing total wages by average employment for a consistent set of counties. I would then check how those county sets align with the housing series before extending the comparison.
- **Comparison.** I rebase each metro’s price and pay series to 100 in 1990. I subtract the pay index from the price index to calculate the growth gap in percentage points.

### How I calculate the indexes and growth gap

I use each metro’s own 1990 value as its baseline. For home prices, I first average the four quarterly FHFA index values for each year. For pay, I use the published BLS QCEW average annual pay per covered job. I then apply these formulas separately for each metro.

```text
Home-price index = (annual FHFA index / 1990 annual FHFA index) × 100
Pay index        = (annual QCEW pay / 1990 annual QCEW pay) × 100
Growth gap      = home-price index − pay index
```

I set both indexes to 100 in 1990. An index of 200 means the measure doubled from its baseline. To express cumulative growth as a percent, I subtract 100 from its index. Because that same 100 cancels when I compare growth rates, I can subtract the two indexes directly to get the gap in **percentage points**. A positive gap means prices grew faster, and a negative gap means pay grew faster.

I use [Python](../D3/scripts/prepare_metro_data.py) to store one row per metro-year in [metro-annual.json](../D3/public/datasets/metro-annual.json). Each row contains the metro, year, home-price index, and pay index, with the indexes rounded to six decimal places. I calculate the gap at the start of `drawCharts()` in [charts.js](../D3/src/charts.js). I reuse that in-memory value in the ranking, timeline, and tooltips. The JSON rows contain only the two indexes as numeric measures.

I map each JSON row to an object and add `gap` in the same step. In this snippet, `prices` and `pay` are the two rebased indexes.

```js
const records = rows.map(([metro, year, prices, pay]) => ({ metro, year, prices, pay, gap: prices - pay }));
```

**Example.** For St. Louis in 2024, I subtract the stored pay index of 286.133178 from the stored home-price index of 328.576589 to get 42.443411 percentage points. I round each displayed value separately, so the tooltip shows **328.6**, **286.1**, and **+42.4 pp**. Subtracting the two displayed indexes instead gives 42.5 because both have already been rounded.

## Important data files

| File or folder | Role |
| --- | --- |
| [FHFA master CSV](../data/FHFA%20All-Transactions%20House%20Price%20Index/hpi_master.csv) | I use this as my main source for quarterly metro house-price observations. |
| [BLS QCEW data](../data/BLS%20Quarterly%20Census%20of%20Employment%20and%20Wages/) | I use these annual pay records to build my six-metro comparison. |
| [San Francisco source extracts](../D3/scripts/source-data/) | I use these extracts for the supplemental quarterly FHFA index and annual QCEW pay for the full metro. |
| [prepare_metro_data.py](../D3/scripts/prepare_metro_data.py) | I use this script to match area codes, validate coverage, calculate annual indexes, and export JSON. |
| [metro-annual.json](../D3/public/datasets/metro-annual.json) | I use this file to pass my prepared indexes and story text to the frontend. |

### How I prepare and serve the chart data

```text
FHFA quarterly indexes                     BLS QCEW annual pay
Master CSV + San Francisco extract         Annual CSVs + San Francisco extract
                  \                         /
                   v                       v
              python scripts/prepare_metro_data.py
              I match metros and years, average housing quarters,
              check coverage, and rebase both series to 1990 = 100.
                                |
                                v
                public/datasets/metro-annual.json
                      /                      \
                     v                        v
          npm run dev                     npm run build
          I serve the existing file.      I copy the file into
                                          dist/datasets/metro-annual.json.
                                                      |
                                                      v
                                          npm run preview
                                          I serve the built copy.

          In dev or preview, src/data.js reads the served JSON,
          and D3 draws the charts.
```

I regenerate the JSON by running the Python script from the D3 folder. The Vite commands use the existing JSON. If I change the source data or the preparation script, I rerun Python first. To see the updated data in production preview, I also rerun the build.

## Frontend choices

- **D3 and Vite.** I use D3 to draw SVG charts and handle interactions. I use Vite to serve the project locally and build the production files into the D3 project’s dist folder.
- **Interaction.** I let readers hover, tap, or use the keyboard to inspect annual values in both time-series tabs. I use chapter buttons to guide readers through the story.

### Charts

#### Price and pay

I use six small multiples to compare home-price and pay growth within each metro and across all six metros. I encode year and index value with position on shared scales. I distinguish the two lines with color and line style, and I put the 2025 indexes next to each panel for a quick end-of-period comparison.

#### Metro ranking

I use a sorted horizontal bar chart to compare all six metros at the same endpoint. I use bar length to show the size of each growth gap and direction from zero to show whether prices or pay grew faster. I align the signed values in a separate column so readers can compare the exact gaps.

#### Gap over time

I use this chart to show when the gaps opened, narrowed, or crossed zero. I chose three cases based on their 2025 gaps: Denver had the highest gap (+324.1 percentage points), San Jose had the lowest (−144.9), and St. Louis gives me a middle case with a much smaller positive gap (+48.1). I use year and gap position to trace each path, distinguish the metros with color and line style, and draw a zero line to mark equal growth.

I keep the timeline to three lines so readers can follow each path and see where the lines cross. Adding the other metros would crowd the chart, especially near zero, with little added value for this comparison. I show all six in the Metro ranking tab, where readers can compare their ending gaps.

## Important frontend files

| File | Role |
| --- | --- |
| [index.html](../D3/index.html) | I keep the story sections, tab markup, chart containers, and methods notes here. |
| [src/main.js](../D3/src/main.js) | I load the dataset and manage tab selection and keyboard navigation here. |
| [src/data.js](../D3/src/data.js) | I load the prepared JSON served by Vite here. |
| [src/charts.js](../D3/src/charts.js) | I define the charts, scales, derived gaps, and tooltips here. |
| [src/style.css](../D3/src/style.css) | I set the responsive layout, chart styles, and tooltip styles here. |
| [package.json](../D3/package.json) and [package-lock.json](../D3/package-lock.json) | I use these files to define the Vite commands and lock dependency versions. |
