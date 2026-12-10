"""Lounge zone (media console, OLED TV, sculpted PS5 & DualSense, plush bouclé sofa, coffee table)
and wall features (pinboard frame & 3D pins/yarn, SKÅDIS pegboard film gear, concave skateboard & snowboard)."""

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
    wood_mat,
)


# ---------------------------------------------------------------------------
# Lounge & Media Zone
# ---------------------------------------------------------------------------

def build_nas(media: bpy.types.Object) -> None:
    """Four-bay homelab NAS between the cabinet and the back wall."""
    nas = make_anchor('nas_unit', media, (1.90, .361, -.83))
    mat_nas_body = pbr_mat('mat_nas_shell', '#1c1e23', roughness=0.44, metallic=0.35)
    mat_nas_bay = pbr_mat('mat_nas_sled', '#383d42', roughness=0.52, metallic=0.45)
    mat_led_green = pbr_mat('mat_led_green', '#7df595', roughness=0.2, emission='#62ff84', emission_strength=3.2)
    mat_led_blue = pbr_mat('mat_led_cyan', '#6ec8ff', roughness=0.2, emission='#5cc2ff', emission_strength=2.8)
    add_beveled_box(nas, 'nas_chassis', (0.0, 0.0, 0.0), (0.63, 0.64, 0.65), mat_nas_body, bevel=0.022, segments=3)
    add_beveled_box(nas, 'nas_recess', (-0.02, -0.01, 0.318), (0.56, 0.54, 0.022), pbr_mat('mat_nas_dark', '#121417', roughness=0.6), bevel=0.006)
    for i in range(4):
        bx = -0.215 + i * 0.132
        add_beveled_box(nas, f'nas_sled_{i}', (bx, -0.01, 0.326), (0.114, 0.50, 0.028), mat_nas_bay, bevel=0.006)
        add_beveled_box(nas, f'nas_latch_{i}', (bx, -0.14, 0.340), (0.086, 0.14, 0.014), mat_nas_body, bevel=0.004)
        add_beveled_box(nas, f'nas_led_{i}', (bx, 0.185, 0.341), (0.038, 0.014, 0.008), mat_led_green, bevel=0.002)
    # Right bezel strip with power button & USB copy port
    add_cyl(nas, 'nas_pwr_btn', (0.265, 0.16, 0.328), 0.016, 0.012, mat_led_blue, rot=(math.pi / 2, 0.0, 0.0))
    add_beveled_box(nas, 'nas_usb_port', (0.265, -0.18, 0.328), (0.020, 0.048, 0.012), pbr_mat('mat_nas_usb', '#1e2025', roughness=.48, metallic=.55), bevel=.002)


def build_media_console() -> bpy.types.Object:
    """Mid-century walnut media credenza with books & vinyl sleeves at (1.23, 0, -2.20)."""
    media = make_anchor('media_console')
    mat_walnut = wood_mat('mat_media_walnut', '#68432b', '#9c6c4a', roughness=0.38, coat=0.26, seed=15, uv_scale=(0.45, 0.45))
    mat_ink = pbr_mat('mat_media_legs', '#1d1f24', roughness=0.48, metallic=0.55)
    mat_pages = pbr_mat('mat_media_pages', '#ece3cf', roughness=0.82)

    # Matte-black sled legs
    for sx in (-1.72, 1.72):
        add_beveled_box(media, f'media_leg_bot_{sx:.2f}', (sx, 0.055, 0.0), (0.14, 0.07, 0.82), mat_ink, bevel=0.012)
        for sz in (-0.36, 0.36):
            add_beveled_box(media, f'media_leg_post_{sx:.2f}_{sz:.2f}', (sx, 0.20, sz), (0.12, 0.26, 0.10), mat_ink, bevel=0.010)

    # Top & bottom beveled walnut slabs + vertical compartment dividers + subtle back lip
    add_beveled_box(media, 'media_top', (0.0, 0.85, 0.0), (4.08, 0.14, 0.94), mat_walnut, bevel=0.020, segments=3)
    add_beveled_box(media, 'media_bot', (0.0, 0.36, 0.0), (4.08, 0.11, 0.94), mat_walnut, bevel=0.018, segments=3)
    for dx in (-1.95, -0.52, 0.62, 1.95):
        add_beveled_box(media, f'media_div_{dx:.2f}', (dx, 0.605, 0.0), (0.095, 0.42, 0.90), mat_walnut, bevel=0.010)

    # Curated row of hardcover books in left bay + leaning book + horizontal stack in center bay
    book_colors = ['#d8cdad', '#23262d', '#a83b35', '#355263', '#c88b55', '#e2d8be', '#2b3d34', '#9a3833', '#434854']
    book_mats = [pbr_mat(f'mat_book_{i}', c, roughness=0.62) for i, c in enumerate(book_colors)]
    rng = np.random.default_rng(91)
    bx = -1.80
    for i in range(9):
        bw = float(rng.uniform(0.068, 0.105))
        bh = float(rng.uniform(0.28, 0.35))
        bd = float(rng.uniform(0.44, 0.52))
        bx += bw * 0.5 + 0.008
        add_beveled_box(media, f'media_book_{i}', (bx, 0.415 + bh * 0.5, 0.14), (bw, bh, bd), book_mats[i], bevel=0.006)
        add_beveled_box(media, f'media_pages_{i}', (bx, 0.415 + bh * 0.5, 0.132), (bw * 0.78, bh * 0.94, bd * 0.94), mat_pages, bevel=0.002)
        bx += bw * 0.5
    # Horizontal stack of 2 large art monographs in center bay
    add_beveled_box(media, 'media_artbook_1', (0.05, 0.445, 0.12), (0.64, 0.058, 0.48), book_mats[3], bevel=0.007, rot=(0.0, 0.06, 0.0))
    add_beveled_box(media, 'media_artbook_2', (0.04, 0.502, 0.13), (0.58, 0.052, 0.44), book_mats[0], bevel=0.007, rot=(0.0, -0.05, 0.0))
    # Two PS5 game cases in right bay
    mat_ps_case = pbr_mat('mat_ps5_case', '#1d5bbf', roughness=0.25, coat=0.5)
    for gi in range(3):
        add_beveled_box(media, f'ps5_game_{gi}', (0.86 + gi * 0.048, 0.57, 0.16), (0.036, 0.31, 0.42), mat_ps_case, bevel=0.004)

    build_nas(media)
    return media


