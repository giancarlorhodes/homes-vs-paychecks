"""Prepare the six-metro FHFA and QCEW dataset for the D3 charts.

From the D3 folder in Bash, run:

    python scripts/prepare_metro_data.py

Rerun this after changing the source CSVs, metro list, year range, calculations,
or story text. The script checks local data and replaces the generated file at
public/datasets/metro-annual.json. It uses only the Python standard library.

Skip this script when the generated JSON exists and is up to date.
Frontend-only changes such as chart styling or navigation do not require
regeneration. Run this script if the generated JSON is missing.

Vite serves the existing JSON during development. After regenerating the JSON,
run npm run build to refresh the production copy in dist/datasets/.
"""
import csv
import json
from pathlib import Path
from statistics import mean

# Resolve input and output paths relative to the script, independent of the
# current shell directory.
PROJECT = Path(__file__).resolve().parents[1]
DATA = PROJECT.parent / "data"
# Python excludes the stop value, so the last included year is 2025.
YEARS = range(1990, 2026)
# Match each chart label to its FHFA area code and its BLS QCEW area code, in that
# order.
METROS = {
    "St. Louis, MO-IL": ("41180", "C4118"),
    "San Jose, CA": ("41940", "C4194"),
    "San Francisco, CA": ("41860", "C4186"),
    "Denver, CO": ("19740", "C1974"),
    "Charlotte, NC-SC": ("16740", "C1674"),
    "Las Vegas, NV": ("29820", "C2982"),
}


# Read CSV records by column name. The encoding also handles a UTF-8 byte-order
# mark.
def source_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        yield from csv.DictReader(stream)


# Convert each source value to a number and reject duplicate keys or nonpositive
# observations.
def add_unique(values, key, raw_value):
    value = float(raw_value)
    if key in values or not value > 0:
        raise ValueError(f"Duplicate or nonpositive observation: {key}")
    values[key] = value


# Split the metro crosswalk into lookup sets for the housing and pay source
# filters.
hpi_ids, wage_ids = map(set, zip(*METROS.values()))
prices = {}
wages = {}
# Select quarterly All-Transactions observations for the metro codes and years in
# scope. Read the non-seasonally adjusted index and key it by metro, year, and
# quarter.
for row in source_rows(DATA / "FHFA All-Transactions House Price Index" / "hpi_master.csv"):
    if (
        row["place_id"] in hpi_ids and row["level"] == "MSA"
        and row["hpi_type"] == "traditional" and row["hpi_flavor"] == "all-transactions"
        and row["frequency"] == "quarterly" and int(row["yr"]) in YEARS
    ):
        add_unique(prices, (row["place_id"], int(row["yr"]), int(row["period"])), row["index_nsa"])

# Read the local BLS annual extracts. Ownership code 0 and industry code 10 select
# the all-ownership, all-industry annual pay value. Key it by metro and year.
for path in sorted((DATA / "BLS Quarterly Census of Employment and Wages").glob("*.csv")):
    for row in source_rows(path):
        year = int(row["year"])
        if (
            year in YEARS and row["area_fips"] in wage_ids
            and row["own_code"] == "0" and row["industry_code"] == "10"
        ):
            add_unique(wages, (row["area_fips"], year), row["avg_annual_pay"])

# FHFA publishes the full 41860 series in its supplemental multi-division workbook.
# Append the full San Francisco metro extracts to the same lookups. The
# supplemental sources supply the quarterly housing index and annual pay.
source_dir = PROJECT / "scripts" / "source-data"
for row in source_rows(source_dir / "fhfa-san-francisco-quarterly.csv"):
    add_unique(prices, (row["cbsa_code"], int(row["yr"]), int(row["qtr"])), row["index_nsa"])
for row in source_rows(source_dir / "qcew-san-francisco-annual.csv"):
    add_unique(wages, (row["area_fips"], int(row["year"])), row["avg_annual_pay"])

# Build the chart data one metro and year at a time, using the crosswalk to pair
# the two source series.
rows = []
for metro, (hpi_id, wage_id) in METROS.items():
    # Average the four quarterly FHFA index values. A missing quarter stops the
    # script at lookup.
    annual_prices = {
        year: mean(prices[hpi_id, year, quarter] for quarter in range(1, 5))
        for year in YEARS
    }
    for year in YEARS:
        # Divide each annual measure by its own 1990 value for the same metro and
        # multiply by 100. A missing pay observation also stops the script at
        # lookup.
        price_index = annual_prices[year] / annual_prices[YEARS.start] * 100
        wage_index = wages[wage_id, year] / wages[wage_id, YEARS.start] * 100
        # Keep six decimal places for both indexes. D3 calculates the signed
        # growth gap after loading the JSON.
        rows.append([metro, year, round(price_index, 6), round(wage_index, 6)])

# Check the expected counts before writing: four quarters and one annual pay
# observation per metro-year, producing one chart row per metro-year.
assert len(prices) == 4 * len(METROS) * len(YEARS)
assert len(wages) == len(rows) == len(METROS) * len(YEARS)
output = PROJECT / "public" / "datasets" / "metro-annual.json"
# Bundle the prepared rows with editorial text. Review the story and timeline
# comparison if the underlying data changes.
dataset = {
    "label": "FHFA and BLS · Six U.S. metros · 1990-2025",
    "story": {
        "opening": "Home prices grew faster than average annual pay in four of six metros. San Francisco and San Jose were the exceptions.",
        "trends": "Home prices and pay rose in all six metros",
        "ranking": "Denver had the largest price lead, while pay led in both Bay Area metros",
        "timeline": "Denver's lead widened sharply from 2020 to 2022",
        "timelineNote": "Denver's price-over-pay gap rose from 209 to 339 percentage points between 2020 and 2022. St. Louis finished with a smaller price lead of 48 percentage points. The San Jose result depends on the starting year. Pay grew faster from 1990 to 2025, while home prices grew about 20 percentage points faster from 2000 to 2025.",
        "comparisonMetro": "St. Louis, MO-IL",
    },
    "rows": rows,
}
# Replace the generated JSON only after the lookups and count checks succeed.
with output.open("w", encoding="utf-8") as stream:
    json.dump(dataset, stream, ensure_ascii=False, indent=2)
    stream.write("\n")
print(f"Verified {len(rows)} metro-years from {len(prices)} quarterly price observations and {len(wages)} annual pay observations.")
# Print a final-year audit sorted by growth gap. An index minus 100 gives
# cumulative percentage growth.
for metro, year, hpi, pay in sorted(rows, key=lambda row: row[2] - row[3], reverse=True):
    if year == YEARS[-1]:
        print(f"{metro}: prices {hpi - 100:+.1f}%, pay {pay - 100:+.1f}%, gap {hpi - pay:+.1f} pp")
