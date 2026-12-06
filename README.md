# FabKit M1 × Epson T3-401S

[Open the interactive preview](https://sergiudanstan.github.io/fabkit-m1-epson-t3/).

A concept for adapting FabKit's inspect-and-sort station to an Epson T3-401S SCARA. It retains the fixed camera, pneumatic gripper and 90° turntable, and uses two direct drop destinations. This is a layout and motion preview, not a controller program, collision validation, or safety design.

See the [engineering notes](engineering-notes.md) and [waypoints](waypoints.csv). The Epson CAD comes from the pinned Praline Cell Pro revision in the Pages workflow; Epson retains all rights. The repositioned FabKit geometry is published as a release asset, attributed to FabKit under CC BY 4.0. The workflow verifies both assets against `cad-assets.sha256` before deployment.

`node test.mjs` verifies the modeled motion. For local preview, place the two CAD files in `assets/` using the URLs in the Pages workflow, then run `python3 -m http.server 8789 --bind 127.0.0.1` and open <http://127.0.0.1:8789/>.