def build_tv() -> bpy.types.Object:
    """Razor-thin OLED TV at (-0.30, 1.99, 0) on media_console (screen plane at z = +0.075 kept clear)."""
    tv = make_anchor('tv')
    mat_bezel = pbr_mat('mat_tv_frame', '#181a1f', roughness=0.34, metallic=0.65)
    mat_panel = pbr_mat('mat_tv_glass', '#0d1015', roughness=0.10, coat=0.85)
    mat_stand = pbr_mat('mat_tv_stand', '#2a2d34', roughness=0.32, metallic=0.78)
    mat_led = pbr_mat('mat_tv_standby_led', '#ff4d42', roughness=0.2, emission='#ff463b', emission_strength=2.5)

    # Ultra-slim OLED panel + lower electronics housing on the rear
    add_beveled_box(tv, 'tv_oled_blade', (0.0, 0.0, 0.015), (2.69, 1.55, 0.042), mat_bezel, bevel=0.010, segments=3)
    add_beveled_box(tv, 'tv_rear_box', (0.0, -0.22, -0.045), (1.92, 0.96, 0.085), mat_bezel, bevel=0.016)
    add_beveled_box(tv, 'tv_front_glass', (0.0, 0.008, 0.040), (2.61, 1.47, 0.010), mat_panel, bevel=0.004)
    add_beveled_box(tv, 'tv_chin_sensor', (0.0, -0.782, 0.032), (0.22, 0.022, 0.024), mat_bezel, bevel=0.004)
    add_ellipsoid(tv, 'tv_pwr_led', (0.07, -0.782, 0.046), (0.007, 0.007, 0.005), mat_led, subdivisions=1)

    # Twin sculpted metallic V-stands reaching down to media_console top (y = -1.07 + 0.15 = -0.92)
    for sx in (-0.78, 0.78):
        add_beveled_box(tv, f'tv_neck_{sx:.2f}', (sx, -0.89, 0.0), (0.095, 0.30, 0.11), mat_stand, bevel=0.010)
        add_beveled_box(tv, f'tv_foot_{sx:.2f}', (sx, -1.055, 0.02), (0.11, 0.032, 0.52), mat_stand, bevel=0.008)

    return tv


def build_ps5() -> bpy.types.Object:
    """Sculpted PlayStation 5 with flared organic white faceplates, curved glossy spine, and blue LED vents."""
    ps = make_anchor('ps5')
    mat_white = pbr_mat('mat_ps5_white', '#e8e6dc', roughness=0.32, coat=0.18)
    mat_gloss = pbr_mat('mat_ps5_core', '#101216', roughness=0.08, coat=0.95)
    mat_base = pbr_mat('mat_ps5_stand', '#1b1d22', roughness=0.55)
    mat_blue = pbr_mat('mat_ps5_led', '#4da6ff', roughness=0.2, emission='#3b9dff', emission_strength=3.8)

    # Circular matte-black stand at bottom (y = -0.45)
    add_cyl(ps, 'ps5_stand', (0.0, -0.445, 0.0), 0.145, 0.032, mat_base, verts=32, bevel=0.006)

    # Glossy curved black center tower + glowing blue accent strips along front/top inner vents
    add_beveled_box(ps, 'ps5_core', (0.0, 0.0, 0.0), (0.145, 0.88, 0.38), mat_gloss, bevel=0.038, segments=4)
    for sign in (-1, 1):
        add_tube(
            ps,
            f'ps5_led_strip_{sign}',
            [(sign * 0.076, -0.10, 0.185), (sign * 0.080, 0.22, 0.192), (sign * 0.084, 0.42, 0.165)],
            radius=0.0055,
            mat=mat_blue,
        )

    # Sculpted curved white side faceplates flaring outward at top collar!
    for sign in (-1, 1):
        bm = bmesh.new()
        ny_steps, nz_steps = 12, 10
        grid = []
        for j in range(ny_steps + 1):
            v = j / ny_steps  # 0 bottom (-0.44) -> 1 top (+0.48)
            py = -0.44 + v * 0.92
            # Signature PS5 top collar flare + subtle S-wave
            flare = 0.018 * (v ** 2.4) + 0.006 * math.sin(v * math.pi * 1.5)
            row = []
            for i in range(nz_steps + 1):
                u = (i / nz_steps) * 2.0 - 1.0  # -1 rear -> +1 front
                # Curved top corners (front sweeps slightly higher at tip!)
                top_sweep = 0.035 * (u * 0.5 + 0.5) * (v ** 3)
                pz = u * (0.225 + 0.015 * v)
                # Disc-drive bulge on right (+X) lower half
                disc_bulge = 0.0
                if sign == 1 and v < 0.58:
                    disc_bulge = 0.028 * math.sin((v / 0.58) * math.pi) * math.cos(u * math.pi * 0.45)
                arch = -0.012 * (u ** 2)
                px = sign * (0.088 + flare + arch + disc_bulge)
                row.append(bm.verts.new(Vector((px, -pz, py + top_sweep))))
            grid.append(row)
        for j in range(ny_steps):
            for i in range(nz_steps):
                v00, v10, v11, v01 = grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]
                if sign == 1:
                    bm.faces.new((v00, v10, v11, v01))
                else:
                    bm.faces.new((v00, v01, v11, v10))
        bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=0.018)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        mesh = bpy.data.meshes.new(f'ps5_plate_{sign}_mesh')
        bm.to_mesh(mesh)
        bm.free()
        _apply_auto_uv(mesh)
        plate_obj = bpy.data.objects.new(f'ps5_plate_{sign}', mesh)
        link_obj(plate_obj, ps)
        finalize_mesh(plate_obj, mat_white, smooth=True, auto_uv=False)

    # Disc slot on right bulge
    add_beveled_box(ps, 'ps5_disc_slot', (0.122, -0.14, 0.11), (0.008, 0.24, 0.008), mat_base, bevel=0.002)
    return ps


