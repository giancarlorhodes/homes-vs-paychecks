import "./style.css";
import { loadMetroData } from "./data.js";
import { drawCharts } from "./charts.js";

loadMetroData().then(drawCharts).catch((error) => {
  document.querySelector("#status").textContent = "Could not load the metro chart data.";
  console.error(error);
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

function selectTab(index, focus = false) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
  if (focus) tabs[index].focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(index));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(next, true);
  });
});

document.querySelectorAll("[data-show-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    selectTab(panels.findIndex((panel) => panel.id === button.dataset.showTab), true);
  });
});
