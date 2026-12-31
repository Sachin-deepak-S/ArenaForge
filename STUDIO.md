# ArenaForge Studio
A browser-local, procedural 3D venue editor, with a universal parametric geometry engine written in TypeScript-compatible JavaScript and WebGL 2. Cloud rooms and reservations require the hosted backend.

## Run locally
See the V7 and V8 setup below.

## Features
Ten venue presets, editable geometry and seating parameters, real-time GPU-instanced seats, orbit/top/elevation/seat-eye views, category overrides, editable components, undo/redo, local project saving and JSON import, GLB/CSV/JSON/SVG/PNG/report/ZIP export. GLB uses EXT_mesh_gpu_instancing. All files are generated from the same scene.

This is a conceptual venue design tool, not surveyed architecture or an occupancy/safety certification tool. Project storage is local browser storage. Seating limits depend on device memory.

## V5 and V6
Adjust stand rows and elevations in Structure. Interiors adds individual components or a replaceable four-gate kit. Walk using WASD and Q/E. The camera can pass through walls. The kit places exterior facilities around the current footprint. Review alignment after resizing and position individual parts with the axis handles.

Sightlines samples selected points across platforms or the playing surface. Scores represent clear rays, not visible surface area. The spectator option approximates seated bodies using boxes. The analysis excludes chairs and does not simulate standing crowds. Use Seat inventory to enter a view, pin it, then select a second seat for comparison. Downloads include a separate visibility CSV. Platform motion is preview-only. Image surfaces use a 32 by 32 colour grid.

Run node tests.mjs with Node 24 for regression checks.

## V7 and V8
The hosted project now uses a Vinext worker and D1. The browser modules live in public. Follow README.md for setup and migrations. Local project files can still be saved and exported without cloud access.

Use Paths to draw and drag nodes, set height, reverse directions, add exterior destinations and preview a saved path. Path from seat creates an editable sketch via a row end and the nearest route start when available. Ground cuts hide nearby seats and remove lower mesh triangles. Geometry, clearances, gradients and structural changes need manual review. The walkthrough follows control points and can pass through objects.

Cloud creates a room with a private bearer link. Store the owner link separately. New editor or viewer links replace the previous link for the role. Browser recent rooms includes access keys, so avoid shared devices. Reopen a room via Cloud after reloading. Saving uses revision checks and automatic merging where possible. The previous revision can be restored. Configurations above 750 KB require local export. Local Save is independent of cloud sync.

An owner can publish one independent free reservation inventory per room. Links can be forwarded. No attendee verification, payments or anti-hoarding controls. Use for trusted groups only. Keep your cancellation receipt.

## Studio tools
Open Studio tools or Ctrl+K for seat rows, event states, production equipment, solar and weather studies, spectator density, seat mosaics, single-image branding, geometric coverage and route checks. Apply changes, then reopen the same study for results. CSV includes estimated C in mm, clearance relative to the head allowance, glare and obstruction flags. An empty C indicates no sufficiently aligned front reference. Single-stage and field checks sample 19 points. Complex stages use separate targets for their platforms.

Reference guidance for the eye-based definition https://publications.fifa.com/fr/football-stadiums-guidelines/general-process-guidelines/design/stadium-bowl/
Project profiles are editable examples. No regulatory conformance is implied. Sun is an approximation with a manually supplied UTC offset. The roof projection is a flat study overlay. Area and flow budgets omit site survey data. Cone tests estimate direction and range without sound propagation. Branding reports test centre rays from a level virtual camera. Rain, haze and light shafts are screen effects. Step-free routes are candidates only.

Collaborators share a revision stream with database checks across worker instances. Independent fields use logical timestamps and a replica tie-break. A newer value replaces an older edit on the same field. Routes, scene lists and individual stand entries can be replaced as units. Watchers pause during local interaction and recover by fetching the latest revision. Keep backups and avoid parallel changes to the same layout list.
