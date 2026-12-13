import * as d3 from "d3";

export function drawCharts({ label, rows, story }) {

  // Convert each JSON row into a named record. Both indexes start at 100, so
  // subtracting them gives the cumulative growth gap in percentage points.
  const records = rows.map(([metro, year, prices, pay]) => ({ metro, year, prices, pay, gap: prices - pay }));

  // Share one sorted list of observed years across the charts and their keyboard
  // controls.
  const years = [...new Set(records.map((d) => d.year))].sort(d3.ascending);
  const base = years[0];
  const end = years.at(-1);
  const metros = d3.group(records, (d) => d.metro);


  // Compare the same end year for every metro. Sort equal gaps by metro name.
  const ranking = records.filter((d) => d.year === end)
    .sort((a, b) => d3.descending(a.gap, b.gap) || d3.ascending(a.metro, b.metro));
  const blue = "#075b77";
  const orange = "#a44923";
  const slate = "#526775";

  
  // Display signed gaps rounded to one decimal place without altering the stored
  // values.
  const formatGap = (value) => value === 0 ? "0" : d3.format("+.1~f")(value);

  document.querySelector("#status").textContent = label;
  document.querySelector("#rank-note").textContent = `Home-price growth minus pay growth from ${base} to ${end}, in percentage points.`;

  // Use the dataset narrative when supplied. The page already contains default
  // headings.
  if (story) {
    document.querySelector("#story-opening").textContent = story.opening;
    document.querySelector("#trends-heading").textContent = story.trends;
    document.querySelector("#ranking-heading").textContent = story.ranking;
    document.querySelector("#history-heading").textContent = story.timeline;
    document.querySelector("#timeline-insight").textContent = story.timelineNote;
  }
  document.querySelector(".sources").hidden = !story;

  // Use the ranking extremes to write the end-year takeaway and anchor the timeline.
  const highest = ranking[0];
  const lowest = ranking.at(-1);
  document.querySelector("#rank-takeaway").textContent =
    highest.gap === lowest.gap
      ? `Every metro ended ${end} with the same growth gap. Their paths to that point can still differ.`
      : `In ${end}, the gap ranged from ${formatGap(lowest.gap)} points in ${lowest.metro} to ${formatGap(highest.gap)} in ${highest.metro}.`;

  const endingSpread = highest.gap - lowest.gap;
  document.querySelector("#timeline-takeaway").textContent =
    endingSpread === 0
      ? `${highest.metro} and ${lowest.metro} finished with equal growth gaps in ${end}.`
      : `By ${end}, ${highest.metro} and ${lowest.metro} were ${d3.format(".1~f")(endingSpread)} percentage points apart. They started at the same baseline in ${base}.`;

  // Use a responsive SVG viewBox. Move the plot origin inside the margins to leave
  // room for axes.
  function canvas(container, width, height, margin, description) {
    const chart = d3.select(container).append("svg")
      .attr("viewBox", [0, 0, width, height]).attr("role", "img")
      .attr("aria-label", description);
    chart.append("desc").text(description);
    const bounds = chart.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    return { bounds, w: width - margin.left - margin.right, h: height - margin.top - margin.bottom };
  }

  // Draw horizontal gridlines and y labels from the same ticks. Include both endpoint
  // years and avoid crowding them with nearby labels.
  function timeAxes(bounds, x, y, w, h, tickCount, yTicks = y.ticks(4)) {
    bounds.append("g").attr("class", "grid")
      .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));
    bounds.append("g").call(d3.axisLeft(y).tickValues(yTicks).tickSize(0).tickPadding(5));
    const ticks = d3.ticks(base, end, tickCount).filter((year) => year > base + 1 && year < end - 1);
    bounds.append("g").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).tickValues([base, ...ticks, end]).tickFormat(d3.format("d")).tickSize(0).tickPadding(6));
  }

  // Align each metro to the same years. Empty records preserve missing years so plots
  // can show breaks.
  function metroSeries(metro) {
    const byYear = new Map(metros.get(metro).map((point) => [point.year, point]));
    return years.map((year) => byYear.get(year) ?? { year });
  }

  // Encode year and value as x and y position. Skip missing values to break the path
  // at gaps in the data.
  function drawLine(bounds, data, x, y, field, color, dashPattern) {
    const line = d3.line().defined((d) => Number.isFinite(d[field]))
      .x((d) => x(d.year)).y((d) => y(d[field]));
    bounds.append("path").datum(data).attr("d", line).attr("fill", "none")
      .attr("stroke", color).attr("stroke-width", 2.6).attr("stroke-dasharray", dashPattern);
  }

  document.querySelector("#ending-values").textContent = `${end} readings`;
  // Allow only one inspector to remain visible, including when a touch user moves
  // between charts.
  let hideActiveInspector;

  // Share tooltip behavior across the time-series charts. Each chart provides the
  // values it wants to display.
  function addYearInspector({ container, bounds, x, y, w, h, label, controlsId, heading, readings }) {
    const tooltip = container.append("div").attr("class", "gap-tooltip").attr("aria-hidden", "true")
      .property("hidden", true);
    const cursor = bounds.append("g").attr("class", "gap-cursor").style("display", "none");
    cursor.append("line").attr("y2", h).attr("stroke", slate).attr("stroke-dasharray", "3 3");

    let selectedYear = end;
    // Overlay a transparent rectangle for pointer interaction and expose it as a
    // keyboard-accessible year slider.
    const target = bounds.append("rect").attr("class", "gap-target")
      .attr("width", w).attr("height", h).attr("fill", "transparent")
      .attr("tabindex", 0).attr("role", "slider")
      .attr("aria-label", label)
      .attr("aria-valuemin", base).attr("aria-valuemax", end).attr("aria-valuenow", end)
      .attr("aria-describedby", controlsId);

    function showYear(year) {
      if (hideActiveInspector !== hideYear) hideActiveInspector?.();
      hideActiveInspector = hideYear;
      selectedYear = year;
      // Find the selected year in the shared array and mark only readings that have a
      // plotted value and color.
      const yearIndex = d3.bisectLeft(years, year);
      const values = readings(yearIndex);
      cursor.style("display", null).attr("transform", `translate(${x(year)},0)`);
      cursor.selectAll("circle").data(values.filter((reading) => reading.color && Number.isFinite(reading.value)))
        .join("circle").attr("cy", (reading) => y(reading.value)).attr("r", 3.5)
        .attr("fill", (reading) => reading.color).attr("stroke", "white");

      // Use the same formatted readings for the visual tooltip and the slider
      // announcement.
      const readingText = (reading) => Number.isFinite(reading.value) ? reading.format(reading.value) : "Unavailable";
      target.attr("aria-valuenow", year).attr("aria-valuetext",
        `${year}. ${values.map((reading) => `${reading.label}: ${readingText(reading)}`).join("; ")}`);
      tooltip.property("hidden", false).text("");
      tooltip.append("strong").text(heading ? `${heading} · ${year}` : year);
      for (const reading of values) {
        const readingRow = tooltip.append("div");
        readingRow.append("span").text(reading.label);
        readingRow.append("b").text(readingText(reading));
      }
      // Convert the SVG position to screen pixels, then position the tooltip beside
      // the guide and keep it inside the container.
      const plot = target.node().getBoundingClientRect();
      const frame = container.node().getBoundingClientRect();
      const anchor = plot.left - frame.left + x(year) / w * plot.width;
      const tooltipWidth = tooltip.node().offsetWidth;
      const left = anchor + 12 + tooltipWidth <= frame.width ? anchor + 12 : anchor - tooltipWidth - 12;
      tooltip.style("left", `${Math.max(0, Math.min(left, frame.width - tooltipWidth))}px`)
        .style("top", `${plot.top - frame.top + 6}px`);
    }

    // Dismiss both the readout and the crosshair, and release the active inspector if
    // this chart owns it.
    function hideYear() {
      tooltip.property("hidden", true);
      cursor.style("display", "none");
      if (hideActiveInspector === hideYear) hideActiveInspector = undefined;
    }

    function inspectPointer(event) {
      // Invert the x scale and snap the pointer to the closest observed year.
      const [pointerX] = d3.pointer(event, bounds.node());
      showYear(years[d3.bisectCenter(years, x.invert(pointerX))]);
    }

    // Hover and tap inspect a year. Arrow keys move among observed years, Home and
    // End jump to the limits, and Escape dismisses.
    target.on("pointermove pointerdown", inspectPointer)
      .on("pointerleave", (event) => { if (event.pointerType === "mouse") hideYear(); })
      .on("focus", () => showYear(selectedYear)).on("blur", hideYear)
      .on("keydown", (event) => {
        const index = d3.bisectLeft(years, selectedYear);
        const next = {
          ArrowLeft: years[Math.max(0, index - 1)],
          ArrowRight: years[Math.min(years.length - 1, index + 1)],
          Home: base,
          End: end,
        }[event.key];
        if (event.key === "Escape") hideYear();
        if (next === undefined) return;
        event.preventDefault();
        showYear(next);
      });
  }

  // Price and pay. Derive a common vertical domain from both series so the six rows
  // remain comparable.
  const [minIndex, maxIndex] = d3.extent(records.flatMap(({ prices, pay }) => [prices, pay]));
  const indexFloor = Math.floor(minIndex / 25) * 25;
  const indexCeiling = Math.max(indexFloor + 100, Math.ceil(maxIndex / 100) * 100);
  // Set gridlines every 100 index points. The plotted floor can sit below the first
  // labeled tick.
  const indexTicks = d3.range(Math.ceil(indexFloor / 100) * 100, indexCeiling + 1, 100);
  document.querySelector("#index-note").textContent =
    `Both series start at 100 in ${base}. All panels share a ${indexFloor}–${indexCeiling} scale with 100-point gridlines.`;
  // Give each metro one table row, with its chart in the middle and end-year values
  // on the right.
  for (const metro of metros.keys()) {
    const row = d3.select("#multiples").append("tr");
    row.append("th").attr("scope", "row").text(metro);
    const panel = row.append("td").attr("class", "trend-cell");
    const values = row.append("td").attr("class", "ending-cell");
    const last = ranking.find((entry) => entry.metro === metro);
    for (const [field, caption] of [["prices", "Prices"], ["pay", "Pay"]]) {
      const value = values.append("span").attr("class", "ending-value");
      value.append("span").text(caption);
      value.append("strong").text(last ? d3.format(".1~f")(last[field]) : "—");
    }
    const growthGap = values.append("span").attr("class", "ending-value");
    growthGap.append("span").text("Growth gap");
    growthGap.append("strong").text(last ? `${formatGap(last.gap)} pp` : "—");

    const { bounds, w, h } = canvas(panel.node(), 320, 144,
      { top: 10, right: 18, bottom: 22, left: 30 }, `${metro}: home prices and annual pay indexed to ${base}.`);
    const x = d3.scaleLinear([base, end], [0, w]);
    const y = d3.scaleLinear([indexFloor, indexCeiling], [h, 0]);
    timeAxes(bounds, x, y, w, h, 3, indexTicks);
    bounds.append("line").attr("x2", w).attr("y1", y(100)).attr("y2", y(100))
      .attr("stroke", "#a5b7be");
    // Plot prices and pay against the same baseline, using a solid line for prices
    // and a dashed line for pay.
    const data = metroSeries(metro);
    drawLine(bounds, data, x, y, "prices", blue, null);
    drawLine(bounds, data, x, y, "pay", orange, "6 4");
    panel.select("svg").attr("role", "group");
    addYearInspector({
      container: panel, bounds, x, y, w, h, heading: metro,
      label: `Explore price and pay indexes for ${metro} by year`, controlsId: "trend-controls",
      readings: (yearIndex) => {
        const point = data[yearIndex];
        const formatIndex = d3.format(".1~f");
        return [
          { label: "Home-price index", value: point.prices, color: blue, format: formatIndex },
          { label: "Pay index", value: point.pay, color: orange, format: formatIndex },
          { label: "Growth gap", value: point.gap, format: (value) => `${formatGap(value)} pp` },
        ];
      },
    });
  }

  {
    // Metro ranking. Give each metro a row in descending order of its end-year gap.
    const { bounds, w, h } = canvas("#ranking", 440, 68 + ranking.length * 34,
      { top: 10, right: 64, bottom: 38, left: 113 },
      ranking.map((d) => `${d.metro}: ${formatGap(d.gap)} percentage points`).join(". "));
    // Include zero so every bar has a common reference even when all gaps have the
    // same sign.
    const extent = d3.extent([0, ...ranking.map((d) => d.gap)]);
    const padding = (extent[1] - extent[0]) * 0.12 || 1;
    const x = d3.scaleLinear([extent[0] - padding, extent[1] + padding], [0, w]);
    const y = d3.scaleBand(ranking.map((d) => d.metro), [0, h]).padding(0.35);
    bounds.append("g").attr("class", "grid").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-h).tickFormat(""));
    bounds.append("g").call(d3.axisLeft(y).tickSize(0).tickPadding(7));
    bounds.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y2", h).attr("stroke", slate);
    // Start each bar at zero and extend it left for a negative gap or right for a
    // positive gap.
    bounds.selectAll("rect").data(ranking).join("rect")
      .attr("x", (d) => Math.min(x(0), x(d.gap))).attr("y", (d) => y(d.metro))
      .attr("width", (d) => Math.abs(x(d.gap) - x(0))).attr("height", y.bandwidth())
      .attr("fill", (d) => d.gap < 0 ? orange : blue);
    // Place signed values in a separate right-aligned column to keep them clear of
    // the bars and metro names.
    bounds.selectAll(".value").data(ranking).join("text").attr("class", "value")
      .attr("x", w + 52)
      .attr("y", (d) => y(d.metro) + y.bandwidth() / 2).attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("font-size", 11).attr("font-weight", 700).text((d) => formatGap(d.gap));
    bounds.append("g").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(0).tickPadding(6));
  }

  {
    // Gap over time. Show the ranking extremes plus the additional comparison metro
    // specified by the story.
    const contrasted = [highest, lowest];
    const comparison = ranking.find((entry) => entry.metro === story?.comparisonMetro);
    if (comparison && !contrasted.includes(comparison)) contrasted.push(comparison);

    // Match line colors and dash patterns to the legend to distinguish the metros
    // without relying on color alone.
    const colors = [blue, slate, "#795188"];
    const dashes = [null, "6 4", "2 3"];
    const data = contrasted.map((d) => metroSeries(d.metro));
    const { bounds, w, h } = canvas("#timeline", 440, 225,
      { top: 10, right: 24, bottom: 32, left: 32 }, `Growth gaps over time for ${contrasted.map((d) => d.metro).join("; ")}.`);
    // Keep the zero reference visible to show when prices and pay have grown by the
    // same amount.
    const extent = d3.extent([0, ...data.flat().map((d) => d.gap)]);
    const x = d3.scaleLinear([base, end], [0, w]);
    const y = d3.scaleLinear(extent[0] === extent[1] ? [-1, 1] : extent, [h, 0]).nice(5);
    const legend = d3.select("#timeline").insert("figcaption", "svg").attr("class", "legend");
    contrasted.forEach((d, i) => {
      legend.append("span").attr("class", "key")
        .style("border-color", colors[i]).style("border-top-style", ["solid", "dashed", "dotted"][i]);
      legend.append("span").text(d.metro);
    });
    timeAxes(bounds, x, y, w, h, 5);
    bounds.append("line").attr("x2", w).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", slate);
    bounds.append("text").attr("x", 5).attr("y", 4).attr("fill", slate)
      .attr("font-size", 10).text("Percentage points");
    data.forEach((points, i) => drawLine(bounds, points, x, y, "gap", colors[i], dashes[i]));
    const figure = d3.select("#timeline");
    figure.select("svg").attr("role", "group");
    addYearInspector({
      container: figure, bounds, x, y, w, h,
      label: "Explore the growth gap by year", controlsId: "gap-controls",
      readings: (yearIndex) => data.map((points, index) => ({
        label: contrasted[index].metro, value: points[yearIndex].gap, color: colors[index],
        format: (value) => `${formatGap(value)} pp`,
      })),
    });
  }
}