def build_dualsense() -> bpy.types.Object:
    """Ergonomic two-tone sculpted DualSense controller at (0.82, 0.99, 0.31) on media_console."""
    pad = make_anchor('dualsense')
    mat_white = pbr_mat('mat_ds_white', '#eae6dc', roughness=0.34, coat=0.18)
    mat_black = pbr_mat('mat_ds_black', '#1b1d22', roughness=0.48)
    mat_blue = pbr_mat('mat_ds_led', '#4da6ff', roughness=0.2, emission='#3b9dff', emission_strength=2.8)

    # Central bridge + black lower trim + touchpad + blue light-bar accents
    add_beveled_box(pad, 'ds_bridge', (0.0, 0.008, -0.015), (0.24, 0.062, 0.145), mat_white, bevel=0.024, segments=3)
    add_beveled_box(pad, 'ds_lower_black', (0.0, -0.006, 0.025), (0.21, 0.052, 0.105), mat_black, bevel=0.018, segments=3)
    add_beveled_box(pad, 'ds_touchpad', (0.0, 0.042, -0.028), (0.115, 0.012, 0.078), mat_white, bevel=0.004)
    for sign in (-1, 1):
        add_beveled_box(pad, f'ds_led_{sign}', (sign * 0.062, 0.040, -0.028), (0.006, 0.010, 0.072), mat_blue, bevel=0.002)
        # Ergonomic contoured dual grips
        add_ellipsoid(pad, f'ds_grip_{sign}', (sign * 0.135, -0.004, 0.048), (0.058, 0.044, 0.118), mat_white, subdivisions=3, rot=(-0.18, sign * 0.24, -sign * 0.15))
        add_ellipsoid(pad, f'ds_grip_trim_{sign}', (sign * 0.118, -0.016, 0.065), (0.044, 0.036, 0.092), mat_black, subdivisions=2, rot=(-0.18, sign * 0.24, 0.0))
        # Analog thumbsticks
        add_cyl(pad, f'ds_stick_stem_{sign}', (sign * 0.052, 0.034, 0.028), 0.012, 0.026, mat_black)
        add_cyl(pad, f'ds_stick_cap_{sign}', (sign * 0.052, 0.048, 0.028), 0.024, 0.010, mat_black, bevel=0.004)
    # D-pad & action buttons
    add_beveled_box(pad, 'ds_dpad_h', (-0.115, 0.036, -0.022), (0.046, 0.012, 0.016), mat_white, bevel=0.003)
    add_beveled_box(pad, 'ds_dpad_v', (-0.115, 0.036, -0.022), (0.016, 0.012, 0.046), mat_white, bevel=0.003)
    for bx, bz in [(0.115, -0.042), (0.115, -0.002), (0.095, -0.022), (0.135, -0.022)]:
        add_cyl(pad, f'ds_btn_{bx:.3f}_{bz:.3f}', (bx, 0.036, bz), 0.009, 0.012, mat_white, bevel=0.003)
    return pad


def _add_puffed_cushion(parent: bpy.types.Object, name: str, pos: tuple[float, float, float],
                        size: tuple[float, float, float], mat: bpy.types.Material,
                        rot: tuple[float, float, float] = (0.0, 0.0, 0.0), puff: float = 0.16) -> bpy.types.Object:
    """Create an organic soft upholstered cushion with crowned center & pinched seams."""
    wx, hy, dz = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=7, use_grid_fill=True)
    for v in bm.verts:
        # Normalized [-1, 1]^3 in Blender Z-up (x=wx, y=dz, z=hy)
        ux, uy, uz = v.co.x * 2.0, v.co.y * 2.0, v.co.z * 2.0
        # Soft superellipsoid roundness + pillowed crown on faces
        r2_xy = min(1.0, (ux * ux + uy * uy) * 0.5)
        crown_z = 1.0 + puff * (1.0 - r2_xy)
        crown_xy = 1.0 + (puff * 0.45) * (1.0 - uz * uz) * (1.0 - 0.35 * (ux * ux * uy * uy))
        # Subtle corner rounding so cube corners become plush pillow seams
        edge_round = 1.0 - 0.09 * (ux * ux * uy * uy + uy * uy * uz * uz + ux * ux * uz * uz)
        px = ux * 0.5 * wx * crown_xy * edge_round
        py = uy * 0.5 * dz * crown_xy * edge_round
        pz = uz * 0.5 * hy * crown_z * edge_round
        v.co = Vector((px, py, pz))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent, pos=pos, rot=rot)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def build_sofa() -> bpy.types.Object:
    """Plush 3-seat mid-century teal bouclé sofa with throw pillows & draped knit blanket."""
    sofa = make_anchor('sofa')
    mat_frame = fabric_mat('mat_sofa_base', '#31484a', '#3f5a5c', roughness=0.88, weave_freq=56, seed=31, uv_scale=(2.2, 2.2))
    mat_cush = fabric_mat('mat_sofa_cushion', '#4d696b', '#607e80', roughness=0.86, weave_freq=52, seed=37, uv_scale=(2.2, 2.2))
    mat_walnut = wood_mat('mat_sofa_legs', '#5c3b26', '#8a5d3f', roughness=0.40, coat=0.22, seed=49)
    mat_pillow_terra = fabric_mat('mat_pillow_terra', '#bf7c52', '#d4936a', roughness=0.88, weave_freq=44, seed=64)
    mat_pillow_oat = fabric_mat('mat_pillow_oat', '#dcd0b8', '#ece2ce', roughness=0.90, weave_freq=40, seed=68)
    mat_throw = fabric_mat('mat_knit_throw', '#d8cab0', '#bfb094', roughness=0.93, weave_freq=28, seed=72, uv_scale=(3.0, 3.0))

    # Solid walnut plinth rail & 4 tapered splayed mid-century legs
    add_beveled_box(sofa, 'sofa_plinth', (0.0, 0.14, 0.0), (2.96, 0.055, 1.14), mat_walnut, bevel=0.010)
    for sx in (-1.34, 1.34):
        for sz in (-0.44, 0.44):
            add_cyl(sofa, f'sofa_leg_{sx:.2f}_{sz:.2f}', (sx, 0.07, sz), 0.036, 0.15, mat_walnut, r_top=0.052, rot=(sz * 0.18, 0.0, -sx * 0.06))

    # Upholstered lower deck, tailored angled backrest (z = +0.48), and rounded armrests
    add_beveled_box(sofa, 'sofa_deck', (0.0, 0.285, -0.02), (3.02, 0.25, 1.18), mat_frame, bevel=0.045, segments=4)
    add_beveled_box(sofa, 'sofa_back_frame', (0.0, 0.71, 0.48), (2.98, 0.66, 0.24), mat_frame, bevel=0.055, segments=4, rot=(0.095, 0.0, 0.0))

    for sign, sx in [(-1, -1.35), (1, 1.35)]:
        add_beveled_box(sofa, f'sofa_arm_{sign}', (sx, 0.58, -0.03), (0.33, 0.44, 1.14), mat_frame, bevel=0.055, segments=4)
        _add_puffed_cushion(sofa, f'sofa_arm_pad_{sign}', (sx - sign * 0.02, 0.80, -0.04), (0.28, 0.09, 1.04), mat_cush, puff=0.18)

    # 3 plush puffed seat cushions & 3 angled tufted back cushions
    for idx, cx in enumerate([-0.79, 0.0, 0.79]):
        _add_puffed_cushion(sofa, f'sofa_seat_{idx}', (cx, 0.475, -0.15), (0.78, 0.18, 0.80), mat_cush, puff=0.20)
        _add_puffed_cushion(sofa, f'sofa_back_cush_{idx}', (cx, 0.77, 0.28), (0.77, 0.52, 0.21), mat_cush, rot=(0.14, 0.0, 0.0), puff=0.22)

    # 2 plump pinched accent throw pillows
    _add_puffed_cushion(sofa, 'sofa_pillow_L', (-0.94, 0.73, 0.02), (0.40, 0.36, 0.16), mat_pillow_terra, rot=(0.12, 0.26, -0.20), puff=0.28)
    _add_puffed_cushion(sofa, 'sofa_pillow_R', (0.91, 0.72, 0.04), (0.37, 0.34, 0.16), mat_pillow_oat, rot=(0.10, -0.24, 0.16), puff=0.28)

    # Cozy chunky-knit throw blanket draped over right armrest & cascading down side!
    add_beveled_box(sofa, 'throw_top', (1.36, 0.855, -0.08), (0.38, 0.038, 0.56), mat_throw, bevel=0.016, segments=3, rot=(0.0, 0.06, -0.05))
    add_beveled_box(sofa, 'throw_drape_out', (1.535, 0.58, -0.08), (0.042, 0.54, 0.52), mat_throw, bevel=0.016, segments=3, rot=(0.02, 0.04, 0.04))

    return sofa


