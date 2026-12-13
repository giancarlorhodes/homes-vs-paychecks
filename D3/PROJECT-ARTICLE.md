# Homes vs. Paychecks

**Giancarlo Rhodes · DSA 5200 Advanced Data Visualization**

## Main finding

From 1990 to 2025, home prices grew faster than average annual pay in four of the six metros I studied. Denver had the largest price lead at 324.1 percentage points, and pay grew faster in both Bay Area metros, by 65.6 points in San Francisco and 144.9 points in San Jose.

## Data and preparation

**Home prices.** I used the Federal Housing Finance Agency’s All-Transactions House Price Index for all six metros. I took five series from the FHFA master CSV and used the supplemental quarterly series for the full San Francisco–Oakland–Fremont metro. For each metro-year, I averaged four non-seasonally adjusted quarterly index values. [FHFA datasets](https://www.fhfa.gov/data/hpi/datasets) · [Supplemental full-metro workbook](https://www.fhfa.gov/hpi/download/quarterly_datasets/hpi_at_multid_metro.xlsx)

**Pay.** I used the Bureau of Labor Statistics’ Quarterly Census of Employment and Wages (QCEW) average annual pay per covered job, across all industries and ownership categories. I matched the FHFA and BLS metro codes, checked for duplicate or missing observations, and joined by metro and year. [BLS QCEW downloads](https://www.bls.gov/cew/downloadable-data-files.htm)

I used 1990–2025 to get a published annual pay total and all four housing quarters for every metro-year. I divided each annual value by its own metro’s 1990 value and multiplied by 100. I then subtracted the pay index from the home-price index to measure the difference in cumulative growth in percentage points. The analysis uses 216 metro-year observations. [Preparation script](scripts/prepare_metro_data.py) · [Prepared chart data](public/datasets/metro-annual.json)

## Chart choices

Chart | Reader task | Marks and channels |

**Price and pay** | Compare home-price and pay trends within and across metros. | I use two line marks in each small multiple. Horizontal position encodes year and vertical position encodes the index on common scales. Color and line style distinguish the measures. 

**Metro ranking** | Rank all six metros by their 2025 growth gaps and compare their magnitudes. | I use sorted horizontal bars. Length shows the magnitude, and direction from zero shows which measure grew faster. Signed labels give the exact gaps. 

**Gap over time** | See when the gaps widened, narrowed, or crossed zero. | I use lines with year on the horizontal axis and the gap on the vertical axis. Color and line style distinguish Denver, San Jose, and St. Louis, which represent the high, low, and middle cases. I focus on those three paths to keep crossings and changes readable. 

## Interpretation

Denver’s gap widened from about 209 percentage points in 2020 to 339 in 2022. San Jose also shows why the baseline matters. Pay led from 1990 to 2025, while prices led by about 20 percentage points using 2000 as the starting year. I compare nominal home-price and job-pay growth. Measuring household affordability would also require household income and ownership costs. BLS metro delineations changed during the study period, which can affect geographic comparability. [BLS county-to-metro crosswalk](https://www.bls.gov/cew/classifications/areas/county-msa-csa-crosswalk.htm)

## Generative AI disclosure

I used OpenAI Codex to help plan and prototype the D3 charts, and help with the README.md, and architecture.md, planning of lighting video presentation sequence. Used for planning purposes and verify my thought processes in this project. Used it for review purposes and making sure I met all the requirements for the project. 
