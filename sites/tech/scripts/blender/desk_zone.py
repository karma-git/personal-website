"""Motorized standing desk, laptops, iPod, Phone, Raspberry Pi 5, warm architect lamp, mug, and Logitech peripherals."""

from __future__ import annotations

import math

import bpy

from lib import (
    add_beveled_box,
    add_cyl,
    add_ellipsoid,
    add_tube,
    fabric_mat,
    make_anchor,
    pbr_mat,
    wood_mat,
)


LEG_SPACING = 2.05
LAPTOP_BASE_HEIGHT = .49


def build_desk_base() -> bpy.types.Object:
    """Static lower legs & T-feet of the standing desk (placed at (-3.62, 0, 0.55, rotY = pi/2))."""
    base = make_anchor('desk_base')
    mat_ink = pbr_mat('mat_desk_iron', '#1f2126', roughness=0.46, metallic=0.55)
    mat_steel = pbr_mat('mat_desk_col_outer', '#484e53', roughness=0.36, metallic=0.78)
    mat_rubber = pbr_mat('mat_rubber_pad', '#151619', roughness=0.88)

    for sign, lx in [(-1, -LEG_SPACING), (1, LEG_SPACING)]:
        # Beveled heavy T-foot with rubber glides
        add_beveled_box(base, f'desk_foot_{sign}', (lx, 0.11, 0.0), (0.27, 0.12, 1.36), mat_ink, bevel=0.020, segments=3)
        add_beveled_box(base, f'desk_gusset_{sign}', (lx, 0.19, 0.0), (0.23, 0.05, 0.34), mat_ink, bevel=0.010)
        for gz in (-0.56, 0.56):
            add_cyl(base, f'desk_glide_{sign}_{gz:.2f}', (lx, 0.03, gz), 0.095, 0.05, mat_rubber, bevel=0.008)
        # Outer telescoping column + glide collar
        add_beveled_box(base, f'desk_outer_col_{sign}', (lx, 0.78, 0.0), (0.205, 1.21, 0.265), mat_steel, bevel=0.016, segments=3)
        add_beveled_box(base, f'desk_collar_{sign}', (lx, 1.39, 0.0), (0.22, 0.042, 0.28), mat_ink, bevel=0.008)

    # Braided power cord routing down rear-left leg toward wall
    add_tube(
        base,
        'desk_power_cable',
        [(-LEG_SPACING, 1.32, -.15), (-2.11, .85, -.36), (-2.17, .35, -.58), (-2.24, .08, -.76)],
        radius=0.018,
        mat=mat_rubber,
    )
    return base