def build_coffee_table() -> bpy.types.Object:
    """Mid-century walnut coffee table at (0.93, 0, 0.50) with lower slatted shelf & tray."""
    table = make_anchor('coffee_table')
    mat_walnut = wood_mat('mat_ctable_walnut', '#6f482e', '#ab7954', roughness=0.35, coat=0.30, seed=53, uv_scale=(0.5, 0.5))
    mat_legs = pbr_mat('mat_ctable_legs', '#1f2126', roughness=0.45, metallic=0.55)
    mat_tray = pbr_mat('mat_ctable_tray', '#dfd7c7', roughness=0.55)
    mat_book = pbr_mat('mat_ctable_book', '#2b404f', roughness=0.58)
    mat_pages = pbr_mat('mat_ctable_pages', '#efe6d4', roughness=0.82)

    # 4 tapered splayed legs + lower slatted magazine shelf
    for sx in (-0.76, 0.76):
        for sz in (-0.33, 0.33):
            add_cyl(table, f'ctable_leg_{sx:.2f}_{sz:.2f}', (sx, 0.24, sz), 0.032, 0.48, mat_legs, r_top=0.045, rot=(sz * 0.08, 0.0, -sx * 0.04))
    for slat in range(5):
        sz = -0.24 + slat * 0.12
        add_beveled_box(table, f'ctable_slat_{slat}', (0.0, 0.18, sz), (1.48, 0.024, 0.065), mat_walnut, bevel=0.005)

    # Rounded bullnose solid walnut tabletop
    add_beveled_box(table, 'ctable_apron', (0.0, 0.455, 0.0), (1.74, 0.065, 0.82), mat_walnut, bevel=0.012)
    add_beveled_box(table, 'ctable_top', (0.0, 0.498, 0.0), (1.88, 0.062, 0.95), mat_walnut, bevel=0.026, segments=4)

    # Subtle cozy tabletop styling: hardcover design book + matte stoneware tray & remote
    add_beveled_box(table, 'ctable_book', (-0.42, 0.552, 0.04), (0.46, 0.046, 0.34), mat_book, bevel=0.006, rot=(0.0, 0.14, 0.0))
    add_beveled_box(table, 'ctable_book_p', (-0.42, 0.552, 0.04), (0.43, 0.038, 0.32), mat_pages, bevel=0.003, rot=(0.0, 0.14, 0.0))
    add_cyl(table, 'ctable_tray', (0.42, 0.540, -0.04), 0.19, 0.024, mat_tray, verts=32, bevel=0.008)
    add_beveled_box(table, 'ctable_remote', (0.40, 0.558, -0.03), (0.058, 0.016, 0.21), mat_legs, bevel=0.005, rot=(0.0, -0.28, 0.0))

    return table


# ---------------------------------------------------------------------------
# Wall Features: Pinboard, SKÅDIS Pegboard Film Gear, Skateboard & Snowboard
# ---------------------------------------------------------------------------

def _make_cork_mat() -> bpy.types.Material:
    w, h = 512, 512
    g1 = fbm_noise(w, h, 24, 24, octaves=4, seed=121)
    g2 = fbm_noise(w, h, 64, 64, octaves=2, seed=145)
    granules = np.clip(0.58 * g1 + 0.42 * g2, 0.0, 1.0)
    c0 = hex_srgb_np('#94683d')
    c1 = hex_srgb_np('#cfa16d')
    rgb = c0[None, None, :] * (1.0 - granules[..., None]) + c1[None, None, :] * granules[..., None]
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    albedo = make_image('cork_albedo', rgba, non_color=False)
    nrm = make_image('cork_normal', height_to_normal(granules, strength=2.8), non_color=True)
    return pbr_mat('mat_corkboard', '#bf905c', roughness=0.88, base_img=albedo, normal_img=nrm, normal_strength=0.55, uv_scale=(2.0, 2.0))


