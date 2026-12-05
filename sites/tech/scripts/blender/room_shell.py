"""Room architecture, staggered parquet floor, recessed night window, woven rug, and Monstera plant."""

from __future__ import annotations

import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector

from lib import (
    add_beveled_box,
    add_cyl,
    add_ellipsoid,
    add_tube,
    fabric_mat,
    fbm_noise,
    finalize_mesh,
    height_to_normal,
    hex_srgb_np,
    link_obj,
    make_anchor,
    make_image,
    pbr_mat,
    plaster_mat,
    tileable_noise,
    wood_mat,
)


def _make_night_skyline_mat() -> bpy.types.Material:
    """Crisp atmospheric night city skyline with moon glow, twilight gradient, and lit apartment windows."""
    w, h = 1024, 680
    ys = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]  # 0 bottom -> 1 top in Blender image
    xs = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]

    # Deep twilight gradient: warm horizon haze (#7a5264) -> indigo night sky (#14192e)
    top_col = hex_srgb_np('#12172b')
    mid_col = hex_srgb_np('#282b4a')
    bot_col = hex_srgb_np('#7e5768')
    rgb = np.zeros((h, w, 3), dtype=np.float32)
    upper = np.clip((ys - 0.35) / 0.65, 0.0, 1.0)
    lower = np.clip(ys / 0.35, 0.0, 1.0)
    for c in range(3):
        sky_lo = bot_col[c] * (1.0 - lower) + mid_col[c] * lower
        sky_hi = mid_col[c] * (1.0 - upper) + top_col[c] * upper
        rgb[..., c] = np.where(ys < 0.35, sky_lo, sky_hi)

    # Subtle stars in upper sky
    rng = np.random.default_rng(42)
    for _ in range(110):
        sx = int(rng.integers(10, w - 10))
        sy = int(rng.integers(int(h * 0.45), h - 8))
        b = float(rng.uniform(0.35, 0.9))
        rgb[sy:sy + 2, sx:sx + 2] = np.maximum(rgb[sy:sy + 2, sx:sx + 2], b)

    # Warm glowing moon + soft atmospheric halo (framed cleanly below Roman blind)
    mx, my = 0.79, 0.67
    dist = np.sqrt(((xs - mx) * (w / h)) ** 2 + (ys - my) ** 2)
    halo = np.exp(-dist * 11.0) * 0.38
    moon_col = hex_srgb_np('#ffe3b3')
    rgb += halo[..., None] * moon_col[None, None, :]
    disc = dist < 0.036
    rgb[disc] = hex_srgb_np('#fff0ce')

    # Distant skyline layer (misty blue-purple silhouettes)
    for i in range(22):
        bx0 = int(i * (w / 22))
        bx1 = min(w, bx0 + int(w / 22) - 2)
        bh = int(h * (0.30 + 0.24 * abs(math.sin(i * 1.9 + 0.4))))
        rgb[:bh, bx0:bx1] = hex_srgb_np('#23273d')

    # Foreground crisp apartment towers with warm amber & cool cyan windows
    col_count = 15
    col_w = w // col_count
    for i in range(col_count):
        bx0 = i * col_w + 3
        bx1 = min(w - 2, (i + 1) * col_w - 3)
        bh = int(h * (0.24 + 0.34 * (0.5 + 0.5 * math.sin(i * 2.37 + 1.1))))
        tower_col = hex_srgb_np('#181c29' if i % 2 == 0 else '#1e2333')
        rgb[:bh, bx0:bx1] = tower_col
        # Rooftop antenna / beacon on tall towers
        if bh > int(h * 0.46):
            cx = (bx0 + bx1) // 2
            rgb[bh:min(h - 1, bh + 22), cx - 1:cx + 1] = hex_srgb_np('#2b3042')
            rgb[min(h - 3, bh + 20):min(h - 1, bh + 23), cx - 2:cx + 2] = hex_srgb_np('#ff5e57')
        # Lit apartment windows
        win_cols = 4
        pad_x = 8
        step_x = max(10, (bx1 - bx0 - 2 * pad_x) // win_cols)
        for wy in range(14, bh - 14, 18):
            for wc in range(win_cols):
                if rng.random() < 0.42:
                    wx0 = bx0 + pad_x + wc * step_x
                    wx1 = min(bx1 - 4, wx0 + step_x - 5)
                    wy1 = wy + 10
                    warm = rng.random() < 0.82
                    wcol = hex_srgb_np('#ffcf8b' if warm else '#9ad6f5') * float(rng.uniform(0.68, 1.0))
                    rgb[wy:wy1, wx0:wx1] = wcol

    rgba = np.concatenate([np.clip(rgb, 0.0, 1.0), np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    img = make_image('night_skyline_tex', rgba, non_color=False)
    mat = bpy.data.materials.new('mat_night_skyline')
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.9
    bsdf.inputs['Emission Strength'].default_value = 1.15
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = img
    links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    links.new(tex.outputs['Color'], bsdf.inputs['Emission Color'])
    return mat


def _make_rug_mat() -> bpy.types.Material:
    """Woven Berber checkerboard rug texture with warp/weft yarn height map and stitched border."""
    w, h = 768, 512
    ys = np.linspace(0.0, 1.0, h, endpoint=False, dtype=np.float32)[:, None]
    xs = np.linspace(0.0, 1.0, w, endpoint=False, dtype=np.float32)[None, :]

    tiles_x, tiles_y = 18.0, 12.0
    tx = np.floor(xs * tiles_x)
    ty = np.floor(ys * tiles_y)
    checker = ((tx + ty) % 2 == 1).astype(np.float32)

    # Border frame around the rug
    border = (xs < 0.028) | (xs > 0.972) | (ys < 0.04) | (ys > 0.96)

    # Woven yarn tuft pattern
    yarn_x = 0.5 + 0.5 * np.sin(xs * w * 0.55)
    yarn_y = 0.5 + 0.5 * np.sin(ys * h * 0.75)
    fuzz = fbm_noise(w, h, 16, 12, octaves=3, seed=77)
    tuft = np.clip(0.45 * yarn_x + 0.45 * yarn_y + 0.30 * (fuzz - 0.5), 0.0, 1.0)

    dark = hex_srgb_np('#232226')
    cream = hex_srgb_np('#ebe2cf')
    trim = hex_srgb_np('#cbbba0')

    base = cream[None, None, :] * (1.0 - checker[..., None]) + dark[None, None, :] * checker[..., None]
    base = np.where(border[..., None], trim[None, None, :], base)
    # Modulate subtly by yarn tuft shading
    rgb = np.clip(base * (0.86 + 0.24 * tuft[..., None]), 0.0, 1.0)
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)

    albedo = make_image('rug_woven_albedo', rgba, non_color=False)
    nrm = make_image('rug_woven_normal', height_to_normal(tuft, strength=3.4), non_color=True)
    return pbr_mat('mat_woven_rug', '#ebe2cf', roughness=0.92, sheen=0.55,
                   base_img=albedo, normal_img=nrm, normal_strength=0.65)


def _add_monstera_leaf(parent: bpy.types.Object, name: str,
                       stem_pts: list[tuple[float, float, float]],
                       leaf_pos: tuple[float, float, float],
                       leaf_rot: tuple[float, float, float],
                       scale: float,
                       stem_mat: bpy.types.Material,
                       leaf_mat: bpy.types.Material) -> None:
    add_tube(parent, f'{name}_stem', stem_pts, radius=0.016 * scale, mat=stem_mat, taper_end=0.55)
    # Sculpted heart-shaped Monstera blade with natural arch and fenestrations (slits)
    bm = bmesh.new()
    # Profile grid 8x10 transformed into curved cordate leaf with fenestration notches
    nx, nz = 10, 12
    verts = []
    for j in range(nz + 1):
        v = j / nz  # 0 base -> 1 tip
        # Heart-leaf width envelope
        width_env = math.sin(min(1.0, v * 1.12) * math.pi) ** 0.68
        if v < 0.18:
            # Cordate basal lobes
            width_env = max(width_env, 0.55 * math.sin((v / 0.18) * math.pi * 0.5))
        row = []
        for i in range(nx + 1):
            u = (i / nx) * 2.0 - 1.0  # -1 left -> +1 right
            # Fenestration indents on mid-outer margin
            notch = 1.0
            if 0.30 < v < 0.78 and abs(u) > 0.45:
                slot = math.sin(v * math.pi * 5.0)
                if slot > 0.35:
                    notch = 0.62
            lx = u * 0.19 * scale * width_env * notch
            lz = v * 0.42 * scale
            # Arch droop along length + V-fold along midrib
            ly = (0.045 * math.sin(v * math.pi) - 0.055 * (v ** 2) + 0.022 * abs(u)) * scale
            # Map to Blender Z-up from Three (lx, ly, lz) -> (lx, -lz, ly)
            vert = bm.verts.new(Vector((lx, -lz, ly)))
            row.append(vert)
        verts.append(row)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
    bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=0.004 * scale)
    mesh = bpy.data.meshes.new(f'{name}_blade_mesh')
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(f'{name}_blade', mesh)
    link_obj(obj, parent, pos=leaf_pos, rot=leaf_rot)
    finalize_mesh(obj, leaf_mat, smooth=True, auto_uv=True)


def build_room_shell() -> bpy.types.Object:
    root = make_anchor('room_shell', None, (0.0, 0.0, 0.0))

    mat_ink = pbr_mat('mat_arch_ink', '#202227', roughness=0.58, metallic=0.08)
    mat_brass = pbr_mat('mat_warm_brass', '#c79b58', roughness=0.28, metallic=0.88)
    mat_back_wall = plaster_mat('mat_wall_back', '#867c71', '#786f65', roughness=0.86, seed=11, uv_scale=(2.2, 2.2))
    mat_side_wall = plaster_mat('mat_wall_side', '#656969', '#585c5d', roughness=0.86, seed=29, uv_scale=(2.2, 2.2))
    mat_sill_oak = wood_mat('mat_oak_sill', '#744d33', '#a67653', roughness=0.38, coat=0.25, seed=44, uv_scale=(0.5, 0.5))

    plank_mats = [
        wood_mat('mat_plank_0', '#6d4f3d', '#8c6953', roughness=0.44, coat=0.20, seed=101, uv_scale=(0.45, 0.45)),
        wood_mat('mat_plank_1', '#7d5c48', '#9f7962', roughness=0.41, coat=0.22, seed=102, uv_scale=(0.45, 0.45)),
        wood_mat('mat_plank_2', '#735542', '#927059', roughness=0.46, coat=0.18, seed=103, uv_scale=(0.45, 0.45)),
        wood_mat('mat_plank_3', '#82634f', '#a3826b', roughness=0.40, coat=0.24, seed=104, uv_scale=(0.45, 0.45)),
    ]

    room_center = 0.94
    room_width = 12.18

    # 1. Cutaway architectural floor slab
    add_beveled_box(root, 'floor_slab', (room_center, -0.17, 0.0), (room_width, 0.34, 7.30), mat_ink, bevel=0.022)

    # 2. Staggered beveled hardwood parquet planks (18 rows x 3-4 planks per row)
    total_plank_span = room_width - 0.30
    x_left = room_center - total_plank_span / 2.0
    rng = np.random.default_rng(2026)
    for row in range(18):
        z = -3.38 + row * 0.395
        # Split each row into 3 staggered planks
        splits = sorted([float(rng.uniform(0.24, 0.42)), float(rng.uniform(0.58, 0.78))])
        edges = [0.0] + splits + [1.0]
        for idx in range(len(edges) - 1):
            f0, f1 = edges[idx], edges[idx + 1]
            pw = (f1 - f0) * total_plank_span - 0.008
            px = x_left + (f0 + f1) * 0.5 * total_plank_span
            pmat = plank_mats[(row * 3 + idx) % len(plank_mats)]
            add_beveled_box(root, f'plank_{row}_{idx}', (px, -0.02, z), (pw, 0.12, 0.384), pmat, bevel=0.008, segments=2)

    # 3. Back wall + top architectural cap + stepped baseboard
    add_beveled_box(root, 'wall_back', (room_center, 2.40, -3.55), (room_width - 0.10, 4.84, 0.16), mat_back_wall, bevel=0.012)
    add_beveled_box(root, 'wall_back_cap', (room_center, 4.83, -3.55), (room_width - 0.08, 0.045, 0.18), mat_ink, bevel=0.006)
    add_beveled_box(root, 'baseboard_back_lower', (room_center, 0.13, -3.42), (room_width - 0.30, 0.18, 0.14), mat_ink, bevel=0.008)
    add_beveled_box(root, 'baseboard_back_lip', (room_center, 0.24, -3.435), (room_width - 0.30, 0.06, 0.11), mat_ink, bevel=0.006)

    # 4. Left wall as a single seamless BMesh slab with window opening!
    # Wall spans z in [-3.60, +3.60], y in [-0.02, +4.82], x in [-5.13, -4.97]
    # Window cutout: z in [-1.70, +2.60], y in [1.62, 4.47]
    bm_lw = bmesh.new()
    zs = [-3.60, -1.70, 2.60, 3.60]
    ys = [-0.02, 1.62, 4.47, 4.82]
    xs_w = [-5.13, -4.97]
    grid = {}
    for xi, xv in enumerate(xs_w):
        for zi, zv in enumerate(zs):
            for yi, yv in enumerate(ys):
                grid[(xi, zi, yi)] = bm_lw.verts.new(Vector((xv, -zv, yv)))
    for zi in range(3):
        for yi in range(3):
            if zi == 1 and yi == 1:
                continue  # Window hole!
            # Outer (-X) and inner (+X) faces
            bm_lw.faces.new((grid[(0, zi, yi)], grid[(0, zi + 1, yi)], grid[(0, zi + 1, yi + 1)], grid[(0, zi, yi + 1)]))
            bm_lw.faces.new((grid[(1, zi, yi)], grid[(1, zi, yi + 1)], grid[(1, zi + 1, yi + 1)], grid[(1, zi + 1, yi)]))
    # Outer perimeter thickness caps
    for zi in range(3):
        bm_lw.faces.new((grid[(0, zi, 0)], grid[(1, zi, 0)], grid[(1, zi + 1, 0)], grid[(0, zi + 1, 0)]))
        bm_lw.faces.new((grid[(0, zi, 3)], grid[(0, zi + 1, 3)], grid[(1, zi + 1, 3)], grid[(1, zi, 3)]))
    for yi in range(3):
        bm_lw.faces.new((grid[(0, 0, yi)], grid[(0, 0, yi + 1)], grid[(1, 0, yi + 1)], grid[(1, 0, yi)]))
        bm_lw.faces.new((grid[(0, 3, yi)], grid[(1, 3, yi)], grid[(1, 3, yi + 1)], grid[(0, 3, yi + 1)]))
    # Window reveal jambs
    bm_lw.faces.new((grid[(0, 1, 1)], grid[(0, 2, 1)], grid[(1, 2, 1)], grid[(1, 1, 1)]))
    bm_lw.faces.new((grid[(0, 1, 2)], grid[(1, 1, 2)], grid[(1, 2, 2)], grid[(0, 2, 2)]))
    bm_lw.faces.new((grid[(0, 1, 1)], grid[(1, 1, 1)], grid[(1, 1, 2)], grid[(0, 1, 2)]))
    bm_lw.faces.new((grid[(0, 2, 1)], grid[(0, 2, 2)], grid[(1, 2, 2)], grid[(1, 2, 1)]))
    bmesh.ops.recalc_face_normals(bm_lw, faces=list(bm_lw.faces))
    lw_mesh = bpy.data.meshes.new('wall_left_mesh')
    bm_lw.to_mesh(lw_mesh)
    bm_lw.free()
    lw_obj = bpy.data.objects.new('wall_left', lw_mesh)
    link_obj(lw_obj, root)
    finalize_mesh(lw_obj, mat_side_wall, smooth=False, auto_uv=True)
    add_beveled_box(root, 'wall_left_cap', (-5.05, 4.83, 0.0), (0.18, 0.045, 7.22), mat_ink, bevel=0.006)
    add_beveled_box(root, 'baseboard_left_lower', (-4.94, 0.13, 0.0), (0.14, 0.18, 7.00), mat_ink, bevel=0.008)
    add_beveled_box(root, 'baseboard_left_lip', (-4.955, 0.24, 0.0), (0.11, 0.06, 7.00), mat_ink, bevel=0.006)
    # Corner pilaster trim where back & left walls meet
    add_beveled_box(root, 'corner_trim', (-4.99, 2.40, -3.49), (0.09, 4.84, 0.09), mat_ink, bevel=0.006)

    # 5. Deep Recessed Night City Window (side anchor at (-4.94, 0, 0, rotY = +pi/2))
    side = make_anchor('window_assembly', root, (-4.94, 0.0, 0.0), (0.0, math.pi / 2.0, 0.0))
    wx, wy = -0.45, 3.04
    ww, wh = 4.30, 2.85
    # Outer casement frame (4 bars)
    add_beveled_box(side, 'win_frame_top', (wx, wy + wh / 2 - 0.055, -0.02), (ww, 0.11, 0.24), mat_ink, bevel=0.008)
    add_beveled_box(side, 'win_frame_bot', (wx, wy - wh / 2 + 0.055, -0.02), (ww, 0.11, 0.24), mat_ink, bevel=0.008)
    add_beveled_box(side, 'win_frame_L', (wx - ww / 2 + 0.055, wy, -0.02), (0.11, wh - 0.20, 0.24), mat_ink, bevel=0.008)
    add_beveled_box(side, 'win_frame_R', (wx + ww / 2 - 0.055, wy, -0.02), (0.11, wh - 0.20, 0.24), mat_ink, bevel=0.008)

    # Night skyline backdrop plane recessed inside the wall
    sky_mat = _make_night_skyline_mat()
    bm = bmesh.new()
    hw, hh = 4.10 * 0.5, 2.66 * 0.5
    v0 = bm.verts.new(Vector((-hw, 0.0, -hh)))
    v1 = bm.verts.new(Vector((hw, 0.0, -hh)))
    v2 = bm.verts.new(Vector((hw, 0.0, hh)))
    v3 = bm.verts.new(Vector((-hw, 0.0, hh)))
    face = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.verify()
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    sky_mesh = bpy.data.meshes.new('window_skyline_mesh')
    bm.to_mesh(sky_mesh)
    bm.free()
    sky_obj = bpy.data.objects.new('window_skyline', sky_mesh)
    link_obj(sky_obj, side, pos=(wx, wy, -0.10))
    finalize_mesh(sky_obj, sky_mat, smooth=False, auto_uv=False)

    # Subtle reflective glass pane
    mat_glass = pbr_mat('mat_window_glass', '#a8c2d8', roughness=0.06, metallic=0.05, coat=0.8, alpha=0.14)
    add_beveled_box(side, 'win_glass', (wx, wy, -0.02), (4.08, 2.64, 0.012), mat_glass, bevel=0.001, segments=1)

    # Mullions + sub-sashes + brass casement handles
    add_beveled_box(side, 'win_mullion_v', (wx, wy, 0.02), (0.085, 2.68, 0.11), mat_ink, bevel=0.006)
    add_beveled_box(side, 'win_mullion_h', (wx, 3.00, 0.02), (4.12, 0.07, 0.10), mat_ink, bevel=0.006)
    for sign in (-1.0, 1.0):
        add_beveled_box(side, f'win_submullion_{int(sign)}', (wx + sign * 1.02, wy, 0.01), (0.042, 2.66, 0.065), mat_ink, bevel=0.004)
        # Brass latch handle on center mullion
        add_beveled_box(side, f'win_latch_base_{int(sign)}', (wx + sign * 0.055, 2.75, 0.08), (0.025, 0.09, 0.025), mat_brass, bevel=0.004)
        add_cyl(side, f'win_latch_lever_{int(sign)}', (wx + sign * 0.055, 2.72, 0.10), 0.009, 0.085, mat_brass)

    # Cozy gathered linen Roman blind at top of window
    mat_linen = fabric_mat('mat_roman_blind', '#d8cebc', '#bfb29c', roughness=0.90, weave_freq=48, seed=61)
    for fold in range(3):
        fy = 4.34 - fold * 0.115
        add_beveled_box(side, f'blind_fold_{fold}', (wx, fy, 0.095 + fold * 0.012),
                        (4.18, 0.135, 0.075), mat_linen, bevel=0.028, segments=3)

    # Thick solid oak windowsill with rounded bullnose front edge
    add_beveled_box(side, 'win_sill', (wx, 1.62, 0.16), (4.54, 0.11, 0.46), mat_sill_oak, bevel=0.018, segments=3)
    add_beveled_box(side, 'win_sill_apron', (wx, 1.535, 0.05), (4.36, 0.065, 0.12), mat_sill_oak, bevel=0.008)

    # Windowsill cozy props on left side of window (local x = -2.05 -> world z = +2.05, clear of desk!)
    mat_terracotta = pbr_mat('mat_terracotta', '#b86849', roughness=0.76)
    mat_succulent = pbr_mat('mat_succulent', '#4d7c57', roughness=0.52, coat=0.15)
    mat_soil = pbr_mat('mat_soil', '#2d221c', roughness=0.95)
    sx = -2.18
    add_cyl(side, 'sill_pot', (sx, 1.765, 0.21), 0.095, 0.18, mat_terracotta, r_top=0.115, bevel=0.008)
    add_cyl(side, 'sill_soil', (sx, 1.84, 0.21), 0.102, 0.02, mat_soil, bevel=0.002)
    for ring, (cnt, rad, tilt) in enumerate([(5, 0.045, 0.35), (7, 0.082, 0.72), (8, 0.105, 1.05)]):
        for k in range(cnt):
            ang = k * (math.pi * 2.0 / cnt) + ring * 0.4
            px = sx + math.cos(ang) * rad * 0.65
            pz = 0.21 + math.sin(ang) * rad * 0.65
            add_ellipsoid(side, f'succ_{ring}_{k}', (px, 1.865 + (2 - ring) * 0.018, pz),
                          (0.036, 0.018, 0.055), mat_succulent, subdivisions=2, rot=(-tilt, -ang + math.pi / 2, 0.0))

    # Warm glowing amber glass candle on windowsill
    mat_amber_glass = pbr_mat('mat_amber_candle', '#d97a2b', roughness=0.18, emission='#ff9d42', emission_strength=1.6)
    add_cyl(side, 'sill_candle', (-1.86, 1.73, 0.23), 0.058, 0.11, mat_amber_glass, r_top=0.062, bevel=0.008)

    # 6. Woven Berber Checkerboard Rug with beveled pile & fringe
    rug_grp = make_anchor('rug_assembly', root, (0.93, 0.0, 0.65), (0.0, 0.06, 0.0))
    rug_mat = _make_rug_mat()
    # Build UV-mapped beveled rug mesh so full checkerboard fits exact (3.90 x 2.68) bounds
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((3.90, 2.68, 0.032)), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.010, segments=2, profile=0.5, affect='EDGES')
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            loop[uv_layer].uv = ((co.x / 3.90) + 0.5, (co.y / 2.68) + 0.5)
    rug_mesh = bpy.data.meshes.new('rug_mesh')
    bm.to_mesh(rug_mesh)
    bm.free()
    rug_obj = bpy.data.objects.new('woven_rug', rug_mesh)
    link_obj(rug_obj, rug_grp, pos=(0.0, 0.052, 0.0))
    finalize_mesh(rug_obj, rug_mat, smooth=True, auto_uv=False)

    # Subtle cream wool fringe tassels on left & right ends of rug
    mat_fringe = pbr_mat('mat_rug_fringe', '#dfd4be', roughness=0.92)
    for sign in (-1.0, 1.0):
        for k in range(22):
            fz = -1.26 + k * (2.52 / 21.0)
            add_beveled_box(rug_grp, f'fringe_{int(sign)}_{k}', (sign * 1.99, 0.044, fz),
                            (0.085, 0.014, 0.036), mat_fringe, bevel=0.004, segments=1)

    # 7. Lush Potted Monstera Deliciosa on Mid-Century Walnut Stand (at (-1.38, 0, -2.82))
    plant = make_anchor('floor_plant', root, (-1.38, 0.0, -2.82), (0.0, 0.35, 0.0))
    mat_ceramic = plaster_mat('mat_pot_ceramic', '#e6dfd1', '#cfc5b4', roughness=0.62, seed=88)
    mat_leaf = pbr_mat('mat_monstera_leaf', '#2d5c38', roughness=0.38, coat=0.28, coat_roughness=0.22)
    mat_stem = pbr_mat('mat_monstera_stem', '#3d6e42', roughness=0.52)

    # Walnut 4-legged plant stand
    for leg_i in range(4):
        ang = leg_i * (math.pi / 2.0) + math.pi / 4.0
        lx, lz = math.cos(ang) * 0.25, math.sin(ang) * 0.25
        add_cyl(plant, f'stand_leg_{leg_i}', (lx, 0.28, lz), 0.024, 0.54, mat_sill_oak)
    add_beveled_box(plant, 'stand_cross_1', (0.0, 0.18, 0.0), (0.50, 0.038, 0.042), mat_sill_oak, bevel=0.006, rot=(0.0, math.pi / 4, 0.0))
    add_beveled_box(plant, 'stand_cross_2', (0.0, 0.18, 0.0), (0.50, 0.038, 0.042), mat_sill_oak, bevel=0.006, rot=(0.0, -math.pi / 4, 0.0))

    # Ribbed ceramic planter + soil
    add_cyl(plant, 'monstera_pot', (0.0, 0.44, 0.0), 0.22, 0.46, mat_ceramic, r_top=0.25, verts=32, bevel=0.014)
    add_cyl(plant, 'monstera_pot_rim', (0.0, 0.655, 0.0), 0.262, 0.042, mat_ceramic, verts=32, bevel=0.010)
    add_cyl(plant, 'monstera_soil', (0.0, 0.64, 0.0), 0.235, 0.03, mat_soil, verts=24, bevel=0.004)

    # 7 arching sculpted Monstera leaves fanning naturally and lushly
    leaves_spec = [
        ([(0.0, 0.63, 0.0), (-0.18, 0.96, 0.12), (-0.36, 1.25, 0.26)], (-0.36, 1.25, 0.26), (0.62, 2.40, 0.14), 1.32),
        ([(0.0, 0.63, 0.0), (0.18, 1.02, 0.14), (0.38, 1.34, 0.28)], (0.38, 1.34, 0.28), (0.58, -2.35, -0.12), 1.36),
        ([(0.0, 0.63, 0.0), (0.02, 1.14, 0.18), (0.04, 1.52, 0.36)], (0.04, 1.52, 0.36), (0.68, 3.10, 0.04), 1.42),
        ([(0.0, 0.63, 0.0), (-0.24, 0.88, -0.04), (-0.46, 1.08, -0.06)], (-0.46, 1.08, -0.06), (0.56, 1.65, 0.16), 1.22),
        ([(0.0, 0.63, 0.0), (0.25, 0.90, -0.02), (0.48, 1.12, -0.04)], (0.48, 1.12, -0.04), (0.54, -1.65, -0.15), 1.24),
        ([(0.0, 0.63, 0.0), (-0.08, 1.22, -0.06), (-0.16, 1.64, -0.08)], (-0.16, 1.64, -0.08), (0.42, 0.45, 0.08), 1.30),
        ([(0.0, 0.63, 0.0), (0.10, 0.82, 0.22), (0.20, 0.96, 0.42)], (0.20, 0.96, 0.42), (0.78, -2.85, -0.08), 1.15),
    ]
    for idx, (pts, lpos, lrot, sc) in enumerate(leaves_spec):
        _add_monstera_leaf(plant, f'monstera_{idx}', pts, lpos, lrot, sc, mat_stem, mat_leaf)

    # 8. Wall duplex power outlets (behind desk & behind media console)
    mat_outlet = pbr_mat('mat_wall_plate', '#dfd9ce', roughness=0.45)
    for ox, oz, ory in [(-4.86, 1.45, math.pi / 2.0), (0.45, -3.46, 0.0)]:
        plate = make_anchor(f'outlet_{ox:.1f}', root, (ox, 0.48, oz), (0.0, ory, 0.0))
        add_beveled_box(plate, f'outlet_face_{ox:.1f}', (0.0, 0.0, 0.0), (0.15, 0.23, 0.018), mat_outlet, bevel=0.004)
        for sy in (-0.048, 0.048):
            add_beveled_box(plate, f'outlet_plug_{ox:.1f}_{sy:.2f}', (0.0, sy, 0.022), (0.065, 0.058, 0.036), mat_ink, bevel=0.006)

    # 9. AfterHours Poster Gallery Shadow-Box Frame (at (0.93, 3.61, -3.43))
    ah = make_anchor('afterhours_frame', root, (0.93, 3.61, -3.43))
    mat_ah_frame = pbr_mat('mat_ah_frame', '#152218', roughness=0.38, metallic=0.35)
    add_beveled_box(ah, 'ah_back', (0.0, 0.0, -0.006), (2.73, 1.05, 0.068), mat_ah_frame, bevel=0.010)
    # Recessed gallery border bars around the (2.64 x 0.97) luminous canvas at z = +0.041
    add_beveled_box(ah, 'ah_top', (0.0, 0.505, 0.024), (2.75, 0.048, 0.055), mat_ah_frame, bevel=0.006)
    add_beveled_box(ah, 'ah_bot', (0.0, -0.505, 0.024), (2.75, 0.048, 0.055), mat_ah_frame, bevel=0.006)
    add_beveled_box(ah, 'ah_L', (-1.35, 0.0, 0.024), (0.048, 1.05, 0.055), mat_ah_frame, bevel=0.006)
    add_beveled_box(ah, 'ah_R', (1.35, 0.0, 0.024), (0.048, 1.05, 0.055), mat_ah_frame, bevel=0.006)

    return root
