# Bethlehem Four-Room Pillared House — Interactive 3D Reconstruction (Luke 2)

An interactive 3D architectural reconstruction of a first-century Judean four-room pillared house in Bethlehem based on **Luke 2** and Dr. Michael LeFebvre's article [*Jesus Was Probably Born in a Relative's House, Not an Inn*](https://thebiblicalmind.org/article/jesus-born-relatives-house-not-an-inn/).

## Features
- **"Capital Letter E" Four-Room Ground Floor**: Back storage broadroom, left chore room (with domed clay *tabun* bread oven, grinding quern, wooden ladder, and interactive covered rock-cut water cistern), lower middle room (cooking hearth, stone tripod mortar & pestle, saddle quern, grain basket, and resting mat), and right indoor household animal pen with sheep and goats.
- **Integrated Monolithic Solid-Stone Mangers**: Two low carved limestone feeding troughs integrated pillar-to-pillar at animal-accessible height (`0.60 m` and `0.58 m` rims).
- **Full Upper *Kataluma* & Flat Roof**: Reached by interior wooden ladders through framed hatches, with weaving loom, dining area, sleeping mats, Deuteronomy 22:8 roof parapet, stone roof roller, and rainwater spout.
- **Viewing & Lighting Controls**:
  - **Orbit** and **Walk Inside** (first-person drag-to-look, `WASD`/Arrow keys, on-screen pad, and instant floor switcher).
  - **Cutaway Views** (`Enclosed`, `Front Cutaway`, `Open Upper`, `Ground "E" Plan`, and per-wall toggles).
  - **Daylight / Night · Oil Lamps** atmospheric toggle with flickering Herodian clay lamps and starry Bethlehem sky.
  - **Interactive Cistern Cover** (click directly on the cistern cover in the chore room or use the drawer toggle).
- **Toggleable Luke 2 People** (off by default for clean architectural inspection):
  - Master **People (Luke 2)** checkbox to add/remove everyone at once
  - **Upper Room Guests (26)** — max census capacity crowding the *kataluma*
  - **Holy Family (3)** — Mary, Joseph, and swaddled Baby Jesus in the stone feeding trough
  - **Lower Floor · Family (2)** — attending relative/midwife and bread-oven helper
  - **Visiting Shepherds (5)** — Luke 2:15–18 Bethlehem shepherds with staffs

## GitHub Pages
The root [`index.html`](./index.html) is a completely self-contained single-file build (Three.js + procedural PBR textures + UI bundled inline with zero external CDN dependencies). To host live via **GitHub Pages**, enable Pages from the `main` branch (`/ (root)`).

## Local Development & Rebuild
```bash
npm install
npx rollup -c rollup.config.mjs
node build-singlefile.mjs
cp dist/bethlehem-house-3d.html index.html
node server.mjs
```
Then open `http://localhost:4173`.