def build_pinboard_frame() -> bpy.types.Object:
    """Walnut shadow-box pinboard frame, bumped cork, 3D pushpins, and sagging red yarn strings."""
    pb = make_anchor('pinboard_frame')
    mat_walnut = wood_mat('mat_pin_walnut', '#523524', '#7e553c', roughness=0.40, coat=0.25, seed=81)
    mat_cork = _make_cork_mat()
    mat_paper = pbr_mat('mat_polaroid_paper', '#f7eedc', roughness=0.68)
    mat_pin_red = pbr_mat('mat_pushpin_red', '#b8322e', roughness=0.26, coat=0.5)
    mat_steel = pbr_mat('mat_pushpin_steel', '#d0d5da', roughness=0.20, metallic=0.92)
    mat_yarn = fabric_mat('mat_red_yarn', '#ad332e', '#8c2420', roughness=0.92, weave_freq=64, seed=99)

    # Mitered walnut outer frame bars + recessed bumped corkboard backing (kept behind z=+0.066!)
    add_beveled_box(pb, 'pb_cork_back', (0.0, 0.0, 0.0), (2.84, 2.22, 0.115), mat_cork, bevel=0.008)
    add_beveled_box(pb, 'pb_frame_top', (0.0, 1.115, 0.022), (2.96, 0.085, 0.145), mat_walnut, bevel=0.012)
    add_beveled_box(pb, 'pb_frame_bot', (0.0, -1.115, 0.022), (2.96, 0.085, 0.145), mat_walnut, bevel=0.012)
    add_beveled_box(pb, 'pb_frame_L', (-1.44, 0.0, 0.022), (0.085, 2.22, 0.145), mat_walnut, bevel=0.012)
    add_beveled_box(pb, 'pb_frame_R', (1.44, 0.0, 0.022), (0.085, 2.22, 0.145), mat_walnut, bevel=0.012)

    # Sculpted 3D pushpin helper (plastic hourglass head + steel pin shaft)
    def add_3d_pin(parent: bpy.types.Object, pname: str, px: float, py: float, pz: float) -> None:
        add_cyl(parent, f'{pname}_needle', (px, py, pz - 0.012), 0.005, 0.028, mat_steel, rot=(math.pi / 2, 0.0, 0.0))
        add_cyl(parent, f'{pname}_base', (px, py, pz + 0.006), 0.026, 0.012, mat_pin_red, bevel=0.004, rot=(math.pi / 2, 0.0, 0.0))
        add_cyl(parent, f'{pname}_waist', (px, py, pz + 0.018), 0.015, 0.018, mat_pin_red, rot=(math.pi / 2, 0.0, 0.0))
        add_cyl(parent, f'{pname}_cap', (px, py, pz + 0.030), 0.023, 0.011, mat_pin_red, bevel=0.004, rot=(math.pi / 2, 0.0, 0.0))

    # Polaroid cardstock backing (0, 0, 0.115, rotZ=0.045) — front kept <= z_local +0.018 so portrait at +0.021 stays clear!
    polaroid = make_anchor('pb_polaroid', pb, (0.0, 0.0, 0.115), (0.0, 0.0, 0.045))
    add_beveled_box(polaroid, 'pb_polaroid_card', (0.0, 0.0, 0.0), (1.07, 1.59, 0.032), mat_paper, bevel=0.006)
    add_3d_pin(polaroid, 'pb_pin_main', 0.028, 0.758, 0.022)

    # 8 social cards + sculpted pushpins + natural catenary red yarn strings!
    profiles = [
        ('#b7d8f6', -1.03, 0.77, 0.12),
        ('#d9d3e6', -0.97, 0.25, -0.08),
        ('#fac0c7', -1.06, -0.26, 0.12),
        ('#afdaec', -0.95, -0.79, -0.12),
        ('#adcdd8', 1.04, 0.78, -0.11),
        ('#ffb5a7', 0.95, 0.26, 0.10),
        ('#f8c3a9', 1.06, -0.26, -0.10),
        ('#dbc7fb', 0.99, -0.79, 0.10),
    ]
    for idx, (chex, cx, cy, tilt) in enumerate(profiles):
        cmat = pbr_mat(f'mat_pb_card_{idx}', chex, roughness=0.65)
        card = make_anchor(f'pb_card_{idx}', pb, (cx, cy, 0.112), (0.0, 0.0, tilt))
        add_beveled_box(card, f'pb_card_body_{idx}', (0.0, 0.0, 0.0), (0.63, 0.34, 0.024), cmat, bevel=0.005)
        add_3d_pin(card, f'pb_pin_{idx}', 0.05, 0.137, 0.016)

        # Draped catenary red yarn string from central Polaroid edge to card pushpin
        sx = (1.0 if cx > 0 else -1.0) * 0.49
        sy = cy * 0.72
        ex = cx + 0.05 * math.cos(tilt) - 0.137 * math.sin(tilt)
        ey = cy + 0.05 * math.sin(tilt) + 0.137 * math.cos(tilt)
        mx, my = (sx + ex) * 0.5, (sy + ey) * 0.5 - 0.045  # natural gravity sag!
        add_tube(pb, f'pb_yarn_{idx}', [(sx, sy, 0.122), (mx, my, 0.114), (ex, ey, 0.132)], radius=0.0065, mat=mat_yarn)

    return pb


def _make_skadis_mat() -> bpy.types.Material:
    """IKEA SKÅDIS pegboard texture with crisp staggered pill-slot cavities and bump normal map."""
    w, h = 768, 640
    rgb = np.broadcast_to(hex_srgb_np('#e4dfd0'), (h, w, 3)).copy()
    height = np.ones((h, w), dtype=np.float32)

    # 9 rows x 12 staggered columns of rounded vertical slots
    for row in range(9):
        for col in range(12):
            cx = 44 + col * 58 + (row % 2) * 29
            cy = 48 + row * 66
            if cx + 10 >= w or cy + 20 >= h:
                continue
            y0, y1 = cy - 16, cy + 16
            x0, x1 = cx - 6, cx + 6
            yy, xx = np.ogrid[y0:y1, x0:x1]
            # Rounded capsule SDF
            dy = np.maximum(0.0, np.abs(yy - cy) - 9.0)
            dist = np.sqrt((xx - cx) ** 2 + dy ** 2)
            inside = dist < 5.5
            rim = (dist >= 5.5) & (dist < 7.5)
            sub_rgb = rgb[y0:y1, x0:x1]
            sub_rgb[inside] = hex_srgb_np('#3d3c37')
            sub_rgb[rim] = hex_srgb_np('#beb8a8')
            sub_h = height[y0:y1, x0:x1]
            sub_h[inside] = 0.05
            sub_h[rim] = 0.65

    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    albedo = make_image('skadis_albedo', rgba, non_color=False)
    nrm = make_image('skadis_normal', height_to_normal(height, strength=3.2), non_color=True)
    return pbr_mat('mat_skadis_board', '#e4dfd0', roughness=0.58, base_img=albedo, normal_img=nrm, normal_strength=0.65)