def build_desk_top() -> bpy.types.Object:
    """Animated upper tabletop & homelab props (placed at (0, 1.55, 0) inside desk, lifts to 2.12)."""
    top = make_anchor('desk_top')

    mat_walnut = wood_mat('mat_desk_walnut', '#69442c', '#9e6d4b', roughness=0.36, coat=0.28, seed=7, uv_scale=(0.42, 0.42))
    mat_ink = pbr_mat('mat_desk_frame', '#1e2025', roughness=0.48, metallic=0.55)
    mat_felt = fabric_mat('mat_desk_mat', '#292b30', '#353840', roughness=0.92, weave_freq=72, seed=19, uv_scale=(3.0, 3.0))
    mat_brass = pbr_mat('mat_lamp_brass', '#cfa25d', roughness=0.25, metallic=0.90)
    mat_lamp_black = pbr_mat('mat_lamp_shade', '#1c1e22', roughness=0.38, metallic=0.35, coat=0.2)
    mat_bulb = pbr_mat('mat_warm_bulb', '#ffe6b8', roughness=0.15, emission='#ffbe6b', emission_strength=5.0)
    mat_cable = pbr_mat('mat_braided_cable', '#26282e', roughness=0.78)

    # Inner telescoping leg columns + under-desk steel frame + cable management tray
    for sign, lx in [(-1, -LEG_SPACING), (1, LEG_SPACING)]:
        add_beveled_box(top, f'desk_inner_col_{sign}', (lx, -0.38, 0.0), (0.155, 0.73, 0.195), mat_ink, bevel=0.014)
        add_beveled_box(top, f'desk_bracket_{sign}', (lx, -0.095, 0.0), (0.24, 0.055, 1.18), mat_ink, bevel=0.008)
    add_beveled_box(top, 'desk_crossbeam', (0.0, -0.11, -0.06), (4.23, 0.075, 0.16), mat_ink, bevel=0.010)
    add_beveled_box(top, 'desk_cable_tray', (0.0, -0.145, -0.56), (3.66, 0.085, 0.24), mat_ink, bevel=0.010)

    # Solid walnut butcher-block desktop with smooth bullnose bevel
    add_beveled_box(top, 'walnut_tabletop', (0.0, 0.0, .14), (5.36, 0.15, 1.90), mat_walnut, bevel=0.024, segments=4)

    # Wool-felt dark desk mat + tanned leather tag
    add_beveled_box(top, 'wool_desk_mat', (0.0, 0.079, .23), (3.28, 0.010, 1.62), mat_felt, bevel=0.004, segments=2)
    mat_leather = pbr_mat('mat_tan_leather', '#9e623c', roughness=0.62)
    add_beveled_box(top, 'desk_mat_tag', (1.53, 0.085, .97), (0.12, 0.006, 0.055), mat_leather, bevel=0.002)

    # Articulated Warm Architect Desk Lamp clamped at back-right (2.02, 0.075, -0.58)
    lamp = make_anchor('architect_lamp', top, (2.02, 0.075, -0.58), (0.0, 0.48, 0.0))
    add_beveled_box(lamp, 'lamp_clamp', (0.0, -0.04, -0.06), (0.14, 0.18, 0.16), mat_lamp_black, bevel=0.010)
    add_cyl(lamp, 'lamp_screw', (0.0, -0.16, -0.08), 0.018, 0.09, mat_brass)
    add_cyl(lamp, 'lamp_turret', (0.0, 0.08, 0.0), 0.052, 0.14, mat_brass, bevel=0.006)
    # Lower twin arms tilting backward slightly
    add_tube(lamp, 'lamp_arm_low_1', [(-0.018, 0.13, 0.0), (-0.09, 0.62, -0.10)], 0.013, mat_lamp_black)
    add_tube(lamp, 'lamp_arm_low_2', [(0.018, 0.13, 0.0), (-0.05, 0.62, -0.10)], 0.013, mat_lamp_black)
    add_cyl(lamp, 'lamp_elbow', (-0.07, 0.62, -0.10), 0.036, 0.065, mat_brass, rot=(0.0, 0.0, math.pi / 2))
    # Upper arm reaching forward & inward over the desk
    add_tube(lamp, 'lamp_arm_up_1', [(-0.07, 0.63, -0.10), (-0.42, 0.98, 0.28)], 0.013, mat_lamp_black)
    add_tube(lamp, 'lamp_arm_up_2', [(-0.07, 0.60, -0.10), (-0.42, 0.95, 0.28)], 0.012, mat_brass)
    add_cyl(lamp, 'lamp_wrist', (-0.42, 0.96, 0.28), 0.032, 0.055, mat_brass, rot=(0.0, 0.0, math.pi / 2))
    # Spun conical shade angled slightly toward workspace + warm glowing bulb inside
    shade_grp = make_anchor('lamp_shade_pivot', lamp, (-0.48, 0.90, 0.34), (0.28, 0.0, 0.32))
    add_cyl(shade_grp, 'lamp_cap', (0.0, 0.10, 0.0), 0.058, 0.085, mat_brass, r_top=0.042, bevel=0.008)
    add_cyl(shade_grp, 'lamp_cone', (0.0, -0.02, 0.0), 0.185, 0.19, mat_lamp_black, r_top=0.062, verts=36, bevel=0.008)
    add_ellipsoid(shade_grp, 'lamp_bulb', (0.0, -0.055, 0.0), (0.068, 0.075, 0.068), mat_bulb, subdivisions=2)

    # Ceramic Espresso Mug on Cork Coaster + Moleskine notebook (at (-0.02, 0.075, -0.44))
    mat_cork = pbr_mat('mat_coaster_cork', '#b58656', roughness=0.86)
    mat_mug = pbr_mat('mat_ceramic_mug', '#ebe3d3', roughness=0.24, coat=0.45)
    mat_coffee = pbr_mat('mat_espresso', '#2b1911', roughness=0.14, coat=0.75)
    add_cyl(top, 'mug_coaster', (0.02, 0.082, -0.46), 0.125, 0.014, mat_cork, bevel=0.004)
    add_cyl(top, 'mug_body', (0.02, 0.185, -0.46), 0.092, 0.195, mat_mug, r_top=0.098, verts=32, bevel=0.009)
    add_cyl(top, 'mug_coffee', (0.02, 0.281, -0.46), 0.082, 0.008, mat_coffee, verts=28, bevel=0.002)
    add_tube(top, 'mug_handle', [(0.105, 0.245, -0.46), (0.165, 0.225, -0.46), (0.165, 0.155, -0.46), (0.102, 0.135, -0.46)], 0.014, mat_mug)

    # Stack of two sleek hardcover engineering notebooks beside lamp
    mat_nb_cover = pbr_mat('mat_notebook_cover', '#8c3b32', roughness=0.68)
    mat_nb_cover2 = pbr_mat('mat_notebook_navy', '#283848', roughness=0.68)
    mat_pages = pbr_mat('mat_book_pages', '#efe6d2', roughness=0.82)
    add_beveled_box(top, 'nb_bottom', (1.42, 0.096, -0.48), (0.42, 0.042, 0.56), mat_nb_cover2, bevel=0.006, rot=(0.0, 0.08, 0.0))
    add_beveled_box(top, 'nb_bottom_pages', (1.425, 0.096, -0.478), (0.40, 0.034, 0.54), mat_pages, bevel=0.003, rot=(0.0, 0.08, 0.0))
    add_beveled_box(top, 'nb_top', (1.41, 0.134, -0.47), (0.38, 0.036, 0.52), mat_nb_cover, bevel=0.006, rot=(0.0, -0.06, 0.0))

    # Raspberry Pi 5 Homelab Board at (1.70, 0.115, 0.34)
    pi = make_anchor('raspberry_pi', top, (1.70, 0.115, 0.34), (0.0, -0.08, 0.0))
    mat_pi_case = pbr_mat('mat_pi_case', '#1c1e23', roughness=.44, metallic=.35)
    mat_pcb = pbr_mat('mat_pi_pcb', '#236b43', roughness=0.38, coat=0.35)
    mat_alu = pbr_mat('mat_pi_alu', '#c9cdd0', roughness=0.28, metallic=0.88)
    mat_usb_blue = pbr_mat('mat_usb3_blue', '#2572c4', roughness=0.4)
    mat_gold = pbr_mat('mat_gpio_gold', '#d8b254', roughness=0.25, metallic=0.92)
    mat_led_green = pbr_mat('mat_pi_activity_led', '#7df595', roughness=.20, emission='#62ff84', emission_strength=3.2)
    mat_led_red = pbr_mat('mat_pi_pwr_led', '#ff5247', roughness=0.2, emission='#ff463b', emission_strength=3.5)

    # Smoked base plate + standoffs + emerald PCB
    add_beveled_box(pi, 'pi_case_base', (0.0, -0.025, 0.0), (0.48, 0.018, 0.33), mat_pi_case, bevel=0.008)
    add_beveled_box(pi, 'pi_pcb', (0.0, 0.0, 0.0), (0.45, 0.022, 0.30), mat_pcb, bevel=0.006)
    # Finned aluminum active cooler heatsink over SoC
    add_beveled_box(pi, 'pi_soc_base', (-0.04, 0.024, 0.01), (0.14, 0.026, 0.14), mat_alu, bevel=0.004)
    for fin in range(6):
        fz = 0.01 - 0.055 + fin * 0.022
        add_beveled_box(pi, f'pi_fin_{fin}', (-0.04, 0.048, fz), (0.14, 0.032, 0.008), mat_alu, bevel=0.002)
    # Stacked USB 3.0 / USB 2.0 / Gigabit Ethernet metallic cages on right edge
    for idx, pz in enumerate([-0.09, 0.0, 0.095]):
        h_cage = 0.105 if idx < 2 else 0.092
        add_beveled_box(pi, f'pi_io_cage_{idx}', (0.175, 0.055, pz), (0.125, h_cage, 0.078), mat_alu, bevel=0.005)
        if idx == 0:
            add_beveled_box(pi, 'pi_usb3_tongue', (0.232, 0.058, pz), (0.015, 0.06, 0.052), mat_usb_blue, bevel=0.002)
    # 2x14 gold GPIO pins along back edge
    for p_i in range(14):
        gx = -0.185 + p_i * 0.022
        add_beveled_box(pi, f'pi_gpio_{p_i}', (gx, 0.032, -0.118), (0.008, 0.042, 0.026), mat_gold, bevel=0.001)
    # Status LEDs + plugged-in USB-C power & Cat6 cable
    add_beveled_box(pi, 'pi_led_pwr', (-0.21, 0.018, 0.10), (0.014, 0.012, 0.014), mat_led_red, bevel=0.002)
    add_beveled_box(pi, 'pi_led_act', (-0.21, 0.018, 0.075), (0.014, 0.012, 0.014), mat_led_green, bevel=0.002)
    add_tube(top, 'pi_eth_cable', [(1.94, 0.16, 0.36), (2.08, 0.10, 0.18), (2.02, 0.092, -0.28), (1.76, 0.085, -0.78)], 0.013, mat_cable)

    build_logitech_peripherals(top)
    return top


