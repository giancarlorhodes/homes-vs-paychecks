import * as d3 from "d3";

export function drawCharts({ label, rows, story }) {

  const records = rows.map(([metro, year, prices, pay]) => ({ metro, year, prices, pay, gap: prices - pay }));
  const years = [...new Set(records.map((d) => d.year))].sort(d3.ascending);
  const base = years[0];
  const end = years.at(-1);
  const metros = d3.group(records, (d) => d.metro);
  const ranking = records.filter((d) => d.year === end)
    .sort((a, b) => d3.descending(a.gap, b.gap) || d3.ascending(a.metro, b.metro));
  const blue = "#075b77";
  const orange = "#a44923";
  const slate = "#526775";
  const formatGap = (value) => value === 0 ? "0" : d3.format("+.1~f")(value);

  document.querySelector("#status").textContent = label;
  document.querySelector("#index-note").textContent = `Both series start at 100 in ${base}. The panels share the same scales.`;
  document.querySelector("#rank-note").textContent = `Home-price growth minus pay growth from ${base} to ${end}, in percentage points.`;

  if (story) {
    document.querySelector("#story-opening").textContent = story.opening;
    document.querySelector("#trends-heading").textContent = story.trends;
    document.querySelector("#ranking-heading").textContent = story.ranking;
    document.querySelector("#history-heading").textContent = story.timeline;
    document.querySelector("#timeline-insight").textContent = story.timelineNote;
  }
  document.querySelector(".sources").hidden = !story;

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

  function canvas(container, width, height, margin, description) {
    const chart = d3.select(container).append("svg")
      .attr("viewBox", [0, 0, width, height]).attr("role", "img")
      .attr("aria-label", description);
    chart.append("desc").text(description);
    const bounds = chart.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    return { bounds, w: width - margin.left - margin.right, h: height - margin.top - margin.bottom };
  }

  function timeAxes(bounds, x, y, w, h, tickCount) {
    bounds.append("g").attr("class", "grid")
      .call(d3.axisLeft(y).ticks(4).tickSize(-w).tickFormat(""));
    bounds.append("g").call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(5));
    const ticks = d3.ticks(base, end, tickCount).filter((year) => year > base + 1 && year < end - 1);
    bounds.append("g").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).tickValues([base, ...ticks, end]).tickFormat(d3.format("d")).tickSize(0).tickPadding(6));
  }

  function metroSeries(metro) {
    const byYear = new Map(metros.get(metro).map((point) => [point.year, point]));
    return years.map((year) => byYear.get(year) ?? { year });
  }

  function drawLine(bounds, data, x, y, field, color, dashPattern) {
    const line = d3.line().defined((d) => Number.isFinite(d[field]))
      .x((d) => x(d.year)).y((d) => y(d[field]));
    bounds.append("path").datum(data).attr("d", line).attr("fill", "none")
      .attr("stroke", color).attr("stroke-width", 2.6).attr("stroke-dasharray", dashPattern);
  }

  document.querySelector("#ending-values").textContent = `${end} index`;
  const indexDomain = d3.extent(records.flatMap(({ prices, pay }) => [prices, pay]));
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
    const { bounds, w, h } = canvas(panel.node(), 320, 93,
      { top: 10, right: 18, bottom: 22, left: 30 }, `${metro}: home prices and annual pay indexed to ${base}.`);
    const x = d3.scaleLinear([base, end], [0, w]);
    const y = d3.scaleLinear(indexDomain, [h, 0]).nice(4);
    timeAxes(bounds, x, y, w, h, 3);
    bounds.append("line").attr("x2", w).attr("y1", y(100)).attr("y2", y(100))
      .attr("stroke", "#a5b7be");
    const data = metroSeries(metro);
    drawLine(bounds, data, x, y, "prices", blue, null);
    drawLine(bounds, data, x, y, "pay", orange, "6 4");
  }

  {
    const { bounds, w, h } = canvas("#ranking", 440, 68 + ranking.length * 34,
      { top: 10, right: 46, bottom: 38, left: 113 },
      ranking.map((d) => `${d.metro}: ${formatGap(d.gap)} percentage points`).join(". "));
    const extent = d3.extent([0, ...ranking.map((d) => d.gap)]);
    const padding = (extent[1] - extent[0]) * 0.12 || 1;
    const x = d3.scaleLinear([extent[0] - padding, extent[1] + padding], [0, w]);
    const y = d3.scaleBand(ranking.map((d) => d.metro), [0, h]).padding(0.35);
    bounds.append("g").attr("class", "grid").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-h).tickFormat(""));
    bounds.append("g").call(d3.axisLeft(y).tickSize(0).tickPadding(7));
    bounds.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y2", h).attr("stroke", slate);
    bounds.selectAll("rect").data(ranking).join("rect")
      .attr("x", (d) => Math.min(x(0), x(d.gap))).attr("y", (d) => y(d.metro))
      .attr("width", (d) => Math.abs(x(d.gap) - x(0))).attr("height", y.bandwidth())
      .attr("fill", (d) => d.gap < 0 ? orange : blue);
    bounds.selectAll(".value").data(ranking).join("text").attr("class", "value")
      .attr("x", (d) => x(d.gap) + (d.gap < 0 ? -5 : 5))
      .attr("y", (d) => y(d.metro) + y.bandwidth() / 2).attr("dy", "0.35em")
      .attr("text-anchor", (d) => d.gap < 0 ? "end" : "start")
      .attr("font-size", 11).attr("font-weight", 700).text((d) => formatGap(d.gap));
    bounds.append("g").attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(0).tickPadding(6));
  }

  {
    const contrasted = [highest, lowest];
    const comparison = ranking.find((entry) => entry.metro === story?.comparisonMetro);
    if (comparison && !contrasted.includes(comparison)) contrasted.push(comparison);

    const colors = [blue, slate, "#795188"];
    const dashes = [null, "6 4", "2 3"];
    const data = contrasted.map((d) => metroSeries(d.metro));
    const { bounds, w, h } = canvas("#timeline", 440, 225,
      { top: 10, right: 24, bottom: 32, left: 32 }, `Growth gaps over time for ${contrasted.map((d) => d.metro).join("; ")}.`);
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
    const point = data.flat().find((d) => d.metro === story?.highlight?.metro && d.year === story?.highlight?.year);
    if (point) {
      bounds.append("circle").attr("cx", x(point.year)).attr("cy", y(point.gap))
        .attr("r", 4).attr("fill", blue).attr("stroke", "white");
      bounds.append("text").attr("x", x(point.year) - 9).attr("y", y(point.gap) + 13)
        .attr("text-anchor", "end").attr("font-size", 10).attr("fill", blue)
        .text(`${point.year}: ${formatGap(point.gap)} pp`);
    }
  }
}