def build_pegboard_gear() -> bpy.types.Object:
    """SKÅDIS pegboard & detailed 3D creator gear (Insta360 X6, selfie pole, DJI Mic, Flow 2 gimbal, rangefinder camera, clapperboard)."""
    wall = make_anchor('pegboard_gear')
    mat_skadis = _make_skadis_mat()
    mat_panel = pbr_mat('mat_skadis_shelf', '#e2ddcd', roughness=0.52)
    mat_charcoal = pbr_mat('mat_cam_charcoal', '#222830', roughness=0.42, metallic=0.35)
    mat_rubber = pbr_mat('mat_cam_grip', '#16191e', roughness=0.82)
    mat_metal = pbr_mat('mat_cam_metal', '#8d969d', roughness=0.26, metallic=0.88)
    mat_silver = pbr_mat('mat_fuji_silver', '#cbc9be', roughness=0.24, metallic=0.90)
    mat_lens_glass = pbr_mat('mat_lens_coating', '#1a384a', roughness=0.04, metallic=0.15, coat=1.0, coat_roughness=0.02)
    mat_gimbal = pbr_mat('mat_flow_white', '#d2d8dc', roughness=0.36, coat=0.15)
    mat_deadcat = fabric_mat('mat_mic_furry', '#6d7075', '#92969c', roughness=0.96, weave_freq=32, seed=84)

    # UV-mapped rounded SKÅDIS pegboard panel + 4 corner wall standoffs
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((2.21, 0.055, 1.85)), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.018, segments=3, profile=0.5, affect='EDGES')
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            loop[uv_layer].uv = ((co.x / 2.21) + 0.5, (co.z / 1.85) + 0.5)
    board_mesh = bpy.data.meshes.new('skadis_mesh')
    bm.to_mesh(board_mesh)
    bm.free()
    board_obj = bpy.data.objects.new('skadis_panel', board_mesh)
    link_obj(board_obj, wall, pos=(0.0, 0.0, 0.008))
    finalize_mesh(board_obj, mat_skadis, smooth=True, auto_uv=False)

    for sx in (-0.96, 0.96):
        for sy in (-0.78, 0.78):
            add_cyl(wall, f'skadis_bolt_{sx:.2f}_{sy:.2f}', (sx, sy, 0.042), 0.024, 0.020, mat_metal, rot=(math.pi / 2, 0.0, 0.0))

    # 1. Telescoping Carbon-Fiber Selfie Pole (-0.08, -0.65, 0.115, rotZ = 0.09)
    pole = make_anchor('gear_pole', wall, (-0.08, -0.65, 0.115), (0.0, 0.0, 0.09))
    add_cyl(pole, 'pole_grip', (-0.62, 0.0, 0.0), 0.045, 0.42, mat_rubber, rot=(0.0, 0.0, math.pi / 2))
    add_cyl(pole, 'pole_sec1', (-0.12, 0.0, 0.0), 0.032, 0.68, mat_charcoal, rot=(0.0, 0.0, math.pi / 2))
    add_cyl(pole, 'pole_collar', (0.22, 0.0, 0.0), 0.036, 0.045, mat_metal, rot=(0.0, 0.0, math.pi / 2))
    add_cyl(pole, 'pole_sec2', (0.42, 0.0, 0.0), 0.024, 0.38, mat_charcoal, rot=(0.0, 0.0, math.pi / 2))
    add_cyl(pole, 'pole_head', (0.63, 0.0, 0.0), 0.028, 0.06, mat_metal, rot=(0.0, 0.0, math.pi / 2))
    for hx in (-0.52, 0.30):
        add_beveled_box(pole, f'pole_hook_{hx:.2f}', (hx, -0.028, -0.02), (0.042, 0.11, 0.13), mat_metal, bevel=0.008)

    # 2. Insta360 X6 Action Cam (-0.71, 0.35, 0.106) — leaving (0, -0.076, 0.071) clear for X6 screen!
    x6 = make_anchor('gear_x6', wall, (-0.71, 0.35, 0.106))
    add_beveled_box(x6, 'x6_body', (0.0, 0.0, 0.0), (0.25, 0.60, 0.125), mat_charcoal, bevel=0.028, segments=3)
    add_cyl(x6, 'x6_lens_ring', (0.0, 0.177, 0.068), 0.095, 0.032, mat_metal, rot=(math.pi / 2, 0.0, 0.0))
    add_ellipsoid(x6, 'x6_fisheye', (0.0, 0.177, 0.084), (0.078, 0.078, 0.045), mat_lens_glass, subdivisions=3)
    add_beveled_box(x6, 'x6_shelf', (0.0, -0.315, -0.015), (0.30, 0.038, 0.20), mat_panel, bevel=0.006)
    add_cyl(x6, 'x6_rec_btn', (-0.055, -0.22, 0.066), 0.018, 0.010, pbr_mat('mat_rec_red', '#d93b34', roughness=0.3), rot=(math.pi / 2, 0.0, 0.0))

    # 3. DJI Mic Pro Wireless Kit (-0.56, -0.27, 0.112) — leaving (-0.135, 0, 0.055) clear for 'MIC' screen!
    mic = make_anchor('gear_mic', wall, (-0.56, -0.27, 0.112))
    add_beveled_box(mic, 'mic_shelf', (0.0, -0.115, 0.0), (0.60, 0.042, 0.22), mat_panel, bevel=0.008)
    # Transmitter with fluffy furry windscreen muff on top
    add_beveled_box(mic, 'mic_tx', (-0.135, -0.005, 0.0), (0.16, 0.175, 0.098), mat_charcoal, bevel=0.014)
    add_ellipsoid(mic, 'mic_deadcat', (-0.135, 0.115, 0.005), (0.092, 0.058, 0.075), mat_deadcat, subdivisions=3)
    # Receiver with touchscreen & gain dial
    add_beveled_box(mic, 'mic_rx', (0.105, -0.018, 0.0), (0.25, 0.14, 0.108), mat_charcoal, bevel=0.014)
    add_beveled_box(mic, 'mic_rx_oled', (0.105, -0.012, 0.056), (0.16, 0.075, 0.008), pbr_mat('mat_mic_oled', '#3e7896', roughness=0.15, emission='#5cb8e6', emission_strength=1.2), bevel=0.002)

    # 4. Insta360 Flow 2 Pro 3-Axis Gimbal (0.72, 0.07, 0.134)
    gimbal = make_anchor('gear_gimbal', wall, (0.72, 0.07, 0.134))
    add_cyl(gimbal, 'gimbal_grip', (-0.08, -0.225, 0.0), 0.078, 0.42, mat_gimbal, r_top=0.072, bevel=0.018)
    add_cyl(gimbal, 'gimbal_wheel', (-0.08, -0.075, 0.078), 0.048, 0.018, mat_charcoal, rot=(math.pi / 2, 0.0, 0.0))
    add_cyl(gimbal, 'gimbal_pan_motor', (-0.08, 0.025, 0.0), 0.088, 0.10, mat_metal, bevel=0.008)
    add_beveled_box(gimbal, 'gimbal_arm', (0.035, 0.138, 0.0), (0.095, 0.30, 0.095), mat_gimbal, bevel=0.020, rot=(0.0, 0.0, -0.45))
    add_cyl(gimbal, 'gimbal_roll_motor', (0.10, 0.267, 0.042), 0.078, 0.075, mat_metal, bevel=0.008, rot=(math.pi / 2, 0.0, 0.0))
    add_beveled_box(gimbal, 'gimbal_clamp', (0.10, 0.285, 0.11), (0.29, 0.098, 0.085), mat_gimbal, bevel=0.016)
    for cx in (-0.052, 0.253):
        add_beveled_box(gimbal, f'gimbal_jaw_{cx:.3f}', (cx, 0.285, 0.145), (0.042, 0.118, 0.075), mat_charcoal, bevel=0.008)

    # 5. Fujifilm Rangefinder Camera on Pegboard Shelf (0.105, -0.205, 0.18, scale 0.60, rotY = -0.12)
    add_beveled_box(wall, 'cam_shelf', (0.105, -0.349, 0.155), (0.58, 0.042, 0.28), mat_panel, bevel=0.008)
    photo = make_anchor('gear_camera', wall, (0.105, -0.205, 0.18), (0.0, -0.12, 0.0))
    sc = 0.60
    add_beveled_box(photo, 'cam_body', (0.0, -0.02 * sc, 0.0), (0.72 * sc, 0.34 * sc, 0.30 * sc), mat_rubber, bevel=0.022 * sc)
    add_beveled_box(photo, 'cam_top_plate', (0.0, 0.16 * sc, 0.0), (0.72 * sc, 0.085 * sc, 0.305 * sc), mat_silver, bevel=0.014 * sc)
    add_beveled_box(photo, 'cam_evf_hump', (-0.08 * sc, 0.23 * sc, -0.01 * sc), (0.24 * sc, 0.09 * sc, 0.22 * sc), mat_silver, bevel=0.012 * sc)
    add_beveled_box(photo, 'cam_vf_win', (-0.23 * sc, 0.16 * sc, 0.152 * sc), (0.095 * sc, 0.055 * sc, 0.012 * sc), mat_lens_glass, bevel=0.002)
    # Knurled top dials + red shutter release
    for dx, dr in [(0.14, 0.052), (0.27, 0.046)]:
        add_cyl(photo, f'cam_dial_{dx:.2f}', (dx * sc, 0.218 * sc, 0.02 * sc), dr * sc, 0.045 * sc, mat_silver, bevel=0.003)
    add_cyl(photo, 'cam_shutter_btn', (0.14 * sc, 0.248 * sc, 0.02 * sc), 0.018 * sc, 0.02 * sc, pbr_mat('mat_shutter_red', '#c2362f', roughness=0.25, metallic=0.6))
    # Multi-element prime lens barrel + ribbed focus ring + recessed glass element
    add_cyl(photo, 'cam_lens_mount', (0.04 * sc, -0.01 * sc, 0.18 * sc), 0.165 * sc, 0.08 * sc, mat_silver, rot=(math.pi / 2, 0.0, 0.0))
    add_cyl(photo, 'cam_lens_barrel', (0.04 * sc, -0.01 * sc, 0.27 * sc), 0.152 * sc, 0.16 * sc, mat_charcoal, rot=(math.pi / 2, 0.0, 0.0))
    add_cyl(photo, 'cam_lens_hood', (0.04 * sc, -0.01 * sc, 0.365 * sc), 0.156 * sc, 0.05 * sc, mat_metal, rot=(math.pi / 2, 0.0, 0.0))
    add_ellipsoid(photo, 'cam_lens_front', (0.04 * sc, -0.01 * sc, 0.365 * sc), (0.122 * sc, 0.122 * sc, 0.028 * sc), mat_lens_glass, subdivisions=3)

    # 6. Director's Clapperboard Slate (0.155, 0.47, 0.105, rotZ = -0.065) — leaving (0, -0.042, 0.042) clear!
    slate = make_anchor('gear_slate', wall, (0.155, 0.47, 0.105), (0.0, 0.0, -0.065))
    mat_slate_blk = pbr_mat('mat_slate_board', '#1d242b', roughness=0.42)
    mat_cream = pbr_mat('mat_slate_stripe', '#f3e7d0', roughness=0.45)
    add_beveled_box(slate, 'slate_body', (0.0, -0.015, 0.0), (0.69, 0.40, 0.068), mat_slate_blk, bevel=0.008)
    add_beveled_box(slate, 'slate_stick_low', (0.0, 0.205, 0.004), (0.71, 0.052, 0.074), mat_rubber, bevel=0.006)
    # Hinged upper clapper stick slightly ajar for dynamic silhouette!
    stick_up = make_anchor('slate_stick_hinge', slate, (-0.34, 0.235, 0.004), (0.0, 0.0, 0.09))
    add_beveled_box(stick_up, 'slate_stick_top', (0.34, 0.024, 0.0), (0.71, 0.052, 0.074), mat_rubber, bevel=0.006)
    for i in range(6):
        sx = -0.26 + i * 0.108
        add_beveled_box(slate, f'slate_chev_low_{i}', (sx, 0.205, 0.042), (0.044, 0.048, 0.006), mat_cream, bevel=0.002, rot=(0.0, 0.0, -0.42))
        add_beveled_box(stick_up, f'slate_chev_top_{i}', (0.34 + sx, 0.024, 0.038), (0.044, 0.048, 0.006), mat_cream, bevel=0.002, rot=(0.0, 0.0, 0.42))
    add_beveled_box(slate, 'slate_hinge_plate', (-0.315, 0.225, 0.044), (0.085, 0.11, 0.012), mat_metal, bevel=0.004)

    return wall


