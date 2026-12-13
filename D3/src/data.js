import { json } from "d3";

export function loadMetroData() {
  return json(import.meta.env.BASE_URL + "datasets/metro-annual.json");
}

