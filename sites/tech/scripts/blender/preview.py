"""Studio / Diorama Cycles preview renderer for visual QA of 3D room assets."""

from __future__ import annotations

import math
import os
import sys

import bpy
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from lib import hex_rgb, reset_scene, t_vec


def setup_studio_lighting() -> None:
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 28
    scene.cycles.use_denoising = True

    world = bpy.data.worlds.new('StudioWorld')
    scene.world = world
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*hex_rgb('#252026'), 1.0)
    bg.inputs['Strength'].default_value = 0.85

    # Warm sun / key light matching Three.js room sun (2, 8, 5)
    sun_data = bpy.data.lights.new('KeySun', type='AREA')
    sun_data.energy = 850.0
    sun_data.size = 6.0
    sun_data.color = hex_rgb('#ffe0b5')
    sun = bpy.data.objects.new('KeySun', sun_data)
    scene.collection.objects.link(sun)
    sun.location = t_vec(4.0, 8.5, 6.0)
    direction = t_vec(0.94, 1.5, -0.5) - sun.location
    sun.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

    # Cool moonlight fill from window side
    moon_data = bpy.data.lights.new('MoonFill', type='AREA')
    moon_data.energy = 220.0
    moon_data.size = 3.5
    moon_data.color = hex_rgb('#9bb8ff')
    moon = bpy.data.objects.new('MoonFill', moon_data)
    scene.collection.objects.link(moon)
    moon.location = t_vec(-4.2, 3.2, 0.4)
    mdir = t_vec(0.5, 1.4, 0.2) - moon.location
    moon.rotation_euler = mdir.to_track_quat('-Z', 'Y').to_euler()

    # Warm coral rim light matching Three.js rim (3.8, 3, -1.4)
    rim_data = bpy.data.lights.new('WarmRim', type='POINT')
    rim_data.energy = 140.0
    rim_data.shadow_soft_size = 1.2
    rim_data.color = hex_rgb('#ff8c7a')
    rim = bpy.data.objects.new('WarmRim', rim_data)
    scene.collection.objects.link(rim)
    rim.location = t_vec(3.8, 3.2, -1.4)


def render_ortho(out_path: str, cam_three: tuple[float, float, float],
                 target_three: tuple[float, float, float],
                 ortho_scale: float = 14.8,
                 res: tuple[int, int] = (1280, 820)) -> None:
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new('PreviewCam')
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = ortho_scale
    cam = bpy.data.objects.new('PreviewCam', cam_data)
    scene.collection.objects.link(cam)
    cam.location = t_vec(*cam_three)
    look = t_vec(*target_three) - cam.location
    cam.rotation_euler = look.to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam

    scene.render.resolution_x = res[0]
    scene.render.resolution_y = res[1]
    scene.render.image_settings.file_format = 'PNG'
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam, do_unlink=True)
    bpy.data.cameras.remove(cam_data)


