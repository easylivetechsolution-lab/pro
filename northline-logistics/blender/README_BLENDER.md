# Northline Logistics — Blender 3D Facility Pipeline

This folder contains the self-contained Blender Python (`bpy`) generator script (`build_northline_facility.py`) that builds the unified, enclosed **Northline Logistics** indoor corporate headquarters (`96m × 266m × 16m`, `1 Blender unit = 1 meter`) matching the live React Three Fiber architecture.

## Why It Must Be Run Locally

Blender (`blender` / `bpy`) is not pre-installed in the browser build container. Run the script on any workstation with Blender 3.6 LTS or Blender 4.x installed to generate the binary `.blend`, `.glb` exports, and PNG renders.

## Exact Run Commands

Run headlessly to build the scene, save `.blend`, export the full & modular `.glb` files, and render all 5 architectural preview PNGs:

```bash
blender --background --python blender/build_northline_facility.py
```

To skip the preview PNG renders and generate only the `.blend` and `.glb` assets quickly:

```bash
blender --background --python blender/build_northline_facility.py -- --skip-renders
```

## Connecting Your Blender Model to the Live Website

Because this assistant runs in a cloud container without access to your local desktop Blender app, connect Blender to the website via GLB export:

1. Run the command above locally (or export your own photorealistic Cycles-baked scene from Blender as **glTF Binary `.glb`** with `+Y Up` enabled).
2. Copy or upload the resulting file to:
   `public/models/transportation-company.glb`
3. Reload the website — `src/three/TransportationScene.tsx` automatically detects `/models/transportation-company.glb` and renders your real Blender model along the GSAP camera path.

## Generated Outputs (`blender/output/`)

- `blender/output/transportation-company.blend` — Master Blender scene organized into all 18 collections (`01_Main_Reception` through `18_Environmental_Details`) with PBR Principled BSDF materials and 300-frame animated `Camera_Main_Flythrough`.
- `blender/output/transportation-company.glb` — Full enclosed indoor headquarters exported with Y-up GLTF coordinates and camera animation.
- `blender/output/modular/`:
  - `reception.glb`
  - `corporate-offices.glb`
  - `fleet-hall.glb`
  - `warehouse.glb`
  - `dispatch-centre.glb`
  - `commercial-offices.glb`
- `blender/output/renders/`:
  - `render_masterplan.png`
  - `render_reception.png`
  - `render_fleet_hall.png`
  - `render_warehouse.png`
  - `render_dispatch_tracking.png`