def _build_curved_deck(parent: bpy.types.Object, name: str, length: float, width: float,
                       thickness: float, kick_len: float, kick_height: float,
                       concave: float, mat: bpy.types.Material) -> bpy.types.Object:
    """Create a realistic curved 7-ply skateboard or cambered snowboard deck oriented along Three.js Y, facing +Z."""
    bm = bmesh.new()
    nu, nv = 18, 44
    r = width * 0.5
    grid = []
    for j in range(nv + 1):
        tv = -math.cos((j / nv) * math.pi)  # cosine spacing clusters vertices smoothly on rounded tips!
        py = tv * (length * 0.5)
        # Rounded capsule planform width at tips
        abs_y = abs(py)
        straight_half = length * 0.5 - r
        if abs_y > straight_half:
            dy = min(r * 0.999, abs_y - straight_half)
            half_w = math.sqrt(max(1e-5, r * r - dy * dy))
        else:
            # Subtle waist sidecut on snowboards!
            waist = 1.0 - (0.07 * (1.0 - (abs_y / max(0.1, straight_half)) ** 2) if length > 2.5 else 0.0)
            half_w = r * waist
        # Nose & tail kick curve (bending toward +Z in Three.js -> -Y in Blender)
        kick_start = length * 0.5 - kick_len
        kick_z = 0.0
        if abs_y > kick_start:
            kt = (abs_y - kick_start) / max(1e-4, kick_len)
            kick_z = kick_height * (kt ** 1.85)
        row = []
        for i in range(nu + 1):
            tu = (i / nu) * 2.0 - 1.0
            px = tu * half_w
            conc_z = concave * (tu * tu) * (1.0 - min(1.0, abs_y / (length * 0.48)))
            pz = 0.032 + kick_z + conc_z
            row.append(bm.verts.new(Vector((px, -pz, py))))
        grid.append(row)
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=thickness)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def build_skateboard() -> bpy.types.Object:
    """7-ply concave skateboard at (5.02, 2.95, -3.37, rotZ=-0.17) with cast aluminum trucks & urethane wheels."""
    sk = make_anchor('skateboard')
    mat_deck = wood_mat('mat_skate_crimson', '#7d281f', '#b84335', roughness=0.30, coat=0.55, seed=63)
    mat_alu = pbr_mat('mat_skate_truck', '#b8bec4', roughness=0.28, metallic=0.90)
    mat_bush = pbr_mat('mat_skate_bushing', '#e06c28', roughness=0.55)
    mat_wheel = pbr_mat('mat_skate_wheel', '#ece2cc', roughness=0.38, coat=0.25)
    mat_bearing = pbr_mat('mat_skate_bearing', '#b52e28', roughness=0.32, metallic=0.65)
    mat_ink = pbr_mat('mat_skate_pad', '#1c1e22', roughness=0.7)

    # Curved 2.0 x 0.48 deck (center flat at z~0.04..0.08 so Three.js 'OFF DUTY' label at z=+0.098 sits right on belly!)
    _build_curved_deck(sk, 'skate_deck', length=2.00, width=0.48, thickness=0.036,
                       kick_len=0.36, kick_height=0.085, concave=0.016, mat=mat_deck)

    for sign in (-1, 1):
        ty = sign * 0.56
        # Riser pad + cast baseplate + hanger + axle + orange kingpin bushing + 2 urethane wheels
        add_beveled_box(sk, f'sk_baseplate_{sign}', (0.0, ty, 0.095), (0.14, 0.18, 0.028), mat_ink, bevel=0.004)
        add_cyl(sk, f'sk_kingpin_{sign}', (0.0, ty - sign * 0.02, 0.145), 0.026, 0.09, mat_alu, rot=(math.pi / 2, 0.0, 0.0))
        add_cyl(sk, f'sk_bushing_{sign}', (0.0, ty - sign * 0.02, 0.148), 0.034, 0.036, mat_bush, rot=(math.pi / 2, 0.0, 0.0))
        add_cyl(sk, f'sk_hanger_{sign}', (0.0, ty, 0.185), 0.026, 0.34, mat_alu, rot=(0.0, 0.0, math.pi / 2))
        add_cyl(sk, f'sk_axle_{sign}', (0.0, ty, 0.185), 0.012, 0.45, mat_alu, rot=(0.0, 0.0, math.pi / 2))
        for wsign in (-1, 1):
            wx = wsign * 0.195
            add_cyl(sk, f'sk_wheel_{sign}_{wsign}', (wx, ty, 0.185), 0.076, 0.092, mat_wheel, verts=28, bevel=0.022, rot=(0.0, 0.0, math.pi / 2))
            add_cyl(sk, f'sk_bearing_{sign}_{wsign}', (wx + wsign * 0.044, ty, 0.185), 0.032, 0.008, mat_bearing, rot=(0.0, 0.0, math.pi / 2))

    return sk


