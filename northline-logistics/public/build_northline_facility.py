"""
Northline Logistics — Unified 3D Facility Builder (Blender Python / bpy)
========================================================================
Paste this entire file into Blender's Scripting tab (Text Editor -> New -> Paste -> Run Script)
OR run headlessly from terminal:
  blender --background --python blender/build_northline_facility.py

Matches the exact C01 -> C06 camera & architectural arrangement:
  C01 Highway          (Follow the truck toward the facility)
  C02 Facility entrance (Approach gatehouse, signage & building facade)
  C03 Loading dock     (Move past glazed bays through open portal into warehouse)
  C04 Warehouse interior (High-bay racking, pallets & active forklifts)
  C05 Office interior  (Elevated glass Control Centre & curved tracking wall)
  C06 Exterior aerial  (Rise above north terrace to reveal the entire facility)

Outputs are saved automatically to:
  - When pasted in Blender GUI: ~/Desktop/Northline_Blender_Output/
  - When run via CLI:           blender/output/
"""

import math
import os
import sys
import bpy
from mathutils import Vector

# ---------------------------------------------------------------------------
# Safe Output Directory (Works in both GUI Text Editor & CLI Background Mode)
# ---------------------------------------------------------------------------
if "__file__" in globals() and os.path.exists(os.path.abspath(__file__)):
    BASE_OUT_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "output")
else:
    desktop_dir = os.path.join(os.path.expanduser("~"), "Desktop")
    home_dir = os.path.expanduser("~")
    BASE_OUT_ROOT = os.path.join(
        desktop_dir if os.path.isdir(desktop_dir) else home_dir,
        "Northline_Blender_Output",
    )

OUTPUT_DIR = BASE_OUT_ROOT
MODULAR_DIR = os.path.join(OUTPUT_DIR, "modular")
RENDER_DIR = os.path.join(OUTPUT_DIR, "renders")
SKIP_RENDERS = ("--skip-renders" in sys.argv) or (
    not bpy.app.background and "--render" not in sys.argv
)

COLLECTION_NAMES = [
    "01_Highway_Approach",
    "02_Facility_Entrance",
    "03_Loading_Dock",
    "04_Warehouse_Interior",
    "05_Control_Centre_Offices",
    "06_Semi_Trucks_and_Forklifts",
    "07_Structural_Architecture",
    "08_Glass_and_Curtain_Walls",
    "09_Lighting",
    "10_Cameras",
]


def ensure_dirs():
    for path in (OUTPUT_DIR, MODULAR_DIR, RENDER_DIR):
        os.makedirs(path, exist_ok=True)


def clear_scene():
    """Clear objects/collections cleanly without resetting GUI Text Editor."""
    if bpy.context.mode != "OBJECT":
        try:
            bpy.ops.object.mode_set(mode="OBJECT")
        except Exception:
            pass

    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for datablock in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.lights,
        bpy.data.cameras,
    ):
        for item in list(datablock):
            if item.users == 0:
                datablock.remove(item)

    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def setup_collections():
    root = bpy.context.scene.collection
    cols = {}
    for name in COLLECTION_NAMES:
        col = bpy.data.collections.new(name)
        root.children.link(col)
        cols[name] = col
    return cols


def link_obj(obj, col):
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    col.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# PBR Material Library (Blender 3.6 & 4.x compatible)
# ---------------------------------------------------------------------------
def set_bsdf_input(bsdf, names, value):
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return