def build_logitech_peripherals(top: bpy.types.Object) -> None:
    shell = pbr_mat('mat_mx_graphite', '#3d424a', roughness=.49, metallic=.35)
    dark_keys = pbr_mat('mat_mx_alphanumeric', '#25282e', roughness=.72)
    light_keys = pbr_mat('mat_mx_modifiers', '#686d76', roughness=.69)
    backlight = pbr_mat('mat_mx_key_backlight', '#575663', roughness=.7,
                        emission='#b4a9d1', emission_strength=.12)
    keyboard = make_anchor('mx_mechanical_mini', top, (.54, .086, .82))
    add_beveled_box(keyboard, 'mx_aluminum_top_plate', (0, .019, 0),
                    (1.00, .035, .421), shell, bevel=.013)
    add_beveled_box(keyboard, 'mx_backlit_keybed', (0, .037, 0),
                    (.974, .009, .395), backlight, bevel=.004)

    # Six rows, with a compact navigation column and arrow cluster.
    rows = (
        (1,) * 15,
        (1,) * 13 + (2,),
        (1.5,) + (1,) * 12 + (1.5,),
        (1.75,) + (1,) * 11 + (2.25,),
        (2.25,) + (1,) * 10 + (1.75, 1),
        (1.25, 1.25, 1.25, 5.75, 1.15, 1.15, 1, 1, 1),
    )
    pitch = .064
    for row, widths in enumerate(rows):
        x = -.48
        for column, width in enumerate(widths):
            edge_key = column == 0 or column == len(widths)-1
            color = light_keys if edge_key or row in (0, 5) else dark_keys
            z = -.16 + row*.064
            key_depth = .051 if row == 0 else .058
            add_beveled_box(keyboard, f'mx_key_{row}_{column}',
                            (x+width*pitch/2, .052, z),
                            (width*pitch-.006, .025, key_depth), color, bevel=.004, segments=2)
            x += width*pitch

    mouse = make_anchor('m720_triathlon', top, (1.19, .085, .83), (0, -.10, 0))
    rubber = pbr_mat('mat_m720_rubber', '#1d1e22', roughness=.83)
    buttons = pbr_mat('mat_m720_button', '#303138', roughness=.60)
    bottom = pbr_mat('mat_m720_base', '#8e9091', roughness=.64)
    wheel = pbr_mat('mat_m720_wheel', '#676b70', roughness=.45, metallic=.62)
    indicator = pbr_mat('mat_m720_status', '#97dda9', roughness=.3,
                        emission='#7ed6a0', emission_strength=.6)
    add_ellipsoid(mouse, 'm720_bottom_plate', (0, .022, 0), (.103, .023, .176), bottom)
    add_ellipsoid(mouse, 'm720_palm_shell', (.013, .062, .034), (.096, .073, .141),
                  rubber, rot=(.11, 0, -.11))
    add_ellipsoid(mouse, 'm720_thumb_rest', (-.071, .036, .026), (.048, .027, .112), rubber)
    for side in (-1, 1):
        add_ellipsoid(mouse, 'm720_click_panel', (side*.046, .059, -.067),
                      (.048, .040, .104), buttons, rot=(-.16, 0, -side*.13))
    add_cyl(mouse, 'm720_scrolling_wheel', (0, .089, -.081), .030, .028, wheel,
            verts=20, rot=(0, 0, math.pi/2))
    add_ellipsoid(mouse, 'm720_scroll_mode', (0, .111, -.028), (.014, .009, .016), buttons)
    for z in (-.039, .001, .042):
        add_ellipsoid(mouse, 'm720_thumb_button', (-.101, .066, z),
                      (.013, .010, .015), buttons, subdivisions=2)
    add_ellipsoid(mouse, 'm720_status_led', (-.057, .113, .046),
                  (.006, .006, .011), indicator, subdivisions=2)