def build_snowboard() -> bpy.types.Object:
    """Twin-tip freeride snowboard at (6.00, 2.70, -3.37, rotZ=-0.14) with highback strap bindings."""
    sb = make_anchor('snowboard')
    mat_top = pbr_mat('mat_snow_topsheet', '#dfd6c3', roughness=0.26, coat=0.65)
    mat_bind = pbr_mat('mat_snow_binding', '#23272e', roughness=0.45)
    mat_strap = pbr_mat('mat_snow_strap', '#3c434a', roughness=0.55)
    mat_buckle = pbr_mat('mat_snow_ratchet', '#c79b56', roughness=0.28, metallic=0.88)

    _build_curved_deck(sb, 'snow_deck', length=3.50, width=0.56, thickness=0.034,
                       kick_len=0.52, kick_height=0.14, concave=0.006, mat=mat_top)

    # Detailed freeride bindings with duck stance (+15° / -12°), baseplate, highback & ankle/toe straps!
    for sign, angle in [(-1, -0.22), (1, 0.26)]:
        by = sign * 0.96
        bind = make_anchor(f'sb_bind_{sign}', sb, (0.0, by, 0.072), (0.0, 0.0, angle))
        add_beveled_box(bind, f'sb_base_{sign}', (0.0, 0.0, 0.018), (0.28, 0.42, 0.032), mat_bind, bevel=0.010)
        add_cyl(bind, f'sb_disc_{sign}', (0.0, 0.0, 0.036), 0.085, 0.008, mat_strap, rot=(math.pi / 2, 0.0, 0.0))
        # Heel cup + sculpted highback rising along -X/+X edge
        add_beveled_box(bind, f'sb_highback_{sign}', (-0.11, 0.0, 0.135), (0.032, 0.28, 0.24), mat_bind, bevel=0.012, rot=(0.0, 0.18, 0.0))
        # Curved ankle & toe straps arching over boot space + brass ratchets
        add_tube(bind, f'sb_ankle_strap_{sign}', [(-0.06, -0.13, 0.03), (-0.02, 0.0, 0.21), (-0.06, 0.13, 0.03)], 0.026, mat_strap)
        add_tube(bind, f'sb_toe_strap_{sign}', [(0.10, -0.11, 0.03), (0.13, 0.0, 0.16), (0.10, 0.11, 0.03)], 0.019, mat_strap)
        add_beveled_box(bind, f'sb_ratchet_{sign}', (-0.03, 0.10, 0.12), (0.028, 0.042, 0.024), mat_buckle, bevel=0.004)

    return sb