if __name__ == '__main__':
    out_dir = sys.argv[sys.argv.index('--') + 1]
    reset_scene()
    from lib import link_obj, make_anchor
    from room_shell import build_room_shell
    from desk_zone import (
        LAPTOP_BASE_HEIGHT,
        build_desk_base,
        build_desk_top,
        build_ipod,
        build_lift_control,
        build_macbook,
        build_phone,
        build_razer,
    )

    build_room_shell()
    desk = make_anchor('preview_desk', None, (-3.62, 0.0, 0.55), (0.0, math.pi / 2.0, 0.0))
    link_obj(build_desk_base(), desk, (0.0, 0.0, 0.0))
    top = make_anchor('preview_top', desk, (0.0, 1.55, 0.0))
    link_obj(build_desk_top(), top, (0.0, 0.0, 0.0))
    link_obj(build_lift_control(), top, (1.77, -0.09, 1.12))
    link_obj(build_razer(), top, (-.89, LAPTOP_BASE_HEIGHT, -.22), (0.0, 0.12, 0.0))
    link_obj(build_macbook(), top, (.65, LAPTOP_BASE_HEIGHT, -.22), (0.0, -0.15, 0.0))
    link_obj(build_ipod(), top, (-.30, .084, .73), (0.0, -0.24, 0.0))
    link_obj(build_phone(), top, (-1.60, .101, .72), (0.0, -0.12, 0.0))
    from desk_portrait import build_aeron, build_desk_portrait

    for build in (build_aeron, build_desk_portrait):
        link_obj(build(), desk, (.80, 0, 1.70), (0, math.pi + .19, 0))

    from cats_zone import build_all_cats
    all_cats = build_all_cats()
    for cid, cside in [('nisya', -1), ('mars', 1)]:
        parts = all_cats[cid]
        p_grp = link_obj(parts['perch'], top, (cside * 2.86, .37, .55))
        pet_grp = make_anchor(f'preview_pet_{cid}', p_grp, (0.0, 0.16, 0.008), (0.0, cside * 0.25, 0.0))
        link_obj(parts['body'], pet_grp, (0.0, 0.0, 0.0))
        link_obj(parts['head'], pet_grp, (-0.235, 0.108, 0.086), (0.0, -0.18, 0.0))
        link_obj(parts['tail'], pet_grp, (0.37, 0.08, -0.05))

    from lounge_and_walls import (
        build_coffee_table,
        build_dualsense,
        build_media_console,
        build_pegboard_gear,
        build_pinboard_frame,
        build_ps5,
        build_skateboard,
        build_snowboard,
        build_sofa,
        build_tv,
    )

    media = make_anchor('preview_media', None, (1.23, 0.0, -2.20))
    link_obj(build_media_console(), media)
    link_obj(build_tv(), media, (-0.30, 1.99, 0.0))
    link_obj(build_ps5(), media, (1.43, 1.39, 0.06))
    link_obj(build_dualsense(), media, (0.82, 0.99, 0.31))
    link_obj(build_sofa(), None, (0.93, 0.0, 2.38))
    link_obj(build_coffee_table(), None, (0.93, 0.0, 0.50))
    link_obj(build_pinboard_frame(), None, (-2.36, 3.10, -3.43))
    link_obj(build_pegboard_gear(), None, (3.52, 3.32, -3.40))
    link_obj(build_skateboard(), None, (5.02, 2.95, -3.37), (0.0, 0.0, -0.17))
    link_obj(build_snowboard(), None, (6.00, 2.70, -3.37), (0.0, 0.0, -0.14))

    setup_studio_lighting()
    render_ortho(os.path.join(out_dir, '03b_nisya_v2.png'), (-0.17, 3.10, 4.53), (-3.07, 2.13, 3.41), ortho_scale=1.48, res=(1024, 768))
    render_ortho(os.path.join(out_dir, '03b_mars_v2.png'), (-0.17, 3.10, -1.19), (-3.07, 2.13, -2.31), ortho_scale=1.48, res=(1024, 768))
    render_ortho(os.path.join(out_dir, '04_lounge_ps5_sofa.png'), (6.2, 5.8, 6.8), (1.15, 1.15, -0.20), ortho_scale=6.2, res=(1280, 860))
    render_ortho(os.path.join(out_dir, '05_walls_gear_boards.png'), (6.8, 4.4, 4.5), (4.65, 3.05, -3.35), ortho_scale=4.4, res=(1280, 860))
    angle, pitch = 0.69, 0.50
    cx = 0.94 + 20.0 * math.sin(angle) * math.cos(pitch)
    cy = 1.85 + 20.0 * math.sin(pitch)
    cz = 20.0 * math.cos(angle) * math.cos(pitch)
    render_ortho(os.path.join(out_dir, '06_full_room_diorama.png'), (cx, cy, cz), (0.94, 1.85, 0.0), ortho_scale=14.8, res=(1440, 920))