def build_lift_control() -> bpy.types.Object:
    """Under-desk motorized height paddle (placed at (1.77, -0.09, 1.12) on top)."""
    ctrl = make_anchor('lift_control')
    mat_body = pbr_mat('mat_ctrl_housing', '#1c1e24', roughness=0.42, metallic=0.25)
    mat_btn = pbr_mat('mat_ctrl_btn', '#353945', roughness=0.35, metallic=0.35)
    # Recessed front bevel frame leaving z = +0.098 clear for Three.js label (0.42 x 0.14)
    add_beveled_box(ctrl, 'ctrl_housing', (0.0, 0.0, -0.004), (0.48, 0.175, 0.185), mat_body, bevel=0.014, segments=3)
    add_beveled_box(ctrl, 'ctrl_paddle_up', (-0.19, -0.02, 0.095), (0.065, 0.045, 0.032), mat_btn, bevel=0.005)
    add_beveled_box(ctrl, 'ctrl_paddle_dn', (0.19, -0.02, 0.095), (0.065, 0.045, 0.032), mat_btn, bevel=0.005)
    return ctrl


def _build_laptop(name: str, mac: bool) -> bpy.types.Object:
    """Precision unibody laptop matching exact lid pivot (0, 0.033, -0.36), rotX = -0.14, screen z = +0.025."""
    root = make_anchor(name)
    if mac:
        mat_chassis = pbr_mat('mat_mac_silver', '#c2c6ca', roughness=0.26, metallic=0.88)
        mat_key = pbr_mat('mat_mac_key', '#1d1f24', roughness=0.48)
        mat_pad = pbr_mat('mat_mac_trackpad', '#aeb3b8', roughness=0.22, metallic=0.75)
        mat_well = pbr_mat('mat_mac_well', '#16181c', roughness=0.62)
        mat_bezel = pbr_mat('mat_mac_bezel', '#101216', roughness=0.14, coat=0.6)
    else:
        mat_chassis = pbr_mat('mat_razer_black', '#1b1d21', roughness=0.34, metallic=0.68)
        mat_key = pbr_mat('mat_razer_key', '#141619', roughness=0.44)
        mat_pad = pbr_mat('mat_razer_pad', '#23262b', roughness=0.28, metallic=0.45)
        mat_well = pbr_mat('mat_razer_rgb', '#2be87a', roughness=0.3, emission='#27f27c', emission_strength=1.9)
        mat_bezel = pbr_mat('mat_razer_bezel', '#121418', roughness=0.28)

    mat_hinge = pbr_mat(f'mat_{name}_hinge', '#15171b', roughness=0.42, metallic=0.5)
    mat_port = pbr_mat(f'mat_{name}_port', '#0b0c0e', roughness=0.5)

    # Open aluminum riser with an unobstructed space under the laptop.
    mat_riser = pbr_mat('mat_laptop_riser', '#666d77', roughness=.38, metallic=.65)
    mat_grip = pbr_mat('mat_laptop_riser_grip', '#191b20', roughness=.84)
    riser_floor = .075 - LAPTOP_BASE_HEIGHT
    for side in (-1, 1):
        x = side*.37
        add_beveled_box(root, 'riser_foot', (x, riser_floor+.021, .049),
                        (.104, .042, .589), mat_riser, bevel=.012)
        add_tube(root, 'riser_upright', [(x, riser_floor+.03, -.225),
                 (x, riser_floor+.158, -.219), (x, -.092, -.143), (x, -.057, -.113)],
                 .041, mat_riser, bevel_res=2, curve_res=6)
        add_beveled_box(root, 'riser_top_rail', (x, -.062, .01),
                        (.098, .049, .598), mat_riser, bevel=.012)
        for z in (-.22, .23):
            add_beveled_box(root, 'riser_rubber_pad', (x, -.031, z),
                            (.073, .017, .110), mat_grip, bevel=.005)
    add_beveled_box(root, 'riser_crossbar', (0, riser_floor+.022, -.211),
                    (.79, .043, .092), mat_riser, bevel=.010)

    # CNC unibody lower base (1.13 x 0.046 x 0.77) + 4 rubber feet
    add_beveled_box(root, f'{name}_base', (0.0, 0.0, 0.0), (1.13, 0.046, 0.77), mat_chassis, bevel=0.014, segments=3)
    add_beveled_box(root, f'{name}_lip_notch', (0.0, 0.016, 0.382), (0.18, 0.012, 0.016), mat_hinge, bevel=0.003)

    # Recessed keyboard deck & glowing/matte keybed
    add_beveled_box(root, f'{name}_key_well', (0.0, 0.021, -0.075), (0.94, 0.008, 0.35), mat_well, bevel=0.003)

    # Sculpted 5x12 chiclet keycaps (plus wide spacebar row!)
    for row in range(5):
        kz = -0.215 + row * 0.068
        if row == 4:
            # Bottom modifier + spacebar row
            for kx, kw in [(-0.40, 0.09), (-0.29, 0.09), (-0.03, 0.38), (0.24, 0.09), (0.37, 0.13)]:
                add_beveled_box(root, f'{name}_k4_{kx:.2f}', (kx, 0.027, kz), (kw, 0.010, 0.052), mat_key, bevel=0.003, segments=2)
        else:
            cols = 12
            for col in range(cols):
                kx = -0.425 + col * 0.077
                kh = 0.038 if row == 0 else 0.052
                add_beveled_box(root, f'{name}_k_{row}_{col}', (kx, 0.027, kz), (0.064, 0.010, kh), mat_key, bevel=0.003, segments=2)

    # Precision glass trackpad + side USB-C ports
    add_beveled_box(root, f'{name}_trackpad', (0.0, 0.025, 0.23), (0.36, 0.006, 0.19), mat_pad, bevel=0.003)
    for sign in (-1, 1):
        for pz in (-0.22, -0.12):
            add_beveled_box(root, f'{name}_port_{sign}_{pz:.2f}', (sign * 0.562, 0.002, pz), (0.012, 0.014, 0.034), mat_port, bevel=0.002)

    # Central hinge barrel + angled thin display lid matching room.ts (lid at (0, 0.033, -0.36), rotX = -0.14)
    add_cyl(root, f'{name}_hinge', (0.0, 0.024, -0.355), 0.016, 0.84, mat_hinge, rot=(0.0, 0.0, math.pi / 2))
    lid = make_anchor(f'{name}_lid', root, (0.0, 0.033, -0.36), (-0.14, 0.0, 0.0))
    # Lid shell positioned behind z = +0.022 so Three.js label at z = +0.025 sits cleanly in front!
    add_beveled_box(lid, f'{name}_lid_shell', (0.0, 0.365, -0.004), (1.13, 0.73, 0.034), mat_chassis, bevel=0.011, segments=3)
    add_beveled_box(lid, f'{name}_screen_glass', (0.0, 0.365, 0.015), (1.09, 0.69, 0.008), mat_bezel, bevel=0.004)
    if not mac:
        # Glowing green Razer accent on back of lid
        mat_logo = pbr_mat('mat_razer_logo', '#36f57f', roughness=0.2, emission='#36f57f', emission_strength=2.6)
        add_cyl(lid, 'razer_lid_emblem', (0.0, 0.38, -0.022), 0.055, 0.006, mat_logo, rot=(math.pi / 2, 0.0, 0.0))
    return root


