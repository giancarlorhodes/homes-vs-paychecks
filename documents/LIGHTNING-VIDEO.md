# Lightning video rehearsal

Due Monday, December 7 at 11:59 p.m. Submit a recording of five minutes or less in the Brightspace lightning assignment. Aim for about 4 minutes and 40 seconds in rehearsal.

## 0:00–0:55 · Open with the question, data, and code choices

“Did home prices and average annual pay grow at the same pace? I compared six U.S. metros from 1990 to 2025. In four, home prices grew faster. In San Francisco and San Jose, pay grew faster.”

“For home prices, I used the FHFA House Price Index. For pay, I used the Bureau of Labor Statistics’ average annual pay per covered job. I chose 1990 through 2025 because both measures were available for all six metros over those years.”

“I used Python to match and rebase the data. I used csv to read the source files, statistics to average quarterly prices, and json to export the chart data. On the frontend, I used vanilla JavaScript and D3.js for the interactive charts, and Node.js with Vite to run and build the site.”


## Three essential project files

1. [prepare_metro_data.py](scripts/prepare_metro_data.py) combines the FHFA and BLS records, checks coverage, and rebases both measures to 1990.
2. [metro-annual.json](public/datasets/metro-annual.json) holds the prepared indexes that feed all three charts.
3. [charts.js](src/charts.js) calculates the growth gap, draws the D3 charts, and handles the tooltips.

For the video, I can summarize the flow in one sentence. “Python prepares the data, JSON carries it to the browser, and D3 turns it into interactive charts.”

## 0:55–1:50 · Show the shared baseline

“Both lines start at 100 in 1990. A value of 200 would mean that measure doubled. Every metro uses the same axes, so the slopes and the space between the lines can be compared across rows. The solid line shows home prices and the dashed line is average annual pay per covered job.”

Point at Denver and then San Jose. In Denver the price line finishes above pay. In San Jose it finishes below.

## 1:50–2:55 · Open Metro ranking

“The bars compare the difference in cumulative growth in 2025. Denver’s home prices grew about 586%, while average annual pay grew about 261%. The unrounded values give a gap of 324 percentage points. In San Jose, prices rose about 406%, but pay rose about 551%, leaving a gap of −145 points.”

Point out the zero line. San Francisco also finished below zero, by about 66 points. Its label refers to the full San Francisco–Oakland–Fremont metro.

## 2:55–4:00 · Open Gap over time

“The final ranking hides the path. In Denver, the gap went from about 209 points in 2020 to 339 in 2022, then eased to 324 by 2025. St. Louis ended with a much smaller price lead of about 48 points. San Jose’s line sometimes crossed above zero. Pay had grown faster from 1990 to 2025. If I start in 2000 instead, prices grew about 20 percentage points faster through 2025. The starting year matters.”

Hover over 2022 to show the three exact values. Describe the pattern shown in the chart without attributing it to a cause.

## 4:00–4:40 · Close with the takeaway and scope

“Home-price growth outpaced pay in most of these metros, but how far and when varied substantially. This measures nominal price and pay growth. To assess actual affordability, I’d add mortgage costs and household income. BLS also changed metro definitions during the period, which matters when reading long-run comparisons.”



## Recording setup

Open the D3 folder, run `npm run dev`, and open the URL Vite prints. Start on Price and pay and use the three tabs during the recording. Rehearse once with a timer. Play back the recording to check audio, readability, and total length before uploading it.
