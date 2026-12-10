"""
Campus Explorer — Stylized 3D Asset Generator (Blender 5.2 bpy)
Generates 14 stylized low-poly PBR .glb models for "Campus Explorer".

Conventions:
- Origin at bottom-center (0, 0, 0) with geometry resting on z = 0 in Blender
  (exports to y = 0 in glTF/Three.js via export_yup=True).
- Front faces -Y in Blender (exports to +Z front in glTF/Three.js).
- Real-world meter scale, matte/satin stylized PBR Principled BSDF materials.
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "models")
)
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Scene & Material Helpers
# ---------------------------------------------------------------------------

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb_to_linear(c):
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hex_str, alpha=1.0):
    hex_str = hex_str.lstrip("#")
    r = srgb_to_linear(int(hex_str[0:2], 16) / 255.0)
    g = srgb_to_linear(int(hex_str[2:4], 16) / 255.0)
    b = srgb_to_linear(int(hex_str[4:6], 16) / 255.0)
    return (r, g, b, alpha)


def make_mat(
    name,
    color_hex,
    roughness=0.72,
    metallic=0.0,
    emission_hex=None,
    emission_strength=0.0,
    alpha=1.0,
):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color_hex, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emission_hex and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = hex_rgba(emission_hex, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


# ---------------------------------------------------------------------------
# Geometry Builders (bmesh-based, fast & deterministic)
# ---------------------------------------------------------------------------

def _create_obj_from_bm(name, bm, mat=None, smooth=False, bevel_width=0.0, bevel_segments=1):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel_width > 0.0 and len(bm.edges) > 0:
        try:
            bmesh.ops.bevel(
                bm,
                geom=list(bm.edges),
                offset=bevel_width,
                segments=bevel_segments,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
        except Exception:
            pass
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def add_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel=0.01, smooth=False):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    sx, sy, sz = size
    scale_m = Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.transform(bm, matrix=scale_m, verts=bm.verts)
    obj = _create_obj_from_bm(name, bm, mat=mat, smooth=smooth, bevel_width=bevel)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_cyl(
    name,
    r_bottom,
    r_top,
    depth,
    segments=16,
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    mat=None,
    smooth=True,
    cap_ends=True,
    bevel=0.0,
):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segments,
        radius1=r_bottom,
        radius2=r_top,
        depth=depth,
    )
    obj = _create_obj_from_bm(name, bm, mat=mat, smooth=smooth, bevel_width=bevel)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_ico(
    name,
    radius=1.0,
    subdivisions=2,
    scale=(1, 1, 1),
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    mat=None,
    smooth=True,
    jitter=0.0,
    seed=42,
):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)
    if jitter > 0.0:
        rng = random.Random(seed)
        for v in bm.verts:
            f = 1.0 + rng.uniform(-jitter, jitter)
            v.co *= f
    scale_m = Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    bmesh.ops.transform(bm, matrix=scale_m, verts=bm.verts)
    obj = _create_obj_from_bm(name, bm, mat=mat, smooth=smooth)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_uv_sphere(
    name,
    radius=0.5,
    segments=16,
    ring_count=10,
    scale=(1, 1, 1),
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    mat=None,
    smooth=True,
):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(
        bm, u_segments=segments, v_segments=ring_count, radius=radius
    )
    scale_m = Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    bmesh.ops.transform(bm, matrix=scale_m, verts=bm.verts)
    obj = _create_obj_from_bm(name, bm, mat=mat, smooth=smooth)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_capsule(name, radius, height, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, segments=14):
    """Vertical capsule centered at loc with total height >= 2*radius."""
    bm = bmesh.new()
    cyl_h = max(0.001, height - 2.0 * radius)
    # Build via UV sphere stretched into capsule
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=10, radius=radius)
    half = cyl_h * 0.5
    for v in bm.verts:
        if v.co.z > 0.0001:
            v.co.z += half
        elif v.co.z < -0.0001:
            v.co.z -= half
    obj = _create_obj_from_bm(name, bm, mat=mat, smooth=True)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_tube_between(name, p1, p2, radius, segments=10, mat=None, smooth=True):
    v1 = Vector(p1)
    v2 = Vector(p2)
    diff = v2 - v1
    length = diff.length
    if length < 1e-5:
        return None
    mid = (v1 + v2) * 0.5
    rot_q = Vector((0, 0, 1)).rotation_difference(diff.normalized())
    return add_cyl(
        name,
        r_bottom=radius,
        r_top=radius,
        depth=length,
        segments=segments,
        loc=mid,
        rot=rot_q.to_euler(),
        mat=mat,
        smooth=smooth,
    )


def normalize_and_export(filename, center_xy=True, ground_z=True):
    """Apply transforms, ground bottom at z=0, center X/Y at 0, and export GLB."""
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not objs:
        raise RuntimeError(f"No mesh objects to export for {filename}")

    bpy.context.view_layer.update()

    # Compute world-space bounding box across all mesh objects
    min_x = min_y = min_z = float("inf")
    max_x = max_y = max_z = float("-inf")
    for obj in objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_x = min(min_x, wc.x)
            min_y = min(min_y, wc.y)
            min_z = min(min_z, wc.z)
            max_x = max(max_x, wc.x)
            max_y = max(max_y, wc.y)
            max_z = max(max_z, wc.z)

    dx = -(min_x + max_x) * 0.5 if center_xy else 0.0
    dy = -(min_y + max_y) * 0.5 if center_xy else 0.0
    dz = -min_z if ground_z else 0.0

    for obj in objs:
        obj.location.x += dx
        obj.location.y += dy
        obj.location.z += dz

    bpy.context.view_layer.update()

    # Select all mesh objects for export
    for o in bpy.context.scene.objects:
        o.select_set(o.type == "MESH")
    bpy.context.view_layer.objects.active = objs[0]

    filepath = os.path.join(OUTPUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )

    dims = (max_x - min_x, max_y - min_y, max_z - min_z)
    size_kb = os.path.getsize(filepath) / 1024.0
    print(
        f"[OK] {filename:20s} | W={dims[0]:.2f}m  D={dims[1]:.2f}m  H={dims[2]:.2f}m | {size_kb:6.1f} KB"
    )
    return dims, size_kb


# ---------------------------------------------------------------------------
# 1. tree-oak.glb (~4.5m tall)
# ---------------------------------------------------------------------------

def build_tree_oak():
    clear_scene()
    bark = make_mat("OakBark", "#6E4B32", roughness=0.85)
    leaf_dark = make_mat("OakLeafDark", "#2E7D3E", roughness=0.72)
    leaf_mid = make_mat("OakLeafMid", "#48A14D", roughness=0.68)
    leaf_light = make_mat("OakLeafLight", "#76C45C", roughness=0.65)

    # Flared root base + tapered trunk
    add_cyl("RootFlare", 0.42, 0.25, 0.55, segments=9, loc=(0, 0, 0.275), mat=bark, smooth=False)
    add_cyl("TrunkLower", 0.26, 0.19, 1.35, segments=9, loc=(0, 0, 1.18), rot=(0.04, -0.03, 0), mat=bark, smooth=False)
    add_cyl("TrunkUpper", 0.20, 0.14, 1.05, segments=9, loc=(0.03, -0.02, 2.25), rot=(-0.03, 0.05, 0), mat=bark, smooth=False)

    # 3 Root toes
    for i in range(4):
        ang = i * (math.pi * 0.5) + 0.3
        rx = math.cos(ang) * 0.28
        ry = math.sin(ang) * 0.28
        add_tube_between(f"Root_{i}", (0, 0, 0.35), (rx * 1.4, ry * 1.4, 0.05), 0.10, segments=7, mat=bark, smooth=False)

    # Branches reaching into canopy
    branches = [
        ((0.02, 0.0, 2.1), (0.85, 0.35, 2.85), 0.09),
        ((0.02, 0.0, 2.2), (-0.82, 0.28, 2.95), 0.085),
        ((0.02, 0.0, 2.3), (0.15, -0.82, 2.90), 0.085),
        ((0.02, 0.0, 2.45), (-0.18, 0.72, 3.15), 0.075),
    ]
    for idx, (p1, p2, r) in enumerate(branches):
        add_tube_between(f"Branch_{idx}", p1, p2, r, segments=7, mat=bark, smooth=False)

    # Layered puffy icosphere canopy clusters
    clusters = [
        # (loc, radius, scale, mat, seed)
        ((0.0, 0.0, 3.45), 1.05, (1.12, 1.08, 0.88), leaf_mid, 10),
        ((0.92, 0.32, 3.05), 0.82, (1.05, 0.98, 0.84), leaf_dark, 11),
        ((-0.88, 0.25, 3.15), 0.85, (1.04, 1.00, 0.85), leaf_dark, 12),
        ((0.18, -0.86, 3.08), 0.80, (1.06, 0.95, 0.84), leaf_mid, 13),
        ((-0.24, 0.82, 3.22), 0.78, (1.02, 1.04, 0.84), leaf_dark, 14),
        ((0.58, -0.42, 3.62), 0.72, (1.05, 1.00, 0.86), leaf_light, 15),
        ((-0.52, -0.35, 3.70), 0.68, (1.00, 1.05, 0.85), leaf_light, 16),
        ((0.10, 0.22, 4.02), 0.66, (1.10, 1.06, 0.78), leaf_light, 17),
    ]
    for idx, (loc, rad, scl, mat, seed) in enumerate(clusters):
        add_ico(
            f"Canopy_{idx}",
            radius=rad,
            subdivisions=2,
            scale=scl,
            loc=loc,
            mat=mat,
            smooth=True,
            jitter=0.07,
            seed=seed,
        )

    return normalize_and_export("tree-oak.glb")


# ---------------------------------------------------------------------------
# 2. tree-pine.glb (~5.0m tall)
# ---------------------------------------------------------------------------

def build_tree_pine():
    clear_scene()
    bark = make_mat("PineBark", "#5E3F2A", roughness=0.85)
    pine_dark = make_mat("PineDark", "#1F5D46", roughness=0.74)
    pine_mid = make_mat("PineMid", "#2C7A5B", roughness=0.70)
    pine_light = make_mat("PineLight", "#3E966C", roughness=0.66)

    # Trunk
    add_cyl("Trunk", 0.22, 0.08, 2.2, segments=8, loc=(0, 0, 1.1), mat=bark, smooth=False)

    # 4 tiered stylized cone layers
    tiers = [
        # (z_center, r_bot, r_top, height, mat, rot_z)
        (1.65, 1.28, 0.30, 1.45, pine_dark, 0.0),
        (2.60, 1.05, 0.24, 1.35, pine_mid, 0.35),
        (3.48, 0.80, 0.16, 1.20, pine_mid, 0.70),
        (4.32, 0.54, 0.02, 1.15, pine_light, 1.05),
    ]
    for idx, (zc, rb, rt, h, mat, rz) in enumerate(tiers):
        add_cyl(
            f"PineTier_{idx}",
            r_bottom=rb,
            r_top=rt,
            depth=h,
            segments=9,
            loc=(0, 0, zc),
            rot=(0, 0, rz),
            mat=mat,
            smooth=False,
        )

    return normalize_and_export("tree-pine.glb")


# ---------------------------------------------------------------------------
# 3. bench.glb (~2.0m wide)
# ---------------------------------------------------------------------------

def build_bench():
    clear_scene()
    wood = make_mat("BenchWood", "#B5733D", roughness=0.68)
    wood_dark = make_mat("BenchWoodTrim", "#8E5528", roughness=0.72)
    iron = make_mat("WroughtIron", "#262B30", roughness=0.52, metallic=0.65)
    bolt = make_mat("BenchBolt", "#8A929A", roughness=0.45, metallic=0.8)

    width = 2.0
    leg_xs = (-0.84, 0.84)

    # Dark wrought-iron side frames + legs + armrests
    for idx, lx in enumerate(leg_xs):
        # Front & back legs
        add_box(f"FrontLeg_{idx}", (0.06, 0.06, 0.44), loc=(lx, -0.22, 0.22), mat=iron, bevel=0.008)
        add_box(f"BackLeg_{idx}", (0.06, 0.06, 0.44), loc=(lx, 0.22, 0.22), mat=iron, bevel=0.008)
        # Seat support bar
        add_box(f"SeatBar_{idx}", (0.06, 0.52, 0.05), loc=(lx, 0.0, 0.43), mat=iron, bevel=0.008)
        # Angled back upright
        add_box(f"BackPost_{idx}", (0.055, 0.055, 0.48), loc=(lx, 0.26, 0.65), rot=(0.20, 0, 0), mat=iron, bevel=0.008)
        # Armrest upright & top rail
        add_box(f"ArmPost_{idx}", (0.045, 0.045, 0.20), loc=(lx, -0.20, 0.54), mat=iron, bevel=0.006)
        add_box(f"ArmRail_{idx}", (0.065, 0.48, 0.045), loc=(lx, 0.02, 0.64), mat=iron, bevel=0.01)
        # Lower side stretcher
        add_box(f"Stretcher_{idx}", (0.04, 0.42, 0.035), loc=(lx, 0.0, 0.15), mat=iron, bevel=0.005)

    # Center under-seat brace
    add_box("CenterBrace", (1.68, 0.04, 0.04), loc=(0, 0.0, 0.39), mat=iron, bevel=0.005)

    # 4 Wooden seat slats
    seat_ys = (-0.21, -0.07, 0.07, 0.20)
    for i, sy in enumerate(seat_ys):
        add_box(
            f"SeatSlat_{i}",
            (width, 0.11, 0.036),
            loc=(0, sy, 0.47),
            mat=wood if i % 2 == 0 else wood_dark,
            bevel=0.008,
        )
        for lx in leg_xs:
            add_cyl(f"BoltS_{i}_{lx:.1f}", 0.012, 0.012, 0.012, segments=8, loc=(lx, sy, 0.49), mat=bolt)

    # 3 Wooden backrest slats (angled slightly back)
    back_specs = [
        (0.24, 0.60),
        (0.27, 0.72),
        (0.30, 0.84),
    ]
    for i, (by, bz) in enumerate(back_specs):
        add_box(
            f"BackSlat_{i}",
            (width, 0.034, 0.095),
            loc=(0, by, bz),
            rot=(0.20, 0, 0),
            mat=wood if i != 1 else wood_dark,
            bevel=0.008,
        )

    return normalize_and_export("bench.glb")


# ---------------------------------------------------------------------------
# 4. lamp-post.glb (~3.8m tall)
# ---------------------------------------------------------------------------

def build_lamp_post():
    clear_scene()
    iron = make_mat("LampIron", "#222A33", roughness=0.48, metallic=0.70)
    brass = make_mat("LampBrass", "#C99A49", roughness=0.40, metallic=0.75)
    glass = make_mat(
        "LampGlow",
        "#FFF3CC",
        roughness=0.25,
        emission_hex="#FFD275",
        emission_strength=3.2,
    )

    # Stepped octagonal pedestal base
    add_cyl("BasePlinth", 0.28, 0.26, 0.16, segments=8, loc=(0, 0, 0.08), mat=iron, smooth=False)
    add_cyl("BasePedestal", 0.22, 0.15, 0.55, segments=8, loc=(0, 0, 0.43), mat=iron, smooth=False)
    add_cyl("BaseCollar", 0.17, 0.13, 0.10, segments=10, loc=(0, 0, 0.74), mat=brass, smooth=True)

    # Tapered main pole
    add_cyl("MainPole", 0.085, 0.055, 2.30, segments=10, loc=(0, 0, 1.92), mat=iron, smooth=True)
    add_cyl("MidCollar", 0.085, 0.085, 0.07, segments=10, loc=(0, 0, 2.55), mat=brass, smooth=True)

    # Decorative ladder crossbar near top
    add_box("Crossbar", (0.46, 0.032, 0.032), loc=(0, 0, 2.92), mat=iron, bevel=0.006)
    for sx in (-0.23, 0.23):
        add_uv_sphere(f"CrossFinial_{sx}", 0.032, segments=10, ring_count=8, loc=(sx, 0, 2.92), mat=brass)

    # Lantern lower cradle
    add_cyl("LanternBase", 0.08, 0.16, 0.12, segments=4, loc=(0, 0, 3.12), rot=(0, 0, math.pi / 4), mat=iron, smooth=False)

    # Glowing tapered warm lantern glass core
    add_cyl("LanternGlass", 0.13, 0.19, 0.38, segments=4, loc=(0, 0, 3.37), rot=(0, 0, math.pi / 4), mat=glass, smooth=False)

    # 4 corner iron ribs around lantern
    for i in range(4):
        ang = i * (math.pi * 0.5)
        p1 = (math.cos(ang) * 0.145, math.sin(ang) * 0.145, 3.18)
        p2 = (math.cos(ang) * 0.205, math.sin(ang) * 0.205, 3.56)
        add_tube_between(f"LanternRib_{i}", p1, p2, 0.015, segments=6, mat=iron, smooth=False)

    # Lantern roof cap + brass spire
    add_cyl("LanternRoof", 0.26, 0.04, 0.18, segments=4, loc=(0, 0, 3.65), rot=(0, 0, math.pi / 4), mat=iron, smooth=False)
    add_cyl("LanternSpire", 0.025, 0.005, 0.14, segments=8, loc=(0, 0, 3.78), mat=brass, smooth=True)

    return normalize_and_export("lamp-post.glb")


# ---------------------------------------------------------------------------
# 5. clock-tower.glb (~11.0m tall)
# ---------------------------------------------------------------------------

def build_clock_tower():
    clear_scene()
    brick = make_mat("TowerBrick", "#A94A3B", roughness=0.82)
    brick_dark = make_mat("TowerBrickDark", "#8B392D", roughness=0.86)
    stone = make_mat("TowerStone", "#DDD3BE", roughness=0.78)
    stone_dark = make_mat("TowerStoneDark", "#B8AC96", roughness=0.82)
    roof = make_mat("TowerRoof", "#3F7A6D", roughness=0.52, metallic=0.28)
    roof_rib = make_mat("TowerRoofRib", "#2C594F", roughness=0.45, metallic=0.38)
    door_wood = make_mat("TowerDoor", "#5C3A21", roughness=0.70)
    dial_face = make_mat("ClockFace", "#FFF8E7", roughness=0.40, emission_hex="#FFF2CC", emission_strength=0.42)
    clock_rim = make_mat("ClockRim", "#232830", roughness=0.42, metallic=0.68)
    gold = make_mat("TowerGold", "#E0B24C", roughness=0.30, metallic=0.82)
    bronze = make_mat("BellBronze", "#9C7A3C", roughness=0.38, metallic=0.75)
    win_glow = make_mat("WinGlow", "#FEF3C7", roughness=0.22, emission_hex="#FBBF24", emission_strength=0.55)

    # Tiered stone foundation plinth & front steps
    add_box("PlinthBase", (3.25, 3.25, 0.34), loc=(0, 0, 0.17), mat=stone_dark, bevel=0.03)
    add_box("PlinthTop", (2.92, 2.92, 0.36), loc=(0, 0, 0.52), mat=stone, bevel=0.03)
    add_box("Step1", (1.65, 0.52, 0.20), loc=(0, -1.78, 0.10), mat=stone, bevel=0.02)
    add_box("Step2", (1.45, 0.36, 0.20), loc=(0, -1.62, 0.30), mat=stone, bevel=0.02)
    add_box("Step3", (1.30, 0.28, 0.20), loc=(0, -1.48, 0.50), mat=stone, bevel=0.02)

    # Lower brick base chamber + corner stone buttresses
    add_box("BaseShaft", (2.52, 2.52, 2.25), loc=(0, 0, 1.82), mat=brick, bevel=0.02)
    for sx in (-1.24, 1.24):
        for sy in (-1.24, 1.24):
            add_box(f"Buttress_{sx}_{sy}", (0.36, 0.36, 2.25), loc=(sx, sy, 1.82), mat=stone_dark, bevel=0.02)

    # Entrance arched door on front (-Y)
    add_box("DoorFrame", (1.18, 0.22, 1.88), loc=(0, -1.26, 1.64), mat=stone, bevel=0.02)
    add_box("DoorPanel", (0.88, 0.14, 1.66), loc=(0, -1.29, 1.54), mat=door_wood, bevel=0.015)
    add_box("DoorLintel", (1.34, 0.28, 0.18), loc=(0, -1.27, 2.60), mat=stone, bevel=0.02)

    # Cornice belt 1 + corbel brackets
    add_box("Cornice1", (2.82, 2.82, 0.24), loc=(0, 0, 3.04), mat=stone, bevel=0.025)
    for side in range(4):
        ang = side * (math.pi / 2)
        for off in (-0.85, -0.42, 0.0, 0.42, 0.85):
            cx = math.sin(ang) * 1.32 + math.cos(ang) * off
            cy = -math.cos(ang) * 1.32 + math.sin(ang) * off
            add_box(f"Corbel1_{side}_{off:.2f}", (0.12, 0.16, 0.18), loc=(cx, cy, 2.84), rot=(0, 0, ang), mat=stone_dark, bevel=0.01)

    # Tall main brick shaft + recessed vertical brick panels
    add_box("MainShaft", (2.26, 2.26, 3.70), loc=(0, 0, 5.00), mat=brick, bevel=0.02)
    for ang in (0, math.pi / 2, math.pi, -math.pi / 2):
        px = math.sin(ang) * 1.12
        py = -math.cos(ang) * 1.12
        add_box(f"Panel_{ang:.1f}", (1.32, 0.06, 3.10), loc=(px, py, 5.00), rot=(0, 0, ang), mat=brick_dark, bevel=0.01)

    # Alternating corner limestone quoins on main shaft
    for sx in (-1.12, 1.12):
        for sy in (-1.12, 1.12):
            for idx, zq in enumerate((3.55, 4.15, 4.75, 5.35, 5.95, 6.45)):
                w_q = 0.28 if idx % 2 == 0 else 0.21
                add_box(f"Quoin_{sx}_{sy}_{idx}", (w_q, w_q, 0.30), loc=(sx, sy, zq), mat=stone, bevel=0.015)

    # Warm lit recessed lancet windows on main shaft (4 sides) with stone sills & mullions
    for ang in (0, math.pi / 2, math.pi, -math.pi / 2):
        wx = math.sin(ang) * 1.15
        wy = -math.cos(ang) * 1.15
        add_box(f"ShaftWinFrame_{ang:.1f}", (0.56, 0.14, 1.24), loc=(wx, wy, 5.05), rot=(0, 0, ang), mat=stone, bevel=0.015)
        add_box(f"ShaftWinSill_{ang:.1f}", (0.68, 0.20, 0.10), loc=(wx, wy, 4.40), rot=(0, 0, ang), mat=stone_dark, bevel=0.015)
        add_box(f"ShaftWinGlass_{ang:.1f}", (0.38, 0.16, 1.04), loc=(wx, wy, 5.05), rot=(0, 0, ang), mat=win_glow, bevel=0.01)
        add_box(f"ShaftWinMulV_{ang:.1f}", (0.04, 0.18, 1.04), loc=(wx, wy, 5.05), rot=(0, 0, ang), mat=clock_rim)
        add_box(f"ShaftWinMulH_{ang:.1f}", (0.38, 0.18, 0.04), loc=(wx, wy, 5.15), rot=(0, 0, ang), mat=clock_rim)

    # Cornice belt 2 (below clock chamber)
    add_box("Cornice2", (2.68, 2.68, 0.26), loc=(0, 0, 6.96), mat=stone, bevel=0.025)

    # Clock chamber (carved limestone with corner pilasters)
    add_box("ClockChamber", (2.34, 2.34, 1.92), loc=(0, 0, 8.05), mat=stone, bevel=0.02)
    for sx in (-1.15, 1.15):
        for sy in (-1.15, 1.15):
            add_box(f"ClockPilaster_{sx}_{sy}", (0.24, 0.24, 1.92), loc=(sx, sy, 8.05), mat=stone_dark, bevel=0.015)
    add_box("ClockTopCornice", (2.74, 2.74, 0.24), loc=(0, 0, 9.10), mat=stone_dark, bevel=0.03)

    # 4 Detailed Clock Faces (-Y, +Y, +X, -X) with full 12-hour tick marks
    clock_z = 8.05
    sides = [
        ("Front", (0, -1.20, clock_z), (math.pi / 2, 0, 0)),
        ("Back", (0, 1.20, clock_z), (-math.pi / 2, 0, math.pi)),
        ("Right", (1.20, 0, clock_z), (math.pi / 2, 0, math.pi / 2)),
        ("Left", (-1.20, 0, clock_z), (math.pi / 2, 0, -math.pi / 2)),
    ]
    for label, pos, rot in sides:
        add_cyl(f"ClockRim_{label}", 0.72, 0.72, 0.12, segments=24, loc=pos, rot=rot, mat=clock_rim, smooth=True)
        out = Vector(pos)
        out_dir = Vector((out.x, out.y, 0)).normalized()
        dial_pos = Vector(pos) + out_dir * 0.04
        add_cyl(f"ClockDial_{label}", 0.62, 0.62, 0.06, segments=24, loc=dial_pos, rot=rot, mat=dial_face, smooth=True)
        # Gold inner bezel ring
        add_cyl(f"ClockInnerRing_{label}", 0.65, 0.65, 0.04, segments=24, loc=Vector(pos) + out_dir * 0.055, rot=rot, mat=gold, smooth=True)

        hand_base = Vector(pos) + out_dir * 0.085
        add_cyl(f"ClockHub_{label}", 0.055, 0.055, 0.05, segments=12, loc=hand_base, rot=rot, mat=gold, smooth=True)

        up_v = Vector((0, 0, 1))
        right_v = up_v.cross(out_dir).normalized()
        # Minute hand (~2 o'clock) & Hour hand (~10 o'clock)
        min_tip = hand_base + (right_v * 0.42 + up_v * 0.25)
        add_tube_between(f"MinHand_{label}", hand_base, min_tip, 0.022, segments=6, mat=clock_rim, smooth=False)
        hr_tip = hand_base + (-right_v * 0.28 + up_v * 0.18)
        add_tube_between(f"HrHand_{label}", hand_base, hr_tip, 0.030, segments=6, mat=clock_rim, smooth=False)

        # Full 12-hour tick marks (heavier at 12/3/6/9)
        for h_idx in range(12):
            a = h_idx * (math.pi / 6.0)
            tv = up_v * math.cos(a) + right_v * math.sin(a)
            is_cardinal = (h_idx % 3 == 0)
            r1 = 0.44 if is_cardinal else 0.49
            r2 = 0.56
            rad = 0.020 if is_cardinal else 0.012
            add_tube_between(f"Tick_{label}_{h_idx}", hand_base + tv * r1, hand_base + tv * r2, rad, segments=6, mat=clock_rim, smooth=False)

    # Open Belfry Gallery (4 corner piers + railing + hanging bronze bell inside!)
    belfry_z0 = 9.22
    belfry_h = 1.25
    for sx in (-0.95, 0.95):
        for sy in (-0.95, 0.95):
            add_box(f"BelfryPier_{sx}_{sy}", (0.34, 0.34, belfry_h), loc=(sx, sy, belfry_z0 + belfry_h / 2), mat=stone, bevel=0.015)
    # Low stone balustrade around belfry
    for ang in (0, math.pi / 2, math.pi, -math.pi / 2):
        rx = math.sin(ang) * 0.95
        ry = -math.cos(ang) * 0.95
        add_box(f"BelfryRail_{ang:.1f}", (1.65, 0.14, 0.28), loc=(rx, ry, belfry_z0 + 0.14), rot=(0, 0, ang), mat=stone_dark, bevel=0.01)
    # Hanging bronze bell
    add_box("BellBeam", (1.85, 0.14, 0.14), loc=(0, 0, belfry_z0 + 1.05), mat=door_wood, bevel=0.01)
    add_cyl("BellBody", 0.36, 0.18, 0.52, segments=16, loc=(0, 0, belfry_z0 + 0.68), mat=bronze, smooth=True)
    add_cyl("BellLip", 0.40, 0.36, 0.08, segments=16, loc=(0, 0, belfry_z0 + 0.40), mat=bronze, smooth=True)
    add_uv_sphere("BellClapper", 0.08, segments=10, ring_count=8, loc=(0, 0, belfry_z0 + 0.36), mat=gold)

    # Top cornice above belfry
    add_box("BelfryCornice", (2.68, 2.68, 0.24), loc=(0, 0, belfry_z0 + belfry_h + 0.12), mat=stone, bevel=0.025)

    # Steep verdigris copper pyramidal roof + 4 corner standing-seam ribs + weathervane finial
    roof_base_z = belfry_z0 + belfry_h + 0.24
    add_cyl(
        "PyramidalRoof",
        r_bottom=1.92,
        r_top=0.06,
        depth=2.05,
        segments=4,
        loc=(0, 0, roof_base_z + 1.02),
        rot=(0, 0, math.pi / 4),
        mat=roof,
        smooth=False,
    )
    # 4 corner ribs along pyramid hips
    apex = (0.0, 0.0, roof_base_z + 2.04)
    for sx in (-1.34, 1.34):
        for sy in (-1.34, 1.34):
            add_tube_between(f"RoofRib_{sx}_{sy}", (sx, sy, roof_base_z), apex, 0.042, segments=6, mat=roof_rib, smooth=False)

    # Gold orb + spire + classic arrow weathervane
    add_uv_sphere("SpireOrb", 0.14, segments=12, ring_count=8, loc=(0, 0, roof_base_z + 2.12), mat=gold)
    add_cyl("SpireNeedle", 0.032, 0.008, 0.72, segments=8, loc=(0, 0, roof_base_z + 2.52), mat=gold, smooth=True)
    add_tube_between("WeathervaneBar", (-0.42, 0, roof_base_z + 2.58), (0.42, 0, roof_base_z + 2.58), 0.018, segments=6, mat=gold, smooth=False)
    add_cyl("WeathervaneTip", 0.07, 0.005, 0.16, segments=4, loc=(0.46, 0, roof_base_z + 2.58), rot=(0, math.pi / 2, 0), mat=gold, smooth=False)

    return normalize_and_export("clock-tower.glb")


# ---------------------------------------------------------------------------
# 6. shuttle-bus.glb (~5.5m long, facing -Y)
# ---------------------------------------------------------------------------

def build_shuttle_bus():
    clear_scene()
    body_white = make_mat("BusWhite", "#F4F6F8", roughness=0.52)
    body_blue = make_mat("BusBlue", "#2563EB", roughness=0.52)
    body_accent = make_mat("BusGoldStripe", "#F59E0B", roughness=0.50)
    glass = make_mat("BusGlass", "#1E293B", roughness=0.22, metallic=0.15)
    tire = make_mat("BusTire", "#1F2328", roughness=0.85)
    hubcap = make_mat("BusHubcap", "#CBD5E1", roughness=0.35, metallic=0.75)
    bumper = make_mat("BusBumper", "#334155", roughness=0.60, metallic=0.25)
    headlight = make_mat("BusHeadlight", "#FFFBEB", roughness=0.2, emission_hex="#FFE89E", emission_strength=2.8)
    taillight = make_mat("BusTaillight", "#EF4444", roughness=0.25, emission_hex="#FF3B3B", emission_strength=2.2)
    sign_glow = make_mat("BusRoofSign", "#FEF08A", roughness=0.3, emission_hex="#FACC15", emission_strength=2.0)

    # Lower blue chassis body (~5.4m long along Y, 2.15m wide along X)
    add_box("LowerBody", (2.14, 5.36, 0.88), loc=(0, 0, 0.86), mat=body_blue, bevel=0.08, smooth=True)
    # Gold accent belt stripe
    add_box("AccentStripe", (2.17, 5.38, 0.12), loc=(0, 0, 1.28), mat=body_accent, bevel=0.02)
    # Upper crisp white cabin
    add_box("UpperCabin", (2.10, 5.26, 1.06), loc=(0, 0.04, 1.84), mat=body_white, bevel=0.10, smooth=True)
    # Roof cap
    add_box("RoofCap", (1.96, 4.95, 0.14), loc=(0, 0.05, 2.38), mat=body_white, bevel=0.05, smooth=True)

    # Front windshield (-Y) & Rear window (+Y)
    add_box("Windshield", (1.84, 0.08, 0.72), loc=(0, -2.58, 1.84), rot=(0.08, 0, 0), mat=glass, bevel=0.02)
    add_box("RearWindow", (1.72, 0.08, 0.62), loc=(0, 2.66, 1.86), mat=glass, bevel=0.02)

    # Side passenger windows (4 per side)
    for sx in (-1.05, 1.05):
        for wy in (-1.65, -0.55, 0.55, 1.65):
            add_box(f"SideWin_{sx:.1f}_{wy:.1f}", (0.06, 0.86, 0.64), loc=(sx, wy, 1.86), mat=glass, bevel=0.015)

    # Passenger door outline on right side (+X front)
    add_box("DoorFrame", (0.07, 0.76, 1.48), loc=(1.06, -1.78, 1.22), mat=bumper, bevel=0.015)
    add_box("DoorGlass", (0.09, 0.56, 0.78), loc=(1.06, -1.78, 1.54), mat=glass, bevel=0.01)

    # Front & rear bumpers
    add_box("FrontBumper", (2.22, 0.20, 0.24), loc=(0, -2.68, 0.52), mat=bumper, bevel=0.04)
    add_box("RearBumper", (2.22, 0.20, 0.24), loc=(0, 2.68, 0.52), mat=bumper, bevel=0.04)
    # Front grille
    add_box("FrontGrille", (1.05, 0.08, 0.34), loc=(0, -2.69, 0.88), mat=bumper, bevel=0.02)

    # Headlights & Taillights
    for sx in (-0.76, 0.76):
        add_cyl(f"Headlight_{sx:.1f}", 0.13, 0.13, 0.08, segments=14, loc=(sx, -2.68, 0.88), rot=(math.pi / 2, 0, 0), mat=headlight)
        add_box(f"Taillight_{sx:.1f}", (0.28, 0.08, 0.16), loc=(sx, 2.69, 0.90), mat=taillight, bevel=0.015)

    # Side mirrors
    for sx in (-1.18, 1.18):
        add_box(f"Mirror_{sx:.1f}", (0.10, 0.14, 0.28), loc=(sx, -2.35, 1.65), mat=bumper, bevel=0.015)
        add_box(f"MirrorArm_{sx:.1f}", (0.16, 0.04, 0.04), loc=(sx * 0.94, -2.35, 1.72), mat=bumper, bevel=0.005)

    # Roof shuttle destination sign + AC pod
    add_box("RoofSignHousing", (1.16, 0.30, 0.24), loc=(0, -2.15, 2.52), mat=body_blue, bevel=0.03)
    add_box("RoofSignFace", (0.98, 0.06, 0.14), loc=(0, -2.30, 2.52), mat=sign_glow, bevel=0.01)
    add_box("RoofACUnit", (1.20, 1.35, 0.18), loc=(0, 0.45, 2.50), mat=body_white, bevel=0.04)

    # 4 Wheels (radius 0.42m, center z=0.42 so bottom rests at z=0)
    wheel_positions = [
        (-1.02, -1.62, 0.42),
        (1.02, -1.62, 0.42),
        (-1.02, 1.62, 0.42),
        (1.02, 1.62, 0.42),
    ]
    for idx, (wx, wy, wz) in enumerate(wheel_positions):
        add_cyl(f"Tire_{idx}", 0.42, 0.42, 0.26, segments=18, loc=(wx, wy, wz), rot=(0, math.pi / 2, 0), mat=tire, smooth=True)
        hub_x = wx + (0.04 if wx > 0 else -0.04)
        add_cyl(f"Hub_{idx}", 0.24, 0.24, 0.24, segments=14, loc=(hub_x, wy, wz), rot=(0, math.pi / 2, 0), mat=hubcap, smooth=True)

    return normalize_and_export("shuttle-bus.glb")


# ---------------------------------------------------------------------------
# 7. podium.glb (~1.2m tall)
# ---------------------------------------------------------------------------

def build_podium():
    clear_scene()
    wood = make_mat("PodiumWood", "#7A4928", roughness=0.62)
    wood_dark = make_mat("PodiumWoodDark", "#543018", roughness=0.68)
    gold = make_mat("PodiumGold", "#D4A43C", roughness=0.38, metallic=0.78)
    mic_dark = make_mat("MicBlack", "#1E2228", roughness=0.50, metallic=0.40)
    book_cover = make_mat("BookLeather", "#24476E", roughness=0.70)
    book_page = make_mat("BookPages", "#F7F1E1", roughness=0.80)
    ribbon = make_mat("BookmarkRed", "#C83737", roughness=0.65)

    # Stepped wooden base
    add_box("Base1", (0.72, 0.56, 0.08), loc=(0, 0, 0.04), mat=wood_dark, bevel=0.012)
    add_box("Base2", (0.62, 0.48, 0.06), loc=(0, 0, 0.11), mat=wood, bevel=0.01)

    # Tapered pedestal column + recessed front panel
    add_box("Pedestal", (0.52, 0.38, 0.86), loc=(0, 0, 0.56), mat=wood, bevel=0.015)
    add_box("FrontPanel", (0.38, 0.04, 0.72), loc=(0, -0.19, 0.56), mat=wood_dark, bevel=0.01)
    # University crest badge on front
    add_cyl("CrestBadge", 0.095, 0.095, 0.03, segments=16, loc=(0, -0.215, 0.74), rot=(math.pi / 2, 0, 0), mat=gold)

    # Slanted top desk (angled toward presenter at +Y, high lip at -Y)
    slant_rot = (-0.22, 0, 0)
    add_box("SlantedTop", (0.76, 0.56, 0.05), loc=(0, 0, 1.04), rot=slant_rot, mat=wood, bevel=0.012)
    # Book-stop lip on presenter side (+Y)
    add_box("BookLip", (0.74, 0.03, 0.045), loc=(0, 0.25, 1.01), rot=slant_rot, mat=wood_dark, bevel=0.006)

    # Gooseneck microphone
    add_cyl("MicBase", 0.025, 0.03, 0.03, segments=10, loc=(-0.24, -0.16, 1.10), mat=mic_dark)
    add_tube_between("MicNeck1", (-0.24, -0.16, 1.11), (-0.22, -0.10, 1.24), 0.009, segments=8, mat=mic_dark)
    add_tube_between("MicNeck2", (-0.22, -0.10, 1.24), (-0.12, 0.02, 1.27), 0.008, segments=8, mat=mic_dark)
    add_uv_sphere("MicHead", 0.026, segments=10, ring_count=8, scale=(1.0, 1.3, 1.0), loc=(-0.10, 0.05, 1.27), mat=mic_dark)

    # Open book resting on slanted top
    add_box("BookCoverL", (0.21, 0.28, 0.014), loc=(-0.105, 0.01, 1.075), rot=(-0.22, 0.10, 0), mat=book_cover, bevel=0.003)
    add_box("BookCoverR", (0.21, 0.28, 0.014), loc=(0.105, 0.01, 1.075), rot=(-0.22, -0.10, 0), mat=book_cover, bevel=0.003)
    add_box("BookPagesL", (0.19, 0.26, 0.024), loc=(-0.10, 0.01, 1.094), rot=(-0.22, 0.10, 0), mat=book_page, bevel=0.004)
    add_box("BookPagesR", (0.19, 0.26, 0.024), loc=(0.10, 0.01, 1.094), rot=(-0.22, -0.10, 0), mat=book_page, bevel=0.004)
    add_box("Bookmark", (0.016, 0.29, 0.006), loc=(0.01, 0.02, 1.105), rot=(-0.22, 0, 0), mat=ribbon, bevel=0.001)

    return normalize_and_export("podium.glb")


# ---------------------------------------------------------------------------
# 8. microscope.glb (~0.7m tall)
# ---------------------------------------------------------------------------

def build_microscope():
    clear_scene()
    body_white = make_mat("ScopeWhite", "#F1F5F9", roughness=0.45)
    navy = make_mat("ScopeNavy", "#1E3A5F", roughness=0.52)
    chrome = make_mat("ScopeChrome", "#CBD5E1", roughness=0.30, metallic=0.85)
    dark = make_mat("ScopeDark", "#1E293B", roughness=0.55)
    slide_glow = make_mat("SlideGlow", "#67E8F9", roughness=0.25, emission_hex="#22D3EE", emission_strength=2.6)
    lamp_glow = make_mat("ScopeLamp", "#FEF08A", roughness=0.25, emission_hex="#FDE047", emission_strength=2.2)

    # Heavy navy base
    add_box("Base", (0.28, 0.36, 0.065), loc=(0, 0, 0.0325), mat=navy, bevel=0.016, smooth=True)
    # Bottom illuminator housing
    add_cyl("Illuminator", 0.055, 0.045, 0.045, segments=14, loc=(0, -0.05, 0.08), mat=dark)
    add_cyl("IlluminatorLens", 0.035, 0.035, 0.015, segments=14, loc=(0, -0.05, 0.105), mat=lamp_glow)

    # Curved white C-arm (built from 3 clean joined segments)
    add_box("ArmLower", (0.085, 0.10, 0.24), loc=(0, 0.12, 0.18), rot=(-0.18, 0, 0), mat=body_white, bevel=0.02, smooth=True)
    add_box("ArmMid", (0.082, 0.10, 0.24), loc=(0, 0.13, 0.38), rot=(0.22, 0, 0), mat=body_white, bevel=0.02, smooth=True)
    add_box("ArmUpper", (0.085, 0.16, 0.09), loc=(0, 0.04, 0.49), mat=body_white, bevel=0.02, smooth=True)

    # Focus knobs on both sides of lower arm
    for sx in (-0.062, 0.062):
        add_cyl(f"CoarseKnob_{sx:.1f}", 0.042, 0.042, 0.035, segments=14, loc=(sx, 0.11, 0.19), rot=(0, math.pi / 2, 0), mat=navy)
        add_cyl(f"FineKnob_{sx:.1f}", 0.024, 0.024, 0.052, segments=12, loc=(sx, 0.11, 0.19), rot=(0, math.pi / 2, 0), mat=chrome)

    # Square specimen stage + clips + glowing slide
    add_box("Stage", (0.20, 0.20, 0.024), loc=(0, -0.04, 0.25), mat=navy, bevel=0.006)
    add_box("GlowingSlide", (0.12, 0.055, 0.010), loc=(0, -0.045, 0.268), mat=slide_glow, bevel=0.002)
    for sx in (-0.065, 0.065):
        add_box(f"StageClip_{sx:.1f}", (0.016, 0.075, 0.008), loc=(sx, -0.025, 0.270), mat=chrome, bevel=0.002)

    # Revolving nosepiece + 3 objective lenses
    add_cyl("Nosepiece", 0.068, 0.055, 0.036, segments=16, loc=(0, -0.045, 0.43), mat=navy)
    add_cyl("ObjMain", 0.018, 0.014, 0.085, segments=12, loc=(0, -0.055, 0.37), mat=chrome)
    add_cyl("ObjSide1", 0.016, 0.013, 0.070, segments=12, loc=(-0.04, -0.02, 0.385), rot=(0.25, -0.35, 0), mat=chrome)
    add_cyl("ObjSide2", 0.016, 0.013, 0.065, segments=12, loc=(0.04, -0.02, 0.388), rot=(0.25, 0.35, 0), mat=chrome)

    # Head prism & inclined eyepiece tube (~0.70m total height)
    add_cyl("HeadHub", 0.052, 0.048, 0.10, segments=14, loc=(0, -0.02, 0.54), mat=body_white)
    add_cyl("EyepieceTube", 0.028, 0.026, 0.16, segments=14, loc=(0, -0.075, 0.62), rot=(-0.55, 0, 0), mat=navy)
    add_cyl("EyepieceCup", 0.032, 0.036, 0.045, segments=14, loc=(0, -0.12, 0.68), rot=(-0.55, 0, 0), mat=dark)

    return normalize_and_export("microscope.glb")


# ---------------------------------------------------------------------------
# 9. lab-table.glb (~2.2m wide)
# ---------------------------------------------------------------------------

def build_lab_table():
    clear_scene()
    slate = make_mat("LabSlateTop", "#232B35", roughness=0.58)
    wood = make_mat("LabOak", "#B88450", roughness=0.70)
    steel = make_mat("LabSteel", "#64748B", roughness=0.42, metallic=0.70)
    glass = make_mat("LabGlass", "#E2F1F8", roughness=0.18, alpha=0.55)
    liq_green = make_mat("FlaskGreen", "#22C55E", roughness=0.25, emission_hex="#4ADE80", emission_strength=2.2)
    liq_pink = make_mat("FlaskPink", "#EC4899", roughness=0.25, emission_hex="#F472B6", emission_strength=2.2)
    liq_cyan = make_mat("FlaskCyan", "#06B6D4", roughness=0.25, emission_hex="#22D3EE", emission_strength=2.2)
    liq_amber = make_mat("FlaskAmber", "#F59E0B", roughness=0.25, emission_hex="#FBBF24", emission_strength=2.0)
    brass = make_mat("BurnerBrass", "#C99A49", roughness=0.38, metallic=0.80)

    # Tabletop (~2.2m wide x 0.92m deep, top at z=0.90)
    add_box("TableTop", (2.20, 0.92, 0.065), loc=(0, 0, 0.87), mat=slate, bevel=0.012)
    # Apron & drawers under top
    add_box("Apron", (2.04, 0.78, 0.14), loc=(0, 0, 0.77), mat=wood, bevel=0.01)
    for dx in (-0.55, 0.55):
        add_box(f"Drawer_{dx:.1f}", (0.72, 0.03, 0.10), loc=(dx, -0.40, 0.77), mat=wood, bevel=0.008)
        add_box(f"DrawerPull_{dx:.1f}", (0.14, 0.03, 0.022), loc=(dx, -0.425, 0.77), mat=steel, bevel=0.004)

    # 4 Sturdy legs + lower shelf
    for lx in (-0.98, 0.98):
        for ly in (-0.36, 0.36):
            add_box(f"Leg_{lx:.1f}_{ly:.1f}", (0.08, 0.08, 0.84), loc=(lx, ly, 0.42), mat=wood, bevel=0.008)
    add_box("LowerShelf", (1.92, 0.70, 0.04), loc=(0, 0, 0.22), mat=wood, bevel=0.008)

    # 3 Stylized Erlenmeyer flasks on left-center of tabletop (z_base = 0.902)
    flasks = [
        (-0.68, -0.05, 0.10, 0.24, liq_green),
        (-0.38, 0.12, 0.085, 0.21, liq_pink),
        (-0.14, -0.10, 0.095, 0.23, liq_cyan),
    ]
    for idx, (fx, fy, rad, h, liq_mat) in enumerate(flasks):
        # Glowing liquid cone inside
        add_cyl(f"FlaskLiq_{idx}", rad * 0.88, rad * 0.48, h * 0.48, segments=14, loc=(fx, fy, 0.905 + h * 0.24), mat=liq_mat)
        # Outer glass cone + neck
        add_cyl(f"FlaskBody_{idx}", rad, rad * 0.30, h * 0.68, segments=14, loc=(fx, fy, 0.905 + h * 0.34), mat=glass)
        add_cyl(f"FlaskNeck_{idx}", rad * 0.30, rad * 0.33, h * 0.34, segments=12, loc=(fx, fy, 0.905 + h * 0.82), mat=glass)

    # Wooden test-tube rack on right side
    rx, ry = 0.56, 0.06
    add_box("RackBase", (0.42, 0.12, 0.025), loc=(rx, ry, 0.915), mat=wood, bevel=0.004)
    add_box("RackTop", (0.42, 0.12, 0.022), loc=(rx, ry, 1.05), mat=wood, bevel=0.004)
    for sx in (-0.19, 0.19):
        add_box(f"RackPost_{sx:.2f}", (0.028, 0.10, 0.14), loc=(rx + sx, ry, 0.98), mat=wood, bevel=0.004)

    tube_mats = [liq_cyan, liq_green, liq_amber, liq_pink, liq_cyan]
    for i, tm in enumerate(tube_mats):
        tx = rx - 0.14 + i * 0.07
        add_cyl(f"TubeLiq_{i}", 0.015, 0.015, 0.11, segments=10, loc=(tx, ry, 0.98), mat=tm)
        add_cyl(f"TubeGlass_{i}", 0.018, 0.018, 0.19, segments=10, loc=(tx, ry, 1.03), mat=glass)

    # Small Bunsen burner on front-right
    add_cyl("BurnerBase", 0.065, 0.050, 0.024, segments=12, loc=(0.22, -0.18, 0.915), mat=steel)
    add_cyl("BurnerTube", 0.016, 0.016, 0.15, segments=10, loc=(0.22, -0.18, 0.995), mat=brass)

    return normalize_and_export("lab-table.glb")


# ---------------------------------------------------------------------------
# 10. bridge-model.glb (~2.0m wide display table + red steel truss bridge)
# ---------------------------------------------------------------------------

def build_bridge_model():
    clear_scene()
    table_wood = make_mat("DisplayOak", "#C99A6B", roughness=0.68)
    leg_steel = make_mat("DisplaySteel", "#334155", roughness=0.50, metallic=0.65)
    water = make_mat("RiverWater", "#38BDF8", roughness=0.28)
    grass = make_mat("RiverBank", "#59A95A", roughness=0.78)
    concrete = make_mat("BridgeConcrete", "#CBD5E1", roughness=0.80)
    road = make_mat("BridgeRoad", "#475569", roughness=0.78)
    truss_red = make_mat("BridgeSteelRed", "#D63A32", roughness=0.48, metallic=0.35)

    # Display table (~2.0m wide x 0.85m deep, top at z=0.80)
    add_box("TableTop", (2.00, 0.85, 0.06), loc=(0, 0, 0.77), mat=table_wood, bevel=0.012)
    for lx in (-0.90, 0.90):
        for ly in (-0.34, 0.34):
            add_box(f"Leg_{lx:.1f}_{ly:.1f}", (0.065, 0.065, 0.74), loc=(lx, ly, 0.37), mat=leg_steel, bevel=0.008)
    add_box("CrossRail", (1.80, 0.05, 0.05), loc=(0, 0, 0.22), mat=leg_steel, bevel=0.006)

    # Diorama river & green embankments on tabletop (z_base = 0.80)
    add_box("River", (1.16, 0.76, 0.018), loc=(0, 0, 0.809), mat=water, bevel=0.003)
    for sx in (-0.76, 0.76):
        add_box(f"Bank_{sx:.1f}", (0.38, 0.76, 0.08), loc=(sx, 0, 0.84), mat=grass, bevel=0.012)
        add_box(f"Abutment_{sx:.1f}", (0.14, 0.42, 0.14), loc=(sx * 0.76, 0, 0.87), mat=concrete, bevel=0.01)

    # Bridge road deck spanning across river
    deck_z = 0.95
    add_box("BridgeDeck", (1.76, 0.36, 0.036), loc=(0, 0, deck_z), mat=road, bevel=0.006)

    # Red steel Warren truss structure on both sides (y = +/- 0.18)
    bay_xs = [-0.66, -0.33, 0.0, 0.33, 0.66]
    top_z = deck_z + 0.30
    beam_r = 0.015

    for side_idx, sy in enumerate((-0.18, 0.18)):
        # Bottom & top horizontal chords
        add_tube_between(f"BotChord_{side_idx}", (-0.66, sy, deck_z), (0.66, sy, deck_z), beam_r, segments=8, mat=truss_red, smooth=False)
        add_tube_between(f"TopChord_{side_idx}", (-0.495, sy, top_z), (0.495, sy, top_z), beam_r, segments=8, mat=truss_red, smooth=False)

        # Diagonal Warren truss struts + verticals
        top_xs = [-0.495, -0.165, 0.165, 0.495]
        for i in range(4):
            # Up-right diagonal
            add_tube_between(
                f"DiagUp_{side_idx}_{i}",
                (bay_xs[i], sy, deck_z),
                (top_xs[i], sy, top_z),
                beam_r * 0.88,
                segments=8,
                mat=truss_red,
                smooth=False,
            )
            # Down-right diagonal
            add_tube_between(
                f"DiagDn_{side_idx}_{i}",
                (top_xs[i], sy, top_z),
                (bay_xs[i + 1], sy, deck_z),
                beam_r * 0.88,
                segments=8,
                mat=truss_red,
                smooth=False,
            )
        # Vertical posts at interior nodes
        for i, bx in enumerate(bay_xs[1:-1]):
            add_tube_between(
                f"Vert_{side_idx}_{i}",
                (bx, sy, deck_z),
                (bx, sy, top_z),
                beam_r * 0.72,
                segments=8,
                mat=truss_red,
                smooth=False,
            )

    # Overhead cross-bracing between the two top chords
    for i, tx in enumerate((-0.495, -0.165, 0.165, 0.495)):
        add_tube_between(f"CrossBeam_{i}", (tx, -0.18, top_z), (tx, 0.18, top_z), beam_r * 0.85, segments=8, mat=truss_red, smooth=False)
        if i < 3:
            nxt = (-0.495, -0.165, 0.165, 0.495)[i + 1]
            add_tube_between(f"TopX1_{i}", (tx, -0.18, top_z), (nxt, 0.18, top_z), beam_r * 0.6, segments=6, mat=truss_red, smooth=False)

    return normalize_and_export("bridge-model.glb")


# ---------------------------------------------------------------------------
# 11. medical-cart.glb (~1.3m tall)
# ---------------------------------------------------------------------------

def build_medical_cart():
    clear_scene()
    white = make_mat("MedWhite", "#F4F7FA", roughness=0.48)
    teal = make_mat("MedTeal", "#14B8A6", roughness=0.52)
    blue = make_mat("MedBlue", "#38BDF8", roughness=0.52)
    red = make_mat("MedRed", "#EF4444", roughness=0.52)
    dark = make_mat("MedDark", "#1E293B", roughness=0.55)
    chrome = make_mat("MedChrome", "#CBD5E1", roughness=0.30, metallic=0.80)
    screen = make_mat("VitalsScreen", "#0F172A", roughness=0.25)
    ecg_glow = make_mat("ECGGlow", "#4ADE80", roughness=0.20, emission_hex="#22C55E", emission_strength=3.0)
    clip_wood = make_mat("ClipboardBrown", "#A1623B", roughness=0.72)
    paper = make_mat("ClipboardPaper", "#FFFFFF", roughness=0.82)

    # 4 Caster wheels (bottom at z=0)
    for wx in (-0.34, 0.34):
        for wy in (-0.20, 0.20):
            add_cyl(f"Caster_{wx:.2f}_{wy:.2f}", 0.045, 0.045, 0.032, segments=12, loc=(wx, wy, 0.045), rot=(0, math.pi / 2, 0), mat=dark)
            add_cyl(f"CasterStem_{wx:.2f}_{wy:.2f}", 0.016, 0.016, 0.04, segments=8, loc=(wx, wy, 0.085), mat=chrome)

    # Main rolling cabinet body
    add_box("CabinetBody", (0.80, 0.50, 0.74), loc=(0, 0, 0.47), mat=white, bevel=0.025)
    add_box("TopTray", (0.84, 0.54, 0.045), loc=(0, 0, 0.86), mat=white, bevel=0.015)

    # 3 Color-coded drawers on front (-Y)
    drawer_specs = [
        (0.26, 0.18, red),
        (0.47, 0.18, blue),
        (0.68, 0.18, teal),
    ]
    for idx, (dz, dh, hmat) in enumerate(drawer_specs):
        add_box(f"Drawer_{idx}", (0.70, 0.03, dh), loc=(0, -0.255, dz), mat=white, bevel=0.008)
        add_box(f"Handle_{idx}", (0.34, 0.03, 0.032), loc=(0, -0.28, dz + 0.02), mat=hmat, bevel=0.008)

    # Medical red cross badge on right side (+X)
    add_box("CrossH", (0.02, 0.16, 0.05), loc=(0.405, 0, 0.52), mat=red, bevel=0.004)
    add_box("CrossV", (0.02, 0.05, 0.16), loc=(0.405, 0, 0.52), mat=red, bevel=0.004)

    # Push handle on left side (-X)
    add_tube_between("PushBar", (-0.48, -0.18, 0.84), (-0.48, 0.18, 0.84), 0.016, segments=8, mat=chrome)
    for py in (-0.18, 0.18):
        add_tube_between(f"PushArm_{py:.2f}", (-0.40, py, 0.84), (-0.48, py, 0.84), 0.014, segments=8, mat=chrome)

    # Mounted Vitals Monitor on rear-right pole (~1.30m total height)
    add_cyl("MonitorPole", 0.022, 0.022, 0.36, segments=10, loc=(0.22, 0.14, 1.05), mat=chrome)
    add_box("MonitorBezel", (0.34, 0.06, 0.26), loc=(0.20, 0.10, 1.19), rot=(0.12, 0, -0.15), mat=white, bevel=0.018)
    add_box("MonitorScreen", (0.28, 0.02, 0.20), loc=(0.195, 0.072, 1.19), rot=(0.12, 0, -0.15), mat=screen, bevel=0.004)
    # Glowing ECG line & vitals bar on screen
    add_box("ECGLine1", (0.22, 0.012, 0.014), loc=(0.19, 0.060, 1.22), rot=(0.12, 0, -0.15), mat=ecg_glow, bevel=0.002)
    add_box("ECGSpike", (0.018, 0.012, 0.065), loc=(0.18, 0.060, 1.23), rot=(0.12, 0, -0.15), mat=ecg_glow, bevel=0.002)
    add_box("VitalsBar", (0.14, 0.012, 0.022), loc=(0.17, 0.060, 1.14), rot=(0.12, 0, -0.15), mat=teal, bevel=0.002)

    # Clipboard on top tray (left side)
    add_box("Clipboard", (0.22, 0.28, 0.014), loc=(-0.18, -0.02, 0.89), rot=(0, 0, 0.18), mat=clip_wood, bevel=0.003)
    add_box("ClipPaper", (0.18, 0.23, 0.008), loc=(-0.18, -0.03, 0.90), rot=(0, 0, 0.18), mat=paper, bevel=0.001)
    add_box("ClipMetal", (0.08, 0.025, 0.018), loc=(-0.20, 0.10, 0.905), rot=(0, 0, 0.18), mat=chrome, bevel=0.003)

    # Stylized stethoscope resting on front-right of tray
    steth_pts = [
        (0.05, -0.12, 0.895),
        (0.14, -0.18, 0.895),
        (0.26, -0.14, 0.895),
        (0.28, -0.04, 0.895),
    ]
    for i in range(len(steth_pts) - 1):
        add_tube_between(f"StethTube_{i}", steth_pts[i], steth_pts[i + 1], 0.009, segments=8, mat=teal)
    add_cyl("StethChestpiece", 0.028, 0.028, 0.016, segments=12, loc=(0.04, -0.11, 0.895), mat=chrome)

    return normalize_and_export("medical-cart.glb")


# ---------------------------------------------------------------------------
# 12. workbench.glb (~2.2m wide)
# ---------------------------------------------------------------------------

def build_workbench():
    clear_scene()
    butcher_wood = make_mat("BenchButcher", "#C89252", roughness=0.66)
    steel_dark = make_mat("BenchSteel", "#374151", roughness=0.52, metallic=0.68)
    pegboard = make_mat("Pegboard", "#D6C5A7", roughness=0.80)
    tool_metal = make_mat("ToolMetal", "#94A3B8", roughness=0.38, metallic=0.80)
    tool_red = make_mat("ToolRed", "#DC2626", roughness=0.52)
    tool_yellow = make_mat("SafetyYellow", "#FACC15", roughness=0.48)
    breaker_gray = make_mat("BreakerGray", "#64748B", roughness=0.55, metallic=0.45)
    led_green = make_mat("LEDGreen", "#22C55E", roughness=0.25, emission_hex="#4ADE80", emission_strength=2.4)

    # Butcher-block worktop (~2.2m wide x 0.85m deep, top at z=0.90)
    add_box("WorkTop", (2.20, 0.85, 0.075), loc=(0, 0, 0.865), mat=butcher_wood, bevel=0.012)

    # Sturdy steel legs & lower shelf
    for lx in (-1.00, 1.00):
        for ly in (-0.34, 0.34):
            add_box(f"Leg_{lx:.1f}_{ly:.1f}", (0.075, 0.075, 0.83), loc=(lx, ly, 0.415), mat=steel_dark, bevel=0.008)
    add_box("LowerShelf", (1.96, 0.66, 0.04), loc=(0, 0, 0.24), mat=butcher_wood, bevel=0.008)

    # Heavy red metal vise mounted on front-left corner
    add_box("ViseBody", (0.18, 0.22, 0.14), loc=(-0.86, -0.34, 0.96), mat=tool_red, bevel=0.012)
    add_box("ViseJaw", (0.18, 0.06, 0.13), loc=(-0.86, -0.48, 0.96), mat=tool_red, bevel=0.01)
    add_cyl("ViseHandle", 0.012, 0.012, 0.22, segments=8, loc=(-0.86, -0.54, 0.94), rot=(0, math.pi / 2, 0), mat=tool_metal)

    # Tall pegboard backing (~1.75m total height)
    add_box("PegFrame", (2.16, 0.055, 0.84), loc=(0, 0.39, 1.32), mat=steel_dark, bevel=0.01)
    add_box("PegPanel", (2.06, 0.03, 0.76), loc=(0, 0.375, 1.32), mat=pegboard, bevel=0.005)

    # Hanging tools on pegboard (left-center)
    # 1. Wrench silhouette
    add_box("WrenchShaft", (0.035, 0.018, 0.32), loc=(-0.74, 0.35, 1.38), mat=tool_metal, bevel=0.004)
    add_cyl("WrenchHeadTop", 0.042, 0.042, 0.02, segments=10, loc=(-0.74, 0.35, 1.54), rot=(math.pi / 2, 0, 0), mat=tool_metal)
    add_cyl("WrenchHeadBot", 0.036, 0.036, 0.02, segments=10, loc=(-0.74, 0.35, 1.22), rot=(math.pi / 2, 0, 0), mat=tool_metal)

    # 2. Hammer silhouette
    add_box("HammerHandle", (0.032, 0.022, 0.34), loc=(-0.44, 0.35, 1.36), mat=butcher_wood, bevel=0.006)
    add_box("HammerHead", (0.16, 0.042, 0.052), loc=(-0.44, 0.35, 1.52), mat=steel_dark, bevel=0.008)

    # 3. Screwdrivers (2)
    for idx, sx in enumerate((-0.18, -0.06)):
        add_cyl(f"SDriverHandle_{idx}", 0.020, 0.018, 0.11, segments=10, loc=(sx, 0.35, 1.48), mat=tool_red if idx == 0 else tool_yellow)
        add_cyl(f"SDriverShaft_{idx}", 0.007, 0.007, 0.18, segments=8, loc=(sx, 0.35, 1.34), mat=tool_metal)

    # 4. Handsaw silhouette
    add_box("SawBlade", (0.12, 0.01, 0.42), loc=(0.18, 0.35, 1.32), mat=tool_metal, bevel=0.002)
    add_box("SawHandle", (0.14, 0.03, 0.11), loc=(0.18, 0.345, 1.54), mat=tool_red, bevel=0.008)

    # Electrical breaker box on right side of pegboard
    add_box("BreakerBox", (0.44, 0.14, 0.56), loc=(0.68, 0.32, 1.34), mat=breaker_gray, bevel=0.012)
    add_box("BreakerDoor", (0.38, 0.03, 0.48), loc=(0.68, 0.245, 1.34), mat=steel_dark, bevel=0.008)
    # Yellow safety warning diamond & green power LED
    add_box("WarningBadge", (0.09, 0.012, 0.09), loc=(0.68, 0.228, 1.40), rot=(0, math.pi / 4, 0), mat=tool_yellow, bevel=0.002)
    add_cyl("PowerLED", 0.016, 0.016, 0.015, segments=10, loc=(0.80, 0.228, 1.50), rot=(math.pi / 2, 0, 0), mat=led_green)
    # Conduit pipe rising from breaker box
    add_cyl("Conduit", 0.022, 0.022, 0.26, segments=10, loc=(0.68, 0.32, 1.66), mat=tool_metal)

    return normalize_and_export("workbench.glb")


# ---------------------------------------------------------------------------
# 13. bookshelf.glb (~1.8m wide, ~2.2m tall)
# ---------------------------------------------------------------------------

def build_bookshelf():
    clear_scene()
    wood = make_mat("ShelfOak", "#8F5B34", roughness=0.68)
    wood_dark = make_mat("ShelfOakDark", "#6B4123", roughness=0.72)
    book_palette = [
        make_mat("BookRed", "#B93838", roughness=0.72),
        make_mat("BookNavy", "#274C77", roughness=0.72),
        make_mat("BookGreen", "#2E6F4E", roughness=0.72),
        make_mat("BookOchre", "#D49B35", roughness=0.70),
        make_mat("BookTeal", "#2A8A8A", roughness=0.72),
        make_mat("BookPlum", "#6C3D6E", roughness=0.72),
        make_mat("BookCream", "#E5D7BC", roughness=0.76),
    ]
    gold = make_mat("ShelfGold", "#D4A43C", roughness=0.38, metallic=0.75)

    w, d, h = 1.80, 0.44, 2.20
    # Side panels, back panel, top crown, bottom plinth
    add_box("LeftSide", (0.06, d, h), loc=(-w * 0.5 + 0.03, 0, h * 0.5), mat=wood, bevel=0.008)
    add_box("RightSide", (0.06, d, h), loc=(w * 0.5 - 0.03, 0, h * 0.5), mat=wood, bevel=0.008)
    add_box("BackPanel", (w - 0.06, 0.035, h - 0.06), loc=(0, d * 0.5 - 0.02, h * 0.5), mat=wood_dark, bevel=0.005)
    add_box("TopCrown", (w + 0.08, d + 0.06, 0.08), loc=(0, -0.01, h - 0.02), mat=wood_dark, bevel=0.012)
    add_box("BottomPlinth", (w + 0.04, d + 0.03, 0.12), loc=(0, -0.01, 0.06), mat=wood_dark, bevel=0.01)

    # 5 horizontal shelves
    shelf_zs = [0.14, 0.54, 0.94, 1.34, 1.74]
    for i, sz in enumerate(shelf_zs):
        add_box(f"Shelf_{i}", (w - 0.10, d - 0.04, 0.036), loc=(0, -0.01, sz), mat=wood, bevel=0.005)

    # Populate each shelf with stylized colorful books
    rng = random.Random(2026)
    for s_idx, sz in enumerate(shelf_zs):
        x_cursor = -0.81
        b_idx = 0
        while x_cursor < 0.74:
            # Leave an occasional small decorative gap or leaning book
            if s_idx == 2 and -0.05 < x_cursor < 0.18:
                # Place a charming mini golden globe on middle shelf
                add_cyl("GlobeStand", 0.045, 0.025, 0.06, segments=10, loc=(0.08, -0.02, sz + 0.05), mat=gold)
                add_uv_sphere("GlobeOrb", 0.095, segments=14, ring_count=10, loc=(0.08, -0.02, sz + 0.175), mat=book_palette[4])
                x_cursor = 0.25
                continue

            bw = rng.uniform(0.038, 0.068)
            bh = rng.uniform(0.24, 0.33)
            bd = rng.uniform(0.22, 0.30)
            tilt = 0.0
            if x_cursor + bw > 0.76:
                break
            if rng.random() < 0.12 and x_cursor < 0.60:
                tilt = rng.uniform(-0.18, 0.18)
                x_cursor += 0.025

            mat = book_palette[(s_idx * 3 + b_idx) % len(book_palette)]
            bx = x_cursor + bw * 0.5
            bz = sz + 0.018 + bh * 0.5
            by = -0.03 + rng.uniform(-0.02, 0.02)
            add_box(
                f"Book_{s_idx}_{b_idx}",
                (bw, bd, bh),
                loc=(bx, by, bz),
                rot=(0, tilt, 0),
                mat=mat,
                bevel=0.005,
            )
            x_cursor += bw + rng.uniform(0.003, 0.012) + (0.03 if abs(tilt) > 0.01 else 0.0)
            b_idx += 1

    return normalize_and_export("bookshelf.glb")


# ---------------------------------------------------------------------------
# 14. npc-base.glb (~1.75m tall, named materials: Skin, Outfit, Pants, Hair, Accent)
# ---------------------------------------------------------------------------

def build_npc_base():
    clear_scene()
    skin = make_mat("Skin", "#F2C49B", roughness=0.68)
    outfit = make_mat("Outfit", "#2B5B84", roughness=0.72)
    pants = make_mat("Pants", "#334155", roughness=0.78)
    hair = make_mat("Hair", "#4A3222", roughness=0.76)
    accent = make_mat("Accent", "#D97706", roughness=0.58)
    eye_dark = make_mat("EyeDark", "#18181B", roughness=0.25)

    # Shoes (bottom at z=0)
    for sx in (-0.11, 0.11):
        add_box(f"Shoe_{sx:.2f}", (0.12, 0.22, 0.09), loc=(sx, -0.03, 0.045), mat=accent, bevel=0.035, smooth=True)

    # Legs / Pants
    for sx in (-0.11, 0.11):
        add_capsule(f"Leg_{sx:.2f}", 0.072, 0.68, loc=(sx, 0.0, 0.42), mat=pants, segments=14)

    # Hips / Belt
    add_cyl("Hips", 0.19, 0.20, 0.16, segments=16, loc=(0, 0, 0.76), mat=pants, smooth=True)
    add_cyl("Belt", 0.205, 0.205, 0.045, segments=16, loc=(0, 0, 0.83), mat=accent, smooth=True)

    # Torso / Stylized Jacket (slightly tapered, rounded)
    add_cyl("Torso", 0.20, 0.23, 0.44, segments=16, loc=(0, 0, 1.05), mat=outfit, smooth=True)
    # Rounded shoulders
    add_uv_sphere("Shoulders", 0.22, segments=16, ring_count=10, scale=(1.12, 0.78, 0.48), loc=(0, 0, 1.24), mat=outfit)
    # Jacket collar & tie/lanyard accent
    add_cyl("Collar", 0.105, 0.125, 0.06, segments=14, loc=(0, 0, 1.29), mat=accent, smooth=True)
    add_box("TieAccent", (0.045, 0.022, 0.20), loc=(0, -0.215, 1.15), mat=accent, bevel=0.008)

    # Arms + rounded hands (relaxed A-pose)
    for side, sx in (("L", -0.27), ("R", 0.27)):
        tilt = 0.18 if sx < 0 else -0.18
        add_capsule(f"Arm_{side}", 0.062, 0.44, loc=(sx, 0.0, 1.04), rot=(0, tilt, 0), mat=outfit, segments=12)
        hand_x = sx + (-0.045 if sx < 0 else 0.045)
        add_uv_sphere(f"Hand_{side}", 0.056, segments=12, ring_count=8, loc=(hand_x, -0.01, 0.81), mat=skin)

    # Neck
    add_cyl("Neck", 0.062, 0.058, 0.10, segments=12, loc=(0, 0, 1.34), mat=skin, smooth=True)

    # Friendly rounded head (charming Animal Crossing / stylized slightly larger head)
    add_uv_sphere("Head", 0.195, segments=18, ring_count=14, scale=(0.98, 0.96, 1.04), loc=(0, 0, 1.53), mat=skin)
    # Ears
    for sx in (-0.19, 0.19):
        add_uv_sphere(f"Ear_{sx:.2f}", 0.042, segments=10, ring_count=8, scale=(0.55, 0.85, 1.0), loc=(sx, 0.01, 1.53), mat=skin)
    # Cute stylized nose
    add_uv_sphere("Nose", 0.028, segments=10, ring_count=8, loc=(0, -0.195, 1.51), mat=skin)

    # Expressive eyes (facing -Y)
    for sx in (-0.068, 0.068):
        add_uv_sphere(f"Eye_{sx:.2f}", 0.025, segments=12, ring_count=8, scale=(0.95, 0.65, 1.15), loc=(sx, -0.175, 1.555), mat=eye_dark)

    # Sculpted Hair Cap + front bangs
    add_uv_sphere("HairCap", 0.208, segments=18, ring_count=12, scale=(1.01, 1.02, 0.82), loc=(0, 0.015, 1.59), mat=hair)
    add_uv_sphere("HairBack", 0.190, segments=14, ring_count=10, scale=(1.00, 0.72, 0.92), loc=(0, 0.075, 1.51), mat=hair)
    add_uv_sphere("HairBangs", 0.145, segments=14, ring_count=8, scale=(1.15, 0.62, 0.52), loc=(0.02, -0.10, 1.655), rot=(0.22, 0, -0.15), mat=hair)

    # Optional Glasses (separate cleanly-named meshes using Accent material)
    for idx, sx in enumerate((-0.072, 0.072)):
        # Frame ring approximated with thin hollow-feel bezel or slender torus via bmesh
        bm = bmesh.new()
        segs = 14
        r_maj = 0.044
        r_min = 0.0065
        ring_verts = []
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            ca, sa = math.cos(a), math.sin(a)
            sub = []
            for j in range(6):
                b = 2.0 * math.pi * j / 6
                cb, sb = math.cos(b), math.sin(b)
                x = (r_maj + r_min * cb) * ca
                z = (r_maj + r_min * cb) * sa
                y = r_min * sb
                sub.append(bm.verts.new((x, y, z)))
            ring_verts.append(sub)
        for i in range(segs):
            ni = (i + 1) % segs
            for j in range(6):
                nj = (j + 1) % 6
                bm.faces.new((ring_verts[i][j], ring_verts[ni][j], ring_verts[ni][nj], ring_verts[i][nj]))
        obj = _create_obj_from_bm(f"GlassesRim_{idx}", bm, mat=accent, smooth=True)
        obj.location = (sx, -0.198, 1.555)
    add_tube_between("GlassesBridge", (-0.028, -0.198, 1.562), (0.028, -0.198, 1.562), 0.006, segments=6, mat=accent)
    add_tube_between("GlassesArmL", (-0.116, -0.195, 1.562), (-0.185, -0.02, 1.555), 0.005, segments=6, mat=accent)
    add_tube_between("GlassesArmR", (0.116, -0.195, 1.562), (0.185, -0.02, 1.555), 0.005, segments=6, mat=accent)

    return normalize_and_export("npc-base.glb")


# ---------------------------------------------------------------------------
# 15. shrub-bush.glb (~1.1m tall organic multi-lobe stylized bush)
# ---------------------------------------------------------------------------

def build_shrub_bush():
    clear_scene()
    wood = make_mat("BushWood", "#5A3D28", roughness=0.88)
    leaf = make_mat("BushLeaf", "#FFFFFF", roughness=0.82)
    leaf_hi = make_mat("BushLeafHi", "#E6F4E2", roughness=0.78)

    # Woody branching stems tucked at base
    for i, (tx, ty, tz) in enumerate([
        (-0.22, -0.14, 0.34),
        (0.24, -0.12, 0.32),
        (0.05, 0.24, 0.36),
        (-0.14, 0.18, 0.28),
    ]):
        add_tube_between(f"Stem_{i}", (0, 0, 0.02), (tx, ty, tz), 0.038, segments=6, mat=wood, smooth=True)

    # Lush overlapping smooth-shaded organic foliage clusters (replaces flat dodecahedrons!)
    clusters = [
        (0.00, 0.00, 0.52, 0.50, (1.05, 1.00, 0.85), leaf, 101),
        (-0.34, -0.18, 0.42, 0.36, (1.00, 0.95, 0.88), leaf, 102),
        (0.36, -0.14, 0.40, 0.35, (0.98, 1.02, 0.85), leaf, 103),
        (0.08, 0.34, 0.44, 0.37, (1.05, 0.95, 0.90), leaf, 104),
        (-0.22, 0.28, 0.46, 0.34, (0.95, 1.00, 0.88), leaf_hi, 105),
        (0.22, 0.20, 0.58, 0.32, (0.96, 0.96, 0.86), leaf_hi, 106),
        (-0.08, -0.26, 0.56, 0.31, (1.02, 0.94, 0.86), leaf_hi, 107),
        (0.02, 0.04, 0.78, 0.30, (0.95, 0.95, 0.82), leaf_hi, 108),
    ]
    for idx, (cx, cy, cz, rad, sc, mat, seed) in enumerate(clusters):
        add_ico(
            f"Foliage_{idx}",
            radius=rad,
            subdivisions=2,
            scale=sc,
            loc=(cx, cy, cz),
            mat=mat,
            smooth=True,
            jitter=0.14,
            seed=seed,
        )

    return normalize_and_export("shrub-bush.glb")


# ---------------------------------------------------------------------------
# Main Runner
# ---------------------------------------------------------------------------

BUILDERS = [
    ("tree-oak.glb", build_tree_oak),
    ("tree-pine.glb", build_tree_pine),
    ("bench.glb", build_bench),
    ("lamp-post.glb", build_lamp_post),
    ("clock-tower.glb", build_clock_tower),
    ("shuttle-bus.glb", build_shuttle_bus),
    ("podium.glb", build_podium),
    ("microscope.glb", build_microscope),
    ("lab-table.glb", build_lab_table),
    ("bridge-model.glb", build_bridge_model),
    ("medical-cart.glb", build_medical_cart),
    ("workbench.glb", build_workbench),
    ("bookshelf.glb", build_bookshelf),
    ("npc-base.glb", build_npc_base),
    ("shrub-bush.glb", build_shrub_bush),
]


def main():
    print(f"=== Campus Explorer Asset Generator -> {OUTPUT_DIR} ===")
    results = []
    for filename, fn in BUILDERS:
        dims, size_kb = fn()
        results.append((filename, dims, size_kb))
    print(f"=== Generated {len(results)} / {len(BUILDERS)} GLB assets successfully ===")


if __name__ == "__main__":
    main()
