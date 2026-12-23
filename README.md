# Xero experience study

This is an independent practice rebuild using Next.js, React Three Fiber and GLSL. AI assistance was used to implement the scene, layout, interactions and tests. The reference screenshots are excluded from the source archive.

## Local setup

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000/. For a production check run `npm run build` and `npm start` with the dev server stopped. The build downloads Google Fonts. On this Windows machine use `$env:NODE_OPTIONS="--use-system-ca"` in PowerShell before starting Next so Node uses Windows trust roots.

## How the scroll works

The sticky stage stays on screen for 25 small viewport heights. In app/page.tsx the scroll handler schedules one update per animation frame. The stage position divided by its travel distance gives a value from 0 to 1. Multiplying by 25 gives the scene position. Each layer fades at its start and end. Hidden layers become inert so their controls leave the tab order. The portfolio uses distance from the current project to set perspective and opacity.

The scene reads that same position from components/scroll.ts. In components/Scene.tsx an inward-facing cylinder displays a shader grid. A bevelled extrusion forms the X. A transmission material bends the grid through the shape and an additive shader simulates moving highlights. The word texture uses horizontal displacement in short bursts. The sphere scales into view before the portfolio. Smaller screens use fewer transmission samples.

## Scope

The portfolio and service art are procedural stand-ins. The founder area uses a typographic mark. Copy is condensed. The calculator multiplies customer value by leads, close rate and twelve months. This is an estimate. The blog cards are summaries. The header contact link leads to the footer where external links go to Position Xero. This project has no messaging or lead collection backend.

The root route includes noindex and nofollow. Nothing is published by running these local checks.
