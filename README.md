# Homes vs. Paychecks

DSA 5200 · Meongsu Lee · Fall 2026

Explore how home prices and average annual pay changed across six U.S. metros from 1990 to 2025. The chart data is included.

## Run locally

Install Node.js 22.12 or newer with npm. Run each command block from the repository root in Git Bash or PowerShell.

On a fresh checkout, install the dependencies once.

```bash
npm --prefix D3 ci
```

Start the development server.

```bash
npm --prefix D3 run dev
```

Open the local URL printed in the terminal. Press Ctrl+C to stop the server.

## Rebuild and preview

Build the site in `D3/dist` and serve the new build locally.

```bash
npm --prefix D3 run build
npm --prefix D3 run preview
```

Open the preview URL printed in the terminal. Rebuild after editing the source to refresh the preview.

See the [D3 guide](D3/README.md) for chart details and instructions for regenerating the dataset.
