# FabKit M1 × Epson T3-401S — preliminary layout

Open **Open Cell Preview.command** in Finder (requires Python 3 and a WebGL-capable browser), or run `python3 -m http.server 8789 --bind 127.0.0.1` from this folder and visit `http://127.0.0.1:8789/`. The preview uses local assets. No robot connection or executable controller program is included.

## Layout datum and equipment

XYZ in `waypoints.csv` is in millimetres: XY origin at the T3 J1 axis; +X is nominal forward; Z=0 is the infeed fixture mounting plane. These numbers **are not taught robot coordinates**. The concept starts with a 110 mm robot riser, an 85.7 mm nominal shaft-end-to-fingertip-centre tool length, and tote rims mounted nominally 65 mm above the fixture plane. The lower deck, fixture supports, tooling adapter and enclosure outline are layout geometry only; the nominal 1210 × 1040 mm enclosure footprint is for discussion, not a safety distance or fabrication dimension.

- Replace the original `MM1` / `MM2` transfer axes, valves, end sensors and rail with the Epson T3-401S. The joint model uses 225 + 175 mm links, 150 mm J3 stroke, and ±132° / ±141° / ±360° for J1 / J2 / J4 as modeled in Praline Cell Pro. Nominal TCP Z envelope here is +35 to +185 mm; recheck it once the tool is designed and measured.
- Retain `WG1`, `BG7` and fixed `BF1`: inspect settled Ø40 × 25 mm housings for bore and incoming dowel orientation. The camera model preserves its original pose relative to the nest; revalidate lighting, optical access and actual robot/fixture clearance.
- Retain `MM4` and `QM5` for two-position indexing, with `ROT_0` and `ROT_90` feedback. Rotate only good parts, before pickup. Verify the turntable stays indexed until the gripped part has cleared the nest.
- Retain `MM3` and the V-jaw concept with a compatible 5/2 valve (`QM3` in the reference), grip confirmation and open feedback. Verify real finger-length force, center of gravity and quill inertia using manufacturer data, and verify the held-part behavior during any stop or air loss. No valve sizing or purchase specification is implied.
- Remove `MM5` / `QM4` and the trapdoor. Route directly to two totes. The illustrated good destination is a bulk tote: **the part is 90° indexed at release; final orientation inside a bulk tote is not controlled.** If the downstream process needs a repeatable final angle, use an indexed tray or locating pocket in place of the good tote.

## Control and acceptance

The station PLC owns nest presence, vision result, table sequencing and the part destination. The robot controller owns motion and gripper sequencing. Baseline handshake: station publishes a job ID with `PickRequest` and an immutable destination; robot acknowledges the ID, confirms grip and `NestClear`, then reports placement or fault for that ID. PLC only releases a GOOD destination after a fresh, unambiguous OK for the current part and positive 90° feedback. Do not count a part as delivered solely from the camera result; define physical confirmation if delivery counts are required. No result or conflicting results stop/hold or go to a separately defined quarantine path. Loss of grip, air faults, and interrupted cycles require a known recovery state; no automatic restart from safety reset.

Preliminary check: the modeled pick TCP (275, 0, 54.5) and drop TCPs (180, ±235, 95) are 275 and 296 mm from J1 respectively. The sampled paths use one elbow branch and remain within the modeled joint limits. **This is not collision validation**: verify link and shaft sweep, the camera and stand, jaw approach at both orientations, magazine/part interference, bin near-edge clearance, dress pack, both J3 limits, and full stop/recovery behavior in Epson RC+ and on the actual equipment. Confirm real robot model/serial before tooling. Design and validate interlocked guarding, stopping and pneumatic isolation for the complete cell; do not copy the M1 safety example. Timing in the browser is illustrative. Measure throughput, false acceptance/rejection, and bin delivery over representative parts before acceptance.

## Model sources

- Epson robot: `cad/t3.glb` from [Praline Cell Pro](https://github.com/sergiudanstan/praline-cell-pro) at commit `892dc3f8b7b617e64431ff9a0dff5b58d314758f`, derived from Epson T3-401S CAD; Epson retains all rights. The link placements follow the repository's CAD loader. This package does not relicense that model.
- Fixtures, gripper, camera and parts: selected and repositioned modules from **FabKit**, [M1 Pick and Place](https://fabkit.dev/use-cases/m1-pick-and-place), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The FabKit reference is a digital machine model, not validated production hardware.
- Viewer: Three.js, MIT license in `vendor/LICENSE`.