def make_pbr_mat(
    name,
    base_color=(0.5, 0.5, 0.5, 1.0),
    metallic=0.0,
    roughness=0.5,
    transmission=0.0,
    ior=1.45,
    alpha=1.0,
    emission_color=None,
    emission_strength=0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        set_bsdf_input(bsdf, ["Base Color"], base_color)
        set_bsdf_input(bsdf, ["Metallic"], metallic)
        set_bsdf_input(bsdf, ["Roughness"], roughness)
        set_bsdf_input(bsdf, ["IOR"], ior)
        set_bsdf_input(bsdf, ["Transmission Weight", "Transmission"], transmission)
        set_bsdf_input(bsdf, ["Alpha"], alpha)
        if emission_color is not None and emission_strength > 0:
            set_bsdf_input(bsdf, ["Emission Color", "Emission"], emission_color)
            set_bsdf_input(bsdf, ["Emission Strength"], emission_strength)
    if alpha < 1.0 or transmission > 0.0:
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    return mat


def build_materials():
    return {
        "steel": make_pbr_mat("Mat_Structural_Steel", (0.09, 0.12, 0.17, 1.0), metallic=0.82, roughness=0.30),
        "aluminum": make_pbr_mat("Mat_Brushed_Aluminum", (0.58, 0.63, 0.69, 1.0), metallic=0.88, roughness=0.22),
        "chrome": make_pbr_mat("Mat_Chrome", (0.88, 0.90, 0.94, 1.0), metallic=0.96, roughness=0.10),
        "arch_wall": make_pbr_mat("Mat_Architectural_Wall", (0.14, 0.18, 0.25, 1.0), metallic=0.28, roughness=0.48),
        "ceiling": make_pbr_mat("Mat_Ceiling_Deck", (0.08, 0.11, 0.15, 1.0), metallic=0.38, roughness=0.56),
        "asphalt": make_pbr_mat("Mat_Highway_Asphalt", (0.05, 0.06, 0.08, 1.0), metallic=0.06, roughness=0.72),
        "ground": make_pbr_mat("Mat_Campus_Ground", (0.03, 0.04, 0.06, 1.0), metallic=0.02, roughness=0.92),
        "terrazzo": make_pbr_mat("Mat_Office_Terrazzo", (0.11, 0.14, 0.19, 1.0), metallic=0.22, roughness=0.18),
        "apron_epoxy": make_pbr_mat("Mat_Apron_Epoxy", (0.14, 0.18, 0.24, 1.0), metallic=0.18, roughness=0.28),
        "warehouse_floor": make_pbr_mat("Mat_Warehouse_Floor", (0.16, 0.19, 0.24, 1.0), metallic=0.22, roughness=0.20),
        "glass": make_pbr_mat(
            "Mat_Architectural_Glass",
            (0.45, 0.78, 0.95, 1.0),
            metallic=0.05,
            roughness=0.06,
            transmission=0.72,
            ior=1.52,
            alpha=0.40,
        ),
        "bay_glass": make_pbr_mat(
            "Mat_Glazed_Bay_Door",
            (0.65, 0.80, 0.92, 1.0),
            metallic=0.2,
            roughness=0.25,
            emission_color=(0.55, 0.78, 0.95, 1.0),
            emission_strength=1.4,
        ),
        "oak": make_pbr_mat("Mat_Corporate_Oak", (0.45, 0.27, 0.12, 1.0), metallic=0.06, roughness=0.45),
        "leather": make_pbr_mat("Mat_Office_Leather", (0.06, 0.08, 0.12, 1.0), metallic=0.04, roughness=0.58),
        "amber_emissive": make_pbr_mat(
            "Mat_Amber_Glow",
            (0.96, 0.62, 0.04, 1.0),
            roughness=0.2,
            emission_color=(0.96, 0.62, 0.04, 1.0),
            emission_strength=4.2,
        ),
        "led_cool": make_pbr_mat(
            "Mat_Skylight_LED",
            (0.94, 0.98, 1.0, 1.0),
            roughness=0.15,
            emission_color=(0.88, 0.96, 1.0, 1.0),
            emission_strength=5.0,
        ),
        "screen_telemetry": make_pbr_mat(
            "Mat_Telemetry_Screen",
            (0.04, 0.16, 0.28, 1.0),
            roughness=0.18,
            emission_color=(0.18, 0.68, 0.95, 1.0),
            emission_strength=3.4,
        ),
        "gantry_green": make_pbr_mat(
            "Mat_Highway_Sign_Green",
            (0.02, 0.28, 0.20, 1.0),
            roughness=0.32,
            emission_color=(0.06, 0.42, 0.28, 1.0),
            emission_strength=0.9,
        ),
        "rack_orange": make_pbr_mat("Mat_Rack_Safety_Orange", (0.88, 0.34, 0.05, 1.0), metallic=0.32, roughness=0.42),
        "cab_amber": make_pbr_mat("Mat_Cab_Flagship_Amber", (0.72, 0.32, 0.04, 1.0), metallic=0.65, roughness=0.26),
        "cab_navy": make_pbr_mat("Mat_Cab_Navy", (0.09, 0.15, 0.26, 1.0), metallic=0.58, roughness=0.28),
        "cab_blue": make_pbr_mat("Mat_Cab_Blue", (0.11, 0.31, 0.78, 1.0), metallic=0.55, roughness=0.28),
        "trailer_white": make_pbr_mat("Mat_Trailer_White", (0.86, 0.89, 0.93, 1.0), metallic=0.25, roughness=0.34),
        "rubber_tire": make_pbr_mat("Mat_Tire_Rubber", (0.04, 0.05, 0.06, 1.0), metallic=0.0, roughness=0.86),
        "pallet_wrap": make_pbr_mat("Mat_ShrinkWrapped_Pallet", (0.76, 0.72, 0.64, 1.0), metallic=0.14, roughness=0.32),
        "forklift_yellow": make_pbr_mat("Mat_Forklift_Yellow", (0.90, 0.68, 0.05, 1.0), metallic=0.28, roughness=0.38),
    }


# ---------------------------------------------------------------------------
# Geometry Primitives (Blender Z-up: X=width, Y=corridor +165..-140, Z=height)
# ---------------------------------------------------------------------------
def add_box(name, col, mat, pos, size, rot_z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(pos[0], pos[1], pos[2]))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (size[0], size[1], size[2])
    obj.rotation_euler = (0.0, 0.0, rot_z)
    if mat:
        obj.data.materials.append(mat)
    return link_obj(obj, col)


def add_cyl(name, col, mat, pos, radius, depth, rot_euler=(0.0, 0.0, 0.0), vertices=20):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=(pos[0], pos[1], pos[2])
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot_euler
    if mat:
        obj.data.materials.append(mat)
    return link_obj(obj, col)


def build_workstation(prefix, col, mats, pos, rot_z=0.0):
    px, py, pz = pos
    cos_a = math.cos(rot_z)
    sin_a = math.sin(rot_z)

    def xform(lx, ly, lz):
        return (px + lx * cos_a - ly * sin_a, py + lx * sin_a + ly * cos_a, pz + lz)

    add_box(f"{prefix}_DeskTop", col, mats["oak"], xform(0, 0, 0.76), (2.6, 1.05, 0.08), rot_z)
    add_box(f"{prefix}_LegL", col, mats["steel"], xform(-1.15, 0, 0.38), (0.08, 0.92, 0.74), rot_z)
    add_box(f"{prefix}_LegR", col, mats["steel"], xform(1.15, 0, 0.38), (0.08, 0.92, 0.74), rot_z)
    add_box(f"{prefix}_Seat", col, mats["leather"], xform(0, 0.82, 0.48), (0.58, 0.54, 0.10), rot_z)
    add_box(f"{prefix}_SeatBack", col, mats["leather"], xform(0, 1.06, 0.88), (0.54, 0.10, 0.72), rot_z)
    add_box(f"{prefix}_MonitorFrame", col, mats["steel"], xform(0, -0.28, 1.15), (1.45, 0.06, 0.62), rot_z)
    add_box(f"{prefix}_MonitorScreen", col, mats["screen_telemetry"], xform(0, -0.24, 1.15), (1.36, 0.02, 0.54), rot_z)


def build_semi_truck(prefix, col, mats, cab_mat, pos, rot_z=0.0, variant="dryvan"):
    px, py, pz = pos
    cos_a = math.cos(rot_z)
    sin_a = math.sin(rot_z)

    def xform(lx, ly, lz):
        return (px + lx * cos_a - ly * sin_a, py + lx * sin_a + ly * cos_a, pz + lz)

    add_box(f"{prefix}_Chassis", col, mats["steel"], xform(0, -1.6, 0.82), (0.96, 15.8, 0.28), rot_z)
    add_box(f"{prefix}_CabBody", col, cab_mat, xform(0, 4.1, 2.05), (2.42, 2.75, 2.35), rot_z)
    add_box(f"{prefix}_AeroHood", col, cab_mat, xform(0, 6.0, 1.55), (2.28, 1.55, 1.25), rot_z)
    add_box(f"{prefix}_ChromeGrille", col, mats["chrome"], xform(0, 6.80, 1.48), (1.55, 0.08, 0.95), rot_z)
    add_box(f"{prefix}_Windshield", col, mats["glass"], xform(0, 5.49, 2.48), (2.15, 0.08, 0.82), rot_z)
    add_box(f"{prefix}_HeadlightL", col, mats["led_cool"], xform(-0.88, 6.79, 1.10), (0.34, 0.06, 0.16), rot_z)
    add_box(f"{prefix}_HeadlightR", col, mats["led_cool"], xform(0.88, 6.79, 1.10), (0.34, 0.06, 0.16), rot_z)
    add_cyl(f"{prefix}_StackL", col, mats["chrome"], xform(-1.12, 2.85, 2.55), 0.08, 2.9, vertices=10)
    add_cyl(f"{prefix}_StackR", col, mats["chrome"], xform(1.12, 2.85, 2.55), 0.08, 2.9, vertices=10)

    if variant == "flatbed":
        add_box(f"{prefix}_FlatDeck", col, mats["steel"], xform(0, -3.6, 1.38), (2.54, 12.6, 0.28), rot_z)
        add_box(f"{prefix}_CargoCrates", col, mats["pallet_wrap"], xform(0, -3.4, 2.05), (2.1, 7.6, 1.05), rot_z)
    elif variant == "lowboy":
        add_box(f"{prefix}_LowboyWell", col, mats["steel"], xform(0, -4.0, 0.62), (2.56, 8.8, 0.24), rot_z)
        add_box(f"{prefix}_HeavyMachinery", col, mats["forklift_yellow"], xform(0, -4.0, 1.65), (2.1, 4.4, 1.8), rot_z)
    else:
        t_mat = mats["aluminum"] if variant == "reefer" else mats["trailer_white"]
        add_box(f"{prefix}_TrailerBox", col, t_mat, xform(0, -3.6, 2.72), (2.56, 12.8, 2.78), rot_z)
        add_box(f"{prefix}_TrailerStripe", col, mats["amber_emissive"], xform(0, -3.6, 2.0), (2.60, 12.0, 0.12), rot_z)
        if variant == "reefer":
            add_box(f"{prefix}_ReeferUnit", col, mats["aluminum"], xform(0, 2.95, 3.1), (1.45, 0.55, 1.55), rot_z)

    for idx, ay in enumerate((5.8, 2.8, 1.6, -7.8, -9.0)):
        for side in (-1.14, 1.14):
            add_cyl(
                f"{prefix}_Wheel_{idx}_{'L' if side < 0 else 'R'}",
                col,
                mats["rubber_tire"],
                xform(side, ay, 0.52),
                0.52,
                0.34,
                rot_euler=(0.0, math.pi / 2.0, rot_z),
                vertices=16,
            )


def build_forklift(prefix, col, mats, pos, rot_z=0.0):
    px, py, pz = pos
    add_box(f"{prefix}_Body", col, mats["forklift_yellow"], (px, py, pz + 0.65), (1.15, 2.0, 0.85), rot_z)
    add_box(f"{prefix}_Counterweight", col, mats["steel"], (px, py - 0.9, pz + 0.72), (1.12, 0.55, 0.92), rot_z)
    add_box(f"{prefix}_Mast", col, mats["steel"], (px, py + 1.0, pz + 1.55), (0.85, 0.14, 2.6), rot_z)
    add_box(f"{prefix}_Beacon", col, mats["amber_emissive"], (px, py - 0.3, pz + 2.05), (0.16, 0.16, 0.14), rot_z)
    add_box(f"{prefix}_PalletLoad", col, mats["pallet_wrap"], (px, py + 1.5, pz + 0.65), (1.05, 1.05, 0.85), rot_z)


# ---------------------------------------------------------------------------
# Main Facility Builder (Exact C01 -> C06 Layout)
# ---------------------------------------------------------------------------
def build_facility():
    ensure_dirs()
    clear_scene()
    cols = setup_collections()
    mats = build_materials()

    c_hwy = cols["01_Highway_Approach"]
    c_ent = cols["02_Facility_Entrance"]
    c_dock = cols["03_Loading_Dock"]
    c_wh = cols["04_Warehouse_Interior"]
    c_ctrl = cols["05_Control_Centre_Offices"]
    c_trucks = cols["06_Semi_Trucks_and_Forklifts"]
    c_arch = cols["07_Structural_Architecture"]
    c_glass = cols["08_Glass_and_Curtain_Walls"]
    c_light = cols["09_Lighting"]
    c_cam = cols["10_Cameras"]

    # Continuous Exterior Ground Plane
    add_box("Campus_Ground_Plane", c_arch, mats["ground"], (0, 15.0, -0.05), (320.0, 380.0, 0.10))

    # =========================================================================
    # C01: HIGHWAY APPROACH (Y = +165 -> +52) — FOLLOW THE TRUCK
    # =========================================================================
    add_box("Highway_Asphalt_Deck", c_hwy, mats["asphalt"], (0, 108.0, 0.01), (18.0, 114.0, 0.04))
    add_box("Highway_Guardrail_W", c_hwy, mats["steel"], (-9.5, 108.0, 0.55), (0.25, 112.0, 0.55))
    add_box("Highway_Guardrail_E", c_hwy, mats["steel"], (9.5, 108.0, 0.55), (0.25, 112.0, 0.55))

    for lz in (140, 116, 92, 68):
        add_cyl(f"Highway_LampPost_W_{lz}", c_hwy, mats["steel"], (-10.2, lz, 4.5), 0.14, 9.0, vertices=8)
        add_box(f"Highway_LampArm_W_{lz}", c_light, mats["amber_emissive"], (-8.8, lz, 8.9), (2.8, 0.45, 0.18))
        add_cyl(f"Highway_LampPost_E_{lz}", c_hwy, mats["steel"], (10.2, lz, 4.5), 0.14, 9.0, vertices=8)
        add_box(f"Highway_LampArm_E_{lz}", c_light, mats["amber_emissive"], (8.8, lz, 8.9), (2.8, 0.45, 0.18))

    # Overhead Interstate Gantry
    add_box("Gantry_Leg_W", c_hwy, mats["steel"], (-10.5, 74.0, 4.6), (0.55, 0.55, 9.2))
    add_box("Gantry_Leg_E", c_hwy, mats["steel"], (10.5, 74.0, 4.6), (0.55, 0.55, 9.2))
    add_box("Gantry_Beam", c_hwy, mats["steel"], (0, 74.0, 8.8), (22.0, 0.5, 0.5))
    add_box("Gantry_Sign_Board", c_hwy, mats["gantry_green"], (0, 74.35, 8.8), (12.5, 0.12, 3.0))

    # Animated Flagship Semi-Truck Driving Down Highway Toward Facility Entrance
    build_semi_truck("Truck_Hero_Highway", c_trucks, mats, mats["cab_amber"], (-3.2, 94.0, 0.0), rot_z=math.pi, variant="dryvan")

    # =========================================================================
    # C02: FACILITY ENTRANCE (Y = +52 -> +14) — APPROACH BUILDING
    # =========================================================================
    add_box("Entrance_Apron_Slab", c_ent, mats["apron_epoxy"], (0, 18.0, 0.015), (112.0, 68.0, 0.04))
    add_box("Gatehouse_Body", c_ent, mats["steel"], (-10.5, 42.0, 1.9), (4.4, 5.2, 3.8))
    add_box("Gatehouse_Glass", c_glass, mats["glass"], (-10.5, 42.0, 2.2), (4.5, 4.6, 1.8))
    add_box("Gatehouse_Canopy", c_ent, mats["amber_emissive"], (-10.5, 42.0, 3.9), (5.0, 5.8, 0.22))
    add_box("Gatehouse_BarrierArm", c_ent, mats["amber_emissive"], (-4.7, 42.0, 1.15), (7.2, 0.14, 0.14))

    add_box("Entrance_Sign_Wall", c_ent, mats["steel"], (11.5, 40.0, 2.8), (10.8, 0.6, 5.6), rot_z=-0.35)
    add_box("Entrance_Sign_Panel", c_ent, mats["amber_emissive"], (11.4, 40.3, 3.0), (9.8, 0.08, 2.2), rot_z=-0.35)

    build_semi_truck("Truck_Apron_W", c_trucks, mats, mats["cab_navy"], (-26.0, 26.0, 0.0), rot_z=math.pi * 0.5, variant="reefer")
    build_semi_truck("Truck_Apron_E", c_trucks, mats, mats["cab_amber"], (26.0, 26.0, 0.0), rot_z=-math.pi * 0.5, variant="flatbed")

    # =========================================================================
    # C03: LOADING DOCK (Y = +18 -> -4) — MOVE INTO WAREHOUSE
    # =========================================================================
    add_box("Facade_Wall_W", c_dock, mats["arch_wall"], (-25.0, 4.0, 7.0), (34.0, 0.8, 14.0))
    add_box("Facade_Wall_E", c_dock, mats["arch_wall"], (25.0, 4.0, 7.0), (34.0, 0.8, 14.0))
    add_box("Portal_Header_Fascia", c_dock, mats["steel"], (0, 4.0, 11.75), (16.8, 1.0, 4.5))
    add_box("Portal_Glow_Trim", c_light, mats["amber_emissive"], (0, 4.6, 9.45), (16.2, 0.25, 0.22))

    for idx, bx in enumerate((-32, -23, -14, 14, 23, 32)):
        add_box(f"LoadingBay_Door_{idx+1}", c_dock, mats["bay_glass"], (bx, 4.55, 2.6), (4.2, 0.22, 4.8))

    build_semi_truck("Truck_Docked_W", c_trucks, mats, mats["cab_navy"], (-23.0, 16.5, 0.0), rot_z=0.0, variant="dryvan")
    build_semi_truck("Truck_Docked_E", c_trucks, mats, mats["cab_blue"], (23.0, 16.5, 0.0), rot_z=0.0, variant="lowboy")

    # =========================================================================
    # MAIN BUILDING SHELL (X: [-42,+42], Y: [+4,-104], Z: [0, 14.2])
    # =========================================================================
    add_box("Shell_Wall_W", c_arch, mats["arch_wall"], (-42.0, -50.0, 7.0), (0.8, 108.0, 14.0))
    add_box("Shell_Wall_E", c_arch, mats["arch_wall"], (42.0, -50.0, 7.0), (0.8, 108.0, 14.0))
    # North Glass Curtain Wall (10m open center terrace for clean C05 -> C06 camera exit)
    add_box("North_Glass_W", c_glass, mats["glass"], (-23.5, -104.0, 7.0), (37.0, 0.24, 14.0))
    add_box("North_Glass_E", c_glass, mats["glass"], (23.5, -104.0, 7.0), (37.0, 0.24, 14.0))
    add_box("North_Header_Bridge", c_arch, mats["steel"], (0, -104.0, 12.2), (10.4, 0.45, 3.6))

    add_box("Shell_Roof_Deck", c_arch, mats["ceiling"], (0, -50.0, 14.2), (85.0, 109.0, 0.5))
    for sz in (-12, -34, -56, -78):
        add_box(f"Roof_Skylight_{sz}", c_light, mats["led_cool"], (0, sz, 14.55), (32.0, 3.4, 0.28))

    for rz in range(0, -99, -14):
        add_box(f"Column_W_{rz}", c_arch, mats["steel"], (-40.8, rz, 7.0), (0.8, 0.8, 14.0))
        add_box(f"Column_E_{rz}", c_arch, mats["steel"], (40.8, rz, 7.0), (0.8, 0.8, 14.0))
        add_box(f"Truss_{rz}", c_arch, mats["steel"], (0, rz, 13.2), (82.0, 0.6, 0.7))
        add_box(f"Interior_LED_{rz}", c_light, mats["led_cool"], (0, rz, 12.75), (18.0, 0.5, 0.14))

    # =========================================================================
    # C04: WAREHOUSE INTERIOR (Y = +4 -> -60) — REVEAL OPERATIONS
    # =========================================================================
    add_box("Warehouse_Floor", c_wh, mats["warehouse_floor"], (0, -30.0, 0.02), (84.0, 68.0, 0.04))

    for r_idx, rx in enumerate((-23.0, -14.0, 14.0, 23.0)):
        for t_idx, tier_z in enumerate((0.8, 3.1, 5.4, 7.7)):
            add_box(f"RackBeam_{r_idx}_{t_idx}", c_wh, mats["rack_orange"], (rx, -34.0, tier_z), (2.3, 48.0, 0.16))
        for u_idx, uz in enumerate(range(-58, -9, 8)):
            add_box(f"RackUpright_{r_idx}_{u_idx}", c_wh, mats["steel"], (rx, uz, 4.4), (2.4, 0.2, 8.8))
        for t_idx, p_z in enumerate((1.55, 3.85, 6.15)):
            for p_step in range(8):
                py = -12.0 - p_step * 6.0
                add_box(f"Pallet_{r_idx}_{t_idx}_{p_step}", c_wh, mats["pallet_wrap"], (rx, py, p_z), (1.7, 1.9, 1.4))

    build_forklift("Forklift_West", c_trucks, mats, (-6.0, -18.0, 0.0), rot_z=math.pi)
    build_forklift("Forklift_East", c_trucks, mats, (6.0, -48.0, 0.0), rot_z=0.0)

    # =========================================================================
    # C05: OFFICE INTERIOR / CONTROL CENTRE (Y = -62 -> -104, Z = 4.2m)
    # =========================================================================
    add_box("Control_Lower_Floor", c_ctrl, mats["terrazzo"], (0, -83.0, 0.025), (84.0, 44.0, 0.04))
    add_box("Mezzanine_Slab", c_ctrl, mats["steel"], (0, -83.0, 4.2), (54.0, 42.0, 0.45))

    # Split Glass Gallery with 9m Central Portal
    add_box("Ctrl_Glass_W", c_glass, mats["glass"], (-15.5, -62.2, 6.8), (22.0, 0.14, 4.8))
    add_box("Ctrl_Glass_E", c_glass, mats["glass"], (15.5, -62.2, 6.8), (22.0, 0.14, 4.8))
    add_box("Ctrl_Portal_Col_L", c_ctrl, mats["steel"], (-4.5, -62.2, 6.8), (0.25, 0.25, 4.9))
    add_box("Ctrl_Portal_Col_R", c_ctrl, mats["steel"], (4.5, -62.2, 6.8), (0.25, 0.25, 4.9))
    add_box("Ctrl_Portal_Header", c_ctrl, mats["steel"], (0, -62.2, 9.0), (9.2, 0.25, 0.5))

    build_workstation("Ctrl_WS_1", c_ctrl, mats, (-9.0, -75.0, 4.42), rot_z=0.42)
    build_workstation("Ctrl_WS_2", c_ctrl, mats, (9.0, -75.0, 4.42), rot_z=-0.42)
    build_workstation("Ctrl_WS_3", c_ctrl, mats, (-10.0, -84.0, 4.42), rot_z=0.28)
    build_workstation("Ctrl_WS_4", c_ctrl, mats, (10.0, -84.0, 4.42), rot_z=-0.28)

    # Curved 3-Panel Operations Tracking Wall
    add_box("TrackingWall_Frame_C", c_ctrl, mats["steel"], (0, -95.0, 7.5), (12.8, 0.25, 5.0))
    add_box("TrackingWall_Screen_C", c_ctrl, mats["screen_telemetry"], (0, -94.84, 7.5), (12.2, 0.04, 4.5))
    add_box("TrackingWall_Frame_W", c_ctrl, mats["steel"], (-9.2, -93.2, 7.5), (5.8, 0.22, 4.4), rot_z=0.38)
    add_box("TrackingWall_Screen_W", c_ctrl, mats["screen_telemetry"], (-9.14, -93.06, 7.5), (5.4, 0.04, 4.0), rot_z=0.38)
    add_box("TrackingWall_Frame_E", c_ctrl, mats["steel"], (9.2, -93.2, 7.5), (5.8, 0.22, 4.4), rot_z=-0.38)
    add_box("TrackingWall_Screen_E", c_ctrl, mats["screen_telemetry"], (9.14, -93.06, 7.5), (5.4, 0.04, 4.0), rot_z=-0.38)

    # =========================================================================
    # C06: EXTERIOR STAGING YARD & ROOFTOP HVAC FOR AERIAL OVERVIEW
    # =========================================================================
    add_box("East_Fleet_Pad", c_arch, mats["apron_epoxy"], (58.0, -38.0, 0.012), (28.0, 128.0, 0.04))
    for idx, pz in enumerate((-12.0, -32.0, -52.0, -72.0)):
        build_semi_truck(
            f"Truck_EastPad_{idx+1}",
            c_trucks,
            mats,
            mats["cab_navy"] if idx % 2 == 0 else mats["cab_amber"],
            (58.0, pz, 0.0),
            rot_z=-math.pi / 2.0,
            variant="dryvan" if idx % 2 == 0 else "reefer",
        )
    for hx in (-18.0, 18.0):
        for hz in (-26.0, -54.0, -82.0):
            add_box(f"Roof_HVAC_{int(hx)}_{int(hz)}", c_arch, mats["steel"], (hx, hz, 15.1), (4.4, 3.2, 1.3))

    # =========================================================================
    # 09_Lighting: Architectural Scene Lights
    # =========================================================================
    light_specs = [
        ("Light_C01_Highway", (-3, 98, 10.5), (1.0, 0.88, 0.65), 3200),
        ("Light_C02_Entrance", (0, 42, 11.0), (1.0, 0.94, 0.84), 3400),
        ("Light_C03_LoadingDock", (0, 14, 11.0), (0.88, 0.96, 1.0), 3200),
        ("Light_C04_Warehouse_S", (0, -20, 12.0), (0.88, 0.96, 1.0), 4200),
        ("Light_C04_Warehouse_N", (0, -46, 12.0), (0.88, 0.96, 1.0), 4200),
        ("Light_C05_ControlCentre", (0, -82, 9.6), (0.80, 0.92, 1.0), 2800),
        ("Light_C06_AerialSun", (40, -60, 55.0), (1.0, 0.96, 0.90), 18000),
    ]
    for lname, lpos, lcol, energy in light_specs:
        ldata = bpy.data.lights.new(name=lname, type="POINT")
        ldata.color = lcol
        ldata.energy = energy
        ldata.shadow_soft_size = 1.8
        lobj = bpy.data.objects.new(name=lname, object_data=ldata)
        lobj.location = lpos
        link_obj(lobj, c_light)

    # =========================================================================
    # 10_Cameras: Animated C01 -> C06 Camera Rig
    # =========================================================================
    cam_waypoints = [
        ((3.8, 116.0, 3.8), (-2.5, 86.0, 2.2)),     # C01 Highway — Follow the truck
        ((4.2, 80.0, 4.4), (-1.5, 54.0, 2.6)),      # C01->C02 Approach
        ((2.8, 46.0, 4.8), (0.0, 10.0, 4.5)),       # C02 Facility entrance
        ((0.0, 16.0, 4.2), (0.0, -12.0, 4.0)),      # C03 Loading dock
        ((0.0, -4.0, 4.0), (0.0, -36.0, 3.8)),      # C03->C04 Move into warehouse
        ((0.0, -36.0, 4.4), (1.5, -68.0, 3.6)),     # C04 Warehouse interior
        ((0.0, -59.0, 6.2), (0.0, -84.0, 6.4)),     # C04->C05 Mezzanine portal
        ((0.0, -76.0, 6.5), (0.0, -95.0, 6.8)),     # C05 Office interior (Control Centre)
        ((0.0, -108.0, 7.8), (0.0, -82.0, 6.0)),    # C05->C06 Exit North terrace
        ((56.0, -138.0, 42.0), (0.0, -16.0, 3.0)),  # C06 Exterior aerial
    ]

    target_empty = bpy.data.objects.new("Camera_Flythrough_Target", None)
    link_obj(target_empty, c_cam)
    cam_data = bpy.data.cameras.new("Camera_Main_Flythrough")
    cam_data.lens = 26.0
    cam_data.clip_end = 500.0
    cam_obj = bpy.data.objects.new("Camera_Main_Flythrough", cam_data)
    link_obj(cam_obj, c_cam)
    track_con = cam_obj.constraints.new(type="TRACK_TO")
    track_con.target = target_empty
    track_con.track_axis = "TRACK_NEGATIVE_Z"
    track_con.up_axis = "UP_Y"

    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 300
    scene.camera = cam_obj

    for idx, (cpos, tpos) in enumerate(cam_waypoints):
        frame = int(1 + (idx / (len(cam_waypoints) - 1)) * 299)
        cam_obj.location = Vector(cpos)
        cam_obj.keyframe_insert(data_path="location", frame=frame)
        target_empty.location = Vector(tpos)
        target_empty.keyframe_insert(data_path="location", frame=frame)

    preview_specs = [
        ("render_c01_highway", (3.8, 116.0, 3.8), (-2.5, 86.0, 2.2)),
        ("render_c02_entrance", (2.8, 46.0, 4.8), (0.0, 10.0, 4.5)),
        ("render_c03_loading_dock", (0.0, 16.0, 4.2), (0.0, -12.0, 4.0)),
        ("render_c04_warehouse", (0.0, -36.0, 4.4), (1.5, -68.0, 3.6)),
        ("render_c05_control_centre", (0.0, -76.0, 6.5), (0.0, -95.0, 6.8)),
        ("render_c06_aerial", (56.0, -138.0, 42.0), (0.0, -16.0, 3.0)),
    ]

    return cols, cam_obj, preview_specs


def run_exports_and_renders(cols, flythrough_cam, preview_specs):
    scene = bpy.context.scene
    scene.camera = flythrough_cam
    scene.frame_set(1)

    blend_path = os.path.join(OUTPUT_DIR, "transportation-company.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[Northline Blender] Saved .blend -> {blend_path}")

    full_glb = os.path.join(OUTPUT_DIR, "transportation-company.glb")
    bpy.ops.export_scene.gltf(
        filepath=full_glb,
        export_format="GLB",
        use_selection=False,
        export_yup=True,
        export_apply=True,
        export_animations=True,
    )
    print(f"[Northline Blender] Exported full .glb -> {full_glb}")

    if SKIP_RENDERS:
        print("[Northline Blender] Preview PNG renders skipped in GUI mode (or --skip-renders).")
        return

    available_engines = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in available_engines else "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"

    c_cam = cols["10_Cameras"]
    for pname, cpos, tpos in preview_specs:
        ptarget = bpy.data.objects.new(f"{pname}_target", None)
        ptarget.location = Vector(tpos)
        link_obj(ptarget, c_cam)

        pcam_data = bpy.data.cameras.new(pname)
        pcam_data.lens = 24.0
        pcam_data.clip_end = 500.0
        pcam = bpy.data.objects.new(pname, pcam_data)
        pcam.location = Vector(cpos)
        link_obj(pcam, c_cam)
        tcon = pcam.constraints.new(type="TRACK_TO")
        tcon.target = ptarget
        tcon.track_axis = "TRACK_NEGATIVE_Z"
        tcon.up_axis = "UP_Y"

        scene.camera = pcam
        scene.render.filepath = os.path.join(RENDER_DIR, f"{pname}.png")
        bpy.ops.render.render(write_still=True)
        print(f"[Northline Blender] Rendered -> {scene.render.filepath}")

    scene.camera = flythrough_cam


if __name__ == "__main__":
    collections, main_cam, previews = build_facility()
    run_exports_and_renders(collections, main_cam, previews)
    print(f"[Northline Blender] Build complete! Output folder: {OUTPUT_DIR}")