def build_macbook() -> bpy.types.Object:
    return _build_laptop('macbook', mac=True)


def build_razer() -> bpy.types.Object:
    return _build_laptop('razer', mac=False)


def build_ipod() -> bpy.types.Object:
    """iPod Classic with chrome back, acrylic faceplate, Click Wheel, and coiled white earbuds."""
    ipod = make_anchor('ipod')
    mat_chrome = pbr_mat('mat_ipod_chrome', '#d9dde2', roughness=0.08, metallic=0.96)
    mat_face = pbr_mat('mat_ipod_cream', '#ebe3d3', roughness=0.18, coat=0.65)
    mat_wheel = pbr_mat('mat_ipod_wheel', '#557388', roughness=0.52)
    mat_bezel = pbr_mat('mat_ipod_bezel', '#1b2636', roughness=0.22)
    mat_cord = pbr_mat('mat_earbud_cord', '#f0ece1', roughness=0.45)

    # Lower mirror-chrome tub + upper pearl acrylic faceplate (total height ~0.056 so Three.js LCD at y=0.064 sits right above!)
    add_beveled_box(ipod, 'ipod_chrome_back', (0.0, 0.015, 0.0), (0.262, 0.030, 0.412), mat_chrome, bevel=0.014, segments=3)
    add_beveled_box(ipod, 'ipod_front_plate', (0.0, 0.038, 0.0), (0.258, 0.028, 0.408), mat_face, bevel=0.010, segments=3)
    # Display glass frame around (0, y=0.055, z=-0.085)
    add_beveled_box(ipod, 'ipod_lcd_bezel', (0.0, 0.054, -0.085), (0.214, 0.008, 0.166), mat_bezel, bevel=0.003)
    # Tactile Click Wheel + center button
    add_cyl(ipod, 'ipod_click_wheel', (0.0, 0.054, 0.088), 0.084, 0.008, mat_wheel, verts=36, bevel=0.002)
    add_cyl(ipod, 'ipod_center_btn', (0.0, 0.057, 0.088), 0.034, 0.008, mat_face, verts=28, bevel=0.002)
    # Top 3.5mm headphone plug + graceful white earphone cord & earbuds
    add_cyl(ipod, 'ipod_jack_plug', (0.078, 0.032, -0.225), 0.014, 0.048, mat_cord, rot=(math.pi / 2, 0.0, 0.0))
    add_tube(
        ipod,
        'ipod_earphone_cable',
        [
            (0.078, 0.032, -0.245),
            (0.16, 0.018, -0.28),
            (0.26, 0.012, -0.14),
            (0.28, 0.012, 0.06),
            (0.21, 0.012, 0.20),
        ],
        radius=0.0065,
        mat=mat_cord,
    )
    for idx, (ex, ez, erot) in enumerate([(0.19, 0.23, 0.4), (0.24, 0.22, -0.3)]):
        add_ellipsoid(ipod, f'earbud_head_{idx}', (ex, 0.020, ez), (0.018, 0.016, 0.022), mat_cord, subdivisions=2, rot=(0.0, erot, 0.0))
        add_cyl(ipod, f'earbud_stem_{idx}', (ex, 0.014, ez - 0.022), 0.006, 0.032, mat_cord, rot=(math.pi / 2, erot, 0.0))
    return ipod


def build_phone() -> bpy.types.Object:
    """Brushed titanium smartphone resting on NAS (screen plane at y = 0.024 stays clear)."""
    phone = make_anchor('phone')
    mat_ti = pbr_mat('mat_phone_titanium', '#bcb4aa', roughness=0.30, metallic=0.86)
    mat_glass = pbr_mat('mat_phone_glass', '#11161e', roughness=0.14, coat=0.7)
    add_beveled_box(phone, 'phone_frame', (0.0, 0.0, 0.0), (0.50, 0.030, 0.27), mat_ti, bevel=0.014, segments=3)
    add_beveled_box(phone, 'phone_screen_glass', (0.0, 0.016, 0.0), (0.482, 0.006, 0.252), mat_glass, bevel=0.008, segments=2)
    # Side buttons
    add_beveled_box(phone, 'phone_btn_pwr', (-0.08, 0.0, -0.137), (0.055, 0.010, 0.008), mat_ti, bevel=0.002)
    add_beveled_box(phone, 'phone_btn_vol', (0.05, 0.0, 0.137), (0.075, 0.010, 0.008), mat_ti, bevel=0.002)
    return phone
