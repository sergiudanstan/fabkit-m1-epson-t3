# FabKit M1 × Epson T3-401S

[![Validation and Pages](https://github.com/sergiudanstan/fabkit-m1-epson-t3/actions/workflows/pages.yml/badge.svg)](https://github.com/sergiudanstan/fabkit-m1-epson-t3/actions/workflows/pages.yml)

**[Open the interactive preview](https://sergiudanstan.github.io/fabkit-m1-epson-t3/)** · [Quick start](#quick-start) · [Verification](#verification) · [Engineering notes](engineering-notes.md) · [Releases](https://github.com/sergiudanstan/fabkit-m1-epson-t3/releases)

An educational layout and motion concept for adapting FabKit's inspect-and-sort station to an Epson T3-401S SCARA. The browser preview illustrates the fixed camera, pneumatic gripper, turntable and two drop destinations with the original display assets. Choose **Good part** or **Reject part**, play or scrub the illustrated cycle, and switch between isometric and plan views.

> **Concept visualization only.** This is not a robot or PLC program, a collision-validation or safety-design tool, a production specification, or a commissioning result. The preview has no equipment connection. Its modeled motion, layout geometry and waypoints are illustrative and must not be used as real controller commands, safe clearances, or fabrication dimensions. The final orientation of a part in a bulk tote is not controlled by the preview.

## Architecture

```mermaid
flowchart LR
    A[Browser controls] --> B[Virtual cycle playback]
    B --> C[Modeled motion]
    C --> D[Three.js viewer]
    E[Existing checksum-verified CAD assets] --> D
    D --> F[Interactive concept display]
```

| File | Purpose |
|---|---|
| `index.html` | Static browser UI |
| `cell.mjs` | Three.js display and playback presentation |
| `motion.mjs` | Illustrative cycle and modeled kinematics |
| `test.mjs` | Offline mathematical consistency checks |
| `engineering-notes.md`, `waypoints.csv` | Preliminary layout documentation, not executable robot instructions |
| `cad-assets.sha256` | Checksums for the two existing display models |
| `vendor/` | Vendored Three.js runtime and utilities |

## Quick start

Use the live demo for the simplest preview. Local use requires Node.js 22 or later for validation, Python 3 for the static server, and a WebGL-capable browser. No JavaScript package installation or build is required.

From the repository folder:

```bash
mkdir -p assets
curl -fL 'https://raw.githubusercontent.com/sergiudanstan/praline-cell-pro/892dc3f8b7b617e64431ff9a0dff5b58d314758f/cad/t3.glb' -o assets/epson-t3-401s.glb
curl -fL 'https://github.com/sergiudanstan/fabkit-m1-epson-t3/releases/download/cad-v1/fabkit-modules.glb' -o assets/fabkit-modules.glb
(cd assets && shasum -a 256 -c ../cad-assets.sha256) # macOS; Linux: sha256sum -c
python3 -m http.server 8789 --bind 127.0.0.1
```

Open <http://127.0.0.1:8789/> after the checksums pass. On macOS, `Open Cell Preview.command` is an alternative launcher once those same assets are installed.

## Verification

```bash
node test.mjs
```

The offline suite checks 2,002 modeled positions across both illustrated routes, forward/inverse agreement, modeled routing and orientation, and unreachable controls. GitHub CI runs these checks and verifies the two pinned model checksums before publishing the static preview. This is mathematical consistency and artifact integrity evidence, not physical robot validation. Tagged source-review releases provide a provenance-attested source archive; CAD remains separate under its existing terms.

## Asset provenance and licensing

- Epson CAD: the [Praline Cell Pro repository](https://github.com/sergiudanstan/praline-cell-pro) at pinned commit `892dc3f8b7b617e64431ff9a0dff5b58d314758f`. Epson retains all rights; this project does not relicense its model.
- Repositioned FabKit geometry: [existing CAD release `cad-v1`](https://github.com/sergiudanstan/fabkit-m1-epson-t3/releases/tag/cad-v1), attributed to [FabKit M1 Pick and Place](https://fabkit.dev/use-cases/m1-pick-and-place) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Three.js: MIT license in [`vendor/LICENSE`](vendor/LICENSE).

The source-review release is not a new license grant or a CAD redistribution. For details see [engineering notes](engineering-notes.md).
