"""Seamless sculpted 3D cats Anissa (Nisya) & Marcel (Mars) and continuous quilted sherpa perches."""

from __future__ import annotations

import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector

from lib import (
    _apply_auto_uv,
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
    tileable_noise,
)


def _gauss(dx: float, dy: float, dz: float, sx: float, sy: float, sz: float) -> float:
    return math.exp(-0.5 * ((dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2))


def _spherical_uv(mesh: bpy.types.Mesh) -> None:
    """Assign smooth seam-free cylindrical/planar UVs from top-front so coat markings never split on forehead!"""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    min_x, span_x = min(xs), max(1e-4, max(xs) - min(xs))
    min_y, span_y = min(ys), max(1e-4, max(ys) - min(ys))
    min_z, span_z = min(zs), max(1e-4, max(zs) - min(zs))
    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            # Smooth dorsal-frontal projection: X maps across u, combination of Y (front-back) and Z (height) maps v!
            u = (co.x - min_x) / span_x
            v = 0.65 * ((co.y - min_y) / span_y) + 0.35 * ((co.z - min_z) / span_z)
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def _make_cat_coat_mats(cat_id: str) -> tuple[bpy.types.Material, bpy.types.Material]:
    """Return (body_coat_mat, head_coat_mat) with soft painted Tortie / Tabby markings & fine fur normal map."""
    w, h = 512, 512
    ys = np.linspace(0.0, 1.0, h, endpoint=False, dtype=np.float32)[:, None]
    xs = np.linspace(0.0, 1.0, w, endpoint=False, dtype=np.float32)[None, :]

    strands = tileable_noise(w, h, 48, 160, seed=311 if cat_id == 'nisya' else 411)
    micro = tileable_noise(w, h, 128, 220, seed=317 if cat_id == 'nisya' else 419)
    fur_h = np.clip(0.55 * strands + 0.45 * micro, 0.0, 1.0)
    nrm = make_image(f'{cat_id}_coat_normal', height_to_normal(fur_h, strength=1.5), non_color=True)

    # 1. Body coat
    if cat_id == 'nisya':
        patches = fbm_noise(w, h, 3, 3, octaves=4, seed=55)
        ginger_m = np.clip((patches - 0.48) * 3.6, 0.0, 1.0)
        cream_m = np.clip((fbm_noise(w, h, 5, 5, octaves=3, seed=89) - 0.60) * 4.2, 0.0, 1.0)
        # Warm tan chest bib at front (low v)
        bib_m = np.clip((0.28 - ys) * 4.2, 0.0, 1.0) * np.exp(-((xs - 0.5) / 0.28) ** 2)
        base = hex_srgb_np('#2d221e')
        ginger = hex_srgb_np('#9e5936')
        gold = hex_srgb_np('#c47d4b')
        bib = hex_srgb_np('#9c6b4e')
        rgb_b = base * (1.0 - ginger_m[..., None]) + ginger * ginger_m[..., None]
        rgb_b = rgb_b * (1.0 - 0.55 * cream_m[..., None]) + gold * (0.55 * cream_m[..., None])
        rgb_b = rgb_b * (1.0 - bib_m[..., None]) + bib * bib_m[..., None]
    else:
        warp = fbm_noise(w, h, 4, 4, octaves=3, seed=73)
        # Transverse mackerel stripes along spine (v)
        stripes = 0.5 + 0.5 * np.sin((ys * 8.5 + warp * 0.9) * math.pi * 2.0)
        dorsal = 0.5 + 0.5 * np.exp(-((xs - 0.5) / 0.10) ** 2)
        smask = np.clip((stripes * 0.75 + dorsal * 0.25 - 0.52) * 4.2, 0.0, 1.0)
        bib_m = np.clip((0.30 - ys) * 4.2, 0.0, 1.0) * np.exp(-((xs - 0.5) / 0.30) ** 2)
        agouti = hex_srgb_np('#7a695a')
        stripe = hex_srgb_np('#2e2520')
        bib = hex_srgb_np('#bda78a')
        rgb_b = agouti[None, None, :] * (1.0 - smask[..., None]) + stripe[None, None, :] * smask[..., None]
        rgb_b = rgb_b * (1.0 - bib_m[..., None]) + bib * bib_m[..., None]

    rgb_b = np.clip(rgb_b * (0.90 + 0.18 * fur_h[..., None]), 0.0, 1.0)
    img_b = make_image(f'{cat_id}_body_albedo', np.concatenate([rgb_b, np.ones((h, w, 1), dtype=np.float32)], axis=-1))
    body_mat = pbr_mat(f'mat_{cat_id}_body_coat', '#55443a', roughness=0.84, sheen=0.72,
                       base_img=img_b, normal_img=nrm, normal_strength=0.28)

    # 2. Head coat (with soft muzzle pads, blaze / forehead 'M' painted smoothly into fur!)
    # Note: in head mesh, Blender -Y is front face -> low v (~0.1..0.35) is muzzle/face!
    muzzle_m = np.exp(-(((xs - 0.5) / 0.24) ** 2 + ((ys - 0.16) / 0.13) ** 2))
    if cat_id == 'nisya':
        base = hex_srgb_np('#2e231f')
        ginger = hex_srgb_np('#a8603a')
        cheek_tan = hex_srgb_np('#9b684b')
        # Soft asymmetric ginger tortoiseshell blaze over left-upper cheek & ear
        blaze = np.exp(-(((xs - 0.30) / 0.18) ** 2 + ((ys - 0.34) / 0.18) ** 2))
        mottle = np.clip((fbm_noise(w, h, 4, 4, octaves=3, seed=66) - 0.52) * 3.2, 0.0, 1.0)
        rgb_h = base[None, None, :] * (1.0 - 0.65 * mottle[..., None]) + ginger[None, None, :] * (0.65 * mottle[..., None])
        rgb_h = rgb_h * (1.0 - 0.85 * blaze[..., None]) + ginger[None, None, :] * (0.85 * blaze[..., None])
        rgb_h = rgb_h * (1.0 - 0.85 * muzzle_m[..., None]) + cheek_tan[None, None, :] * (0.85 * muzzle_m[..., None])
    else:
        agouti = hex_srgb_np('#7d6c5d')
        stripe = hex_srgb_np('#2b221d')
        cream = hex_srgb_np('#c4ae90')
        # Tabby forehead 'M' lines & cheek eyeliner stripes painted softly in fur!
        m_env = np.exp(-(((xs - 0.5) / 0.24) ** 2 + ((ys - 0.42) / 0.13) ** 2))
        m_lines = np.clip(np.cos((xs - 0.5) * 42.0) * 0.65 + 0.35, 0.0, 1.0) * m_env
        cheek_stripes = np.clip(np.sin(ys * 34.0) * 0.5 + 0.3, 0.0, 1.0) * np.exp(-((ys - 0.32) / 0.18) ** 2) * (1.0 - np.exp(-((xs - 0.5) / 0.22) ** 2))
        sm = np.clip(m_lines + 0.55 * cheek_stripes, 0.0, 1.0)
        rgb_h = agouti[None, None, :] * (1.0 - sm[..., None]) + stripe[None, None, :] * sm[..., None]
        rgb_h = rgb_h * (1.0 - 0.90 * muzzle_m[..., None]) + cream[None, None, :] * (0.90 * muzzle_m[..., None])

    rgb_h = np.clip(rgb_h * (0.90 + 0.18 * fur_h[..., None]), 0.0, 1.0)
    img_h = make_image(f'{cat_id}_head_albedo', np.concatenate([rgb_h, np.ones((h, w, 1), dtype=np.float32)], axis=-1))
    head_mat = pbr_mat(f'mat_{cat_id}_head_coat', '#55443a', roughness=0.84, sheen=0.75,
                       base_img=img_h, normal_img=nrm, normal_strength=0.26)

    return body_mat, head_mat


def _build_quilted_bolster(parent: bpy.types.Object, name: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Continuous smooth oval sherpa bolster ring with subtle cozy tufted quilting."""
    bm = bmesh.new()
    n_ring, n_tube = 64, 24
    grid = []
    for i in range(n_ring):
        theta = (i / n_ring) * math.pi * 2.0
        # Gentle 10-pleat plush quilting (only 6% modulation — seamless continuous cushion!)
        pleat = 1.0 + 0.055 * math.sin(theta * 10.0)
        cx = math.cos(theta) * 0.455
        cz = math.sin(theta) * 0.335
        # Outward normal of ellipse in XZ
        nx_dir, nz_dir = math.cos(theta), math.sin(theta)
        row = []
        for j in range(n_tube):
            phi = (j / n_tube) * math.pi * 2.0
            r_horiz = 0.092 * pleat
            r_vert = 0.068 * pleat
            px = cx + nx_dir * math.cos(phi) * r_horiz
            pz = cz + nz_dir * math.cos(phi) * r_horiz
            py = 0.115 + math.sin(phi) * r_vert
            row.append(bm.verts.new(Vector((px, -pz, py))))
        grid.append(row)
    for i in range(n_ring):
        inext = (i + 1) % n_ring
        for j in range(n_tube):
            jnext = (j + 1) % n_tube
            bm.faces.new((grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def _build_sculpted_torso(parent: bpy.types.Object, name: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Single seamless organic curled cat loaf sculpted from a high-res quad-sphere."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=15, use_grid_fill=True)
    for v in bm.verts:
        n = v.co.normalized()
        # Base loaf dimensions in Three.js space (tx, ty, tz)
        tx = n.x * 0.34
        ty = n.z * 0.195
        tz = -n.y * 0.245
        # Flatten underside softly where cat rests on cushion
        if ty < -0.06:
            ty = -0.06 + (ty + 0.06) * 0.32
        # Gentle curl of spine: keep front (-X) tucked back behind head so both cat eyes stay 100% clear!
        curl_z = -0.020 * (tx / 0.34)
        haunch_lift = 0.028 * _gauss(tx - 0.14, ty - 0.08, tz, 0.18, 0.18, 0.22)
        shoulder_taper = 0.82 if tx < -0.14 else 1.0 - 0.18 * max(0.0, (-tx - 0.02) / 0.12)
        tx_out = tx * 0.96 + 0.125
        ty_out = ty * shoulder_taper + 0.102 + haunch_lift
        tz_out = tz * shoulder_taper - 0.038 + curl_z
        v.co = Vector((tx_out, -tz_out, ty_out))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _spherical_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def _build_sculpted_head(parent: bpy.types.Object, name: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Single seamless sculpted feline head with organic cheeks, brow, chin & whisker pads."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=15, use_grid_fill=True)
    for v in bm.verts:
        n = v.co.normalized()
        # Three.js head space: +Z is face front, +Y is top of head, +-X are cheeks
        tx = n.x * 0.168
        ty = n.z * 0.142
        tz = -n.y * 0.148
        # Plump lower cheek jowls (+-X, slight -Y)
        jowl = 0.024 * (_gauss(tx - 0.11, ty + 0.03, tz - 0.02, 0.08, 0.07, 0.09) +
                        _gauss(tx + 0.11, ty + 0.03, tz - 0.02, 0.08, 0.07, 0.09))
        tx += math.copysign(jowl, tx)
        # Forward muzzle & plump peanut whisker pads (+Z, lower face)
        peanut = 0.032 * (_gauss(tx - 0.036, ty + 0.042, tz - 0.11, 0.042, 0.035, 0.05) +
                          _gauss(tx + 0.036, ty + 0.042, tz - 0.11, 0.042, 0.035, 0.05))
        nose_bridge = 0.018 * _gauss(tx, ty - 0.005, tz - 0.11, 0.034, 0.045, 0.05)
        # Gentle concave eye sockets so glossy eyeballs sit naturally inside the face!
        eye_socket = -0.016 * (_gauss(tx - 0.065, ty - 0.018, tz - 0.11, 0.038, 0.032, 0.05) +
                               _gauss(tx + 0.065, ty - 0.018, tz - 0.11, 0.038, 0.032, 0.05))
        tz += peanut + nose_bridge + eye_socket
        ty += 0.010
        v.co = Vector((tx, -tz, ty))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _spherical_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def _add_smooth_ear(parent: bpy.types.Object, name: str, pos: tuple[float, float, float],
                    rot: tuple[float, float, float], fur_mat: bpy.types.Material,
                    inner_mat: bpy.types.Material) -> None:
    """Velvety rounded feline ear pinna sculpted from a smooth dome."""
    ear_grp = make_anchor(name, parent, pos, rot)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=11, use_grid_fill=True)
    for v in bm.verts:
        n = v.co.normalized()
        # Map upper hemisphere smoothly to rounded cat ear cone, lower hemisphere to base anchor
        h = max(0.0, n.z)  # [0..1] height toward ear tip
        base_tuck = min(0.0, n.z) * 0.025
        # Smooth parabolic rounded ear silhouette (zero flat top!)
        width = 0.068 * ((1.0 - h ** 1.55) ** 0.65)
        depth = 0.036 * ((1.0 - h ** 1.4) ** 0.70)
        ex = n.x * width
        ey = n.y * depth
        # Gentle scoop on front (-Y in Blender = +Z in Three.js)
        if n.y < 0.0:
            ey += 0.014 * (1.0 - abs(n.x)) * math.sin(h * math.pi)
        ez = h * 0.145 + base_tuck
        v.co = Vector((ex, ey, ez))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _spherical_uv(mesh)
    obj = bpy.data.objects.new(f'{name}_pinna', mesh)
    link_obj(obj, ear_grp)
    finalize_mesh(obj, fur_mat, smooth=True, auto_uv=False)

    # Soft pink inner ear hollow
    add_ellipsoid(ear_grp, f'{name}_concha', (0.0, 0.052, 0.013), (0.033, 0.048, 0.010), inner_mat, subdivisions=3, rot=(-0.08, 0.0, 0.0))


def _build_cat_parts(cat_id: str, side: int) -> dict[str, bpy.types.Object]:
    body_mat, head_mat = _make_cat_coat_mats(cat_id)
    paw_hex = '#9c6b4e' if cat_id == 'nisya' else '#c4ae90'
    mat_paw = pbr_mat(f'mat_{cat_id}_paw_fur', paw_hex, roughness=0.86, sheen=0.75)
    mat_inner_ear = pbr_mat(f'mat_{cat_id}_ear_pink', '#c4867e', roughness=0.74, sheen=0.45)
    mat_nose = pbr_mat(f'mat_{cat_id}_nose', '#7a4944' if cat_id == 'nisya' else '#b06d63', roughness=0.38, coat=0.35)
    mat_eye_iris = pbr_mat(
        f'mat_{cat_id}_iris',
        '#df9f38' if cat_id == 'nisya' else '#88ba56',
        roughness=0.06,
        coat=1.0,
        coat_roughness=0.02,
        emission='#d99a34' if cat_id == 'nisya' else '#7db54c',
        emission_strength=0.32,
    )
    mat_pupil = pbr_mat(f'mat_{cat_id}_pupil', '#110e10', roughness=0.08, coat=0.95)
    mat_sparkle = pbr_mat(f'mat_{cat_id}_sparkle', '#ffffff', roughness=0.04, emission='#ffffff', emission_strength=2.5)
    mat_whisker = pbr_mat(f'mat_{cat_id}_whisker', '#f0e5d3', roughness=0.35)
    mat_tip = pbr_mat(f'mat_{cat_id}_tailtip', '#a8603a' if cat_id == 'nisya' else '#2b221d', roughness=0.84, sheen=0.7)

    # 1. PERCH
    perch = make_anchor(f'{cat_id}_perch')
    mat_clamp = pbr_mat('mat_perch_steel', '#23252a', roughness=0.42, metallic=0.65)
    mat_brass = pbr_mat('mat_perch_brass', '#c79b56', roughness=0.28, metallic=0.88)
    mat_outer_bed = fabric_mat('mat_perch_canvas', '#5d626e', '#4c505b', roughness=0.88, weave_freq=56, seed=41)
    mat_sherpa = fabric_mat('mat_perch_sherpa', '#aca59a', '#c4bdb1', roughness=0.94, weave_freq=48, seed=93, uv_scale=(3.0, 3.0))

    # Perch center is 0.18 beyond the tabletop edge and 0.37 above its center.
    # The C-clamp spine goes outside the slab, with jaws above and below it.
    add_beveled_box(perch, f'{cat_id}_clamp_spine', (-side*.124, -.37, 0),
                    (.074, .256, .18), mat_clamp, bevel=.015)
    for y in (-.475, -.266):
        add_beveled_box(perch, f'{cat_id}_clamp_jaw', (-side*.224, y, 0),
                        (.265, .042, .18), mat_clamp, bevel=.010)
    add_cyl(perch, f'{cat_id}_clamp_screw', (-side*.271, -.499, 0), .022, .090, mat_brass)
    add_cyl(perch, f'{cat_id}_clamp_knob', (-side*.271, -.552, 0), .044, .025, mat_brass, bevel=.006)
    add_tube(perch, f'{cat_id}_perch_arm', [
        (-side*.121, -.276, 0), (-side*.088, -.207, 0),
        (0, -.125, 0), (side*.055, -.085, 0),
    ], radius=.035, mat=mat_clamp)
    add_ellipsoid(perch, f'{cat_id}_bed_shell', (0.0, 0.015, 0.0), (0.57, 0.12, 0.43), mat_outer_bed, subdivisions=3)
    add_ellipsoid(perch, f'{cat_id}_bed_pillow', (0.0, 0.072, 0.0), (0.47, 0.082, 0.34), mat_sherpa, subdivisions=3)
    _build_quilted_bolster(perch, f'{cat_id}_bolster_ring', mat_sherpa)

    # 2. SEAMLESS SCULPTED BODY + TUCKED PAWS
    body = make_anchor(f'{cat_id}_body')
    _build_sculpted_torso(body, f'{cat_id}_torso', body_mat)
    for psign in (-1, 1):
        px = -0.15 + psign * 0.065
        pz = 0.195
        add_ellipsoid(body, f'{cat_id}_paw_{psign}', (px, 0.004, pz), (0.056, 0.036, 0.058), mat_paw, subdivisions=3)
        for toe in (-1, 0, 1):
            add_ellipsoid(body, f'{cat_id}_toe_{psign}_{toe}', (px + toe * 0.017, -0.002, pz + 0.046),
                          (0.016, 0.022, 0.020), mat_paw, subdivisions=2)

    # 3. SEAMLESS SCULPTED HEAD + CLEAN EXPRESSIVE EYES & EARS
    head = make_anchor(f'{cat_id}_head')
    _build_sculpted_head(head, f'{cat_id}_skull', head_mat)
    add_ellipsoid(head, f'{cat_id}_nose', (0.0, -0.028, 0.182), (0.024, 0.016, 0.018), mat_nose, subdivisions=3)

    for esign in (-1, 1):
        ex = esign * 0.064
        # Clean glossy eyeball + dark vertical feline slit pupil + curved upper eyelinerlash tube + catchlight!
        add_ellipsoid(head, f'{cat_id}_iris_{esign}', (ex, 0.017, 0.136), (0.032, 0.029, 0.022), mat_eye_iris, subdivisions=3, rot=(0.0, esign * 0.24, -esign * 0.08))
        add_ellipsoid(head, f'{cat_id}_pupil_{esign}', (ex * 1.01, 0.016, 0.151), (0.0085, 0.023, 0.009), mat_pupil, subdivisions=2, rot=(0.0, esign * 0.24, 0.0))
        add_tube(
            head,
            f'{cat_id}_eyeliner_{esign}',
            [
                (ex - esign * 0.030, 0.018, 0.146),
                (ex, 0.039, 0.150),
                (ex + esign * 0.032, 0.019, 0.134),
            ],
            radius=0.0055,
            mat=mat_pupil,
            taper_end=0.65,
        )
        add_ellipsoid(head, f'{cat_id}_sparkle_{esign}', (ex - 0.009, 0.025, 0.156), (0.0055, 0.0055, 0.004), mat_sparkle, subdivisions=2)
        _add_smooth_ear(head, f'{cat_id}_ear_{esign}', (esign * 0.090, 0.095, -0.010),
                        (0.12, esign * 0.16, -esign * 0.28), head_mat, mat_inner_ear)

    for wsign in (-1, 1):
        for wi in range(3):
            wy = -0.036 - wi * 0.011
            wz = 0.146 - wi * 0.005
            add_tube(
                head,
                f'{cat_id}_whisker_{wsign}_{wi}',
                [
                    (wsign * 0.048, wy, wz),
                    (wsign * 0.122, wy + 0.003, wz + 0.010),
                    (wsign * 0.198, wy - 0.010 - wi * 0.012, wz - 0.008),
                ],
                radius=0.0028,
                mat=mat_whisker,
                taper_end=0.20,
            )

    # 4. TAIL
    tail = make_anchor(f'{cat_id}_tail')
    add_tube(
        tail,
        f'{cat_id}_tail_plush',
        [(0.0, 0.0, 0.0), (0.035, -0.035, 0.19), (-0.14, -0.052, 0.31), (-0.39, -0.048, 0.30)],
        radius=0.050,
        mat=body_mat,
        taper_end=0.72,
        curve_res=22,
    )
    add_ellipsoid(tail, f'{cat_id}_tail_tip', (-0.405, -0.048, 0.298), (0.042, 0.036, 0.036), mat_tip, subdivisions=2)

    return {'perch': perch, 'body': body, 'head': head, 'tail': tail}


def build_all_cats() -> dict[str, dict[str, bpy.types.Object]]:
    return {
        'nisya': _build_cat_parts('nisya', side=-1),
        'mars': _build_cat_parts('mars', side=1),
    }
