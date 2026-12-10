"""Build all modular 3D room assets, merge static sub-hierarchies for minimal draw calls, and export compact GLB."""

from __future__ import annotations

import os
import sys

import bmesh
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from lib import reset_scene
from room_shell import build_room_shell
from desk_zone import (
    build_desk_base,
    build_desk_top,
    build_ipod,
    build_lift_control,
    build_macbook,
    build_phone,
    build_razer,
)
from cats_zone import build_all_cats
from desk_portrait import build_aeron, build_desk_portrait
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


def _collect_descendants(root: bpy.types.Object) -> list[bpy.types.Object]:
    out: list[bpy.types.Object] = []
    for ch in root.children:
        out.append(ch)
        out.extend(_collect_descendants(ch))
    return out


def collapse_anchor_to_single_mesh(anchor: bpy.types.Object) -> bpy.types.Object:
    """Merge all descendant meshes under `anchor` into a single multi-material Mesh object named `anchor.name`."""
    bpy.context.view_layer.update()
    inv_root = anchor.matrix_world.inverted()
    descendants = _collect_descendants(anchor)
    mesh_objs = [o for o in descendants if o.type == 'MESH']

    combined_bm = bmesh.new()
    combined_uv = combined_bm.loops.layers.uv.verify()
    materials: list[bpy.types.Material] = []
    mat_index_map: dict[str, int] = {}

    for obj in mesh_objs:
        rel_mat = inv_root @ obj.matrix_world
        src_mesh = obj.data
        mat = src_mesh.materials[0] if len(src_mesh.materials) > 0 else None
        mat_idx = 0
        if mat is not None:
            if mat.name not in mat_index_map:
                mat_index_map[mat.name] = len(materials)
                materials.append(mat)
            mat_idx = mat_index_map[mat.name]

        temp_bm = bmesh.new()
        temp_bm.from_mesh(src_mesh)
        src_uv = temp_bm.loops.layers.uv.active
        bmesh.ops.transform(temp_bm, matrix=rel_mat, verts=temp_bm.verts)
        if rel_mat.determinant() < 0.0:
            bmesh.ops.reverse_faces(temp_bm, faces=list(temp_bm.faces))

        vert_map = {}
        for v in temp_bm.verts:
            nv = combined_bm.verts.new(v.co)
            vert_map[v.index] = nv
        temp_bm.verts.index_update()

        for f in temp_bm.faces:
            try:
                nf = combined_bm.faces.new([vert_map[v.index] for v in f.verts])
            except ValueError:
                continue
            nf.smooth = f.smooth
            nf.material_index = mat_idx
            if src_uv is not None:
                for src_loop, dst_loop in zip(f.loops, nf.loops):
                    dst_loop[combined_uv].uv = src_loop[src_uv].uv

        temp_bm.free()

    target_name = anchor.name
    # Remove descendants and old anchor
    for ch in reversed(descendants):
        bpy.data.objects.remove(ch, do_unlink=True)
    bpy.data.objects.remove(anchor, do_unlink=True)

    merged_mesh = bpy.data.meshes.new(f'{target_name}_merged_mesh')
    combined_bm.to_mesh(merged_mesh)
    combined_bm.free()
    for m in materials:
        merged_mesh.materials.append(m)

    merged_obj = bpy.data.objects.new(target_name, merged_mesh)
    bpy.context.scene.collection.objects.link(merged_obj)
    return merged_obj


def main() -> None:
    out_glb = sys.argv[sys.argv.index('--') + 1]
    reset_scene()

    anchors = [
        build_room_shell(),
        build_desk_base(),
        build_desk_top(),
        build_lift_control(),
        build_macbook(),
        build_razer(),
        build_ipod(),
        build_phone(),
        build_aeron(),
        build_desk_portrait(),
        build_media_console(),
        build_tv(),
        build_ps5(),
        build_dualsense(),
        build_sofa(),
        build_coffee_table(),
        build_pinboard_frame(),
        build_pegboard_gear(),
        build_skateboard(),
        build_snowboard(),
    ]
    cats = build_all_cats()
    for parts in cats.values():
        anchors.extend([parts['perch'], parts['body'], parts['head'], parts['tail']])

    for a in anchors:
        collapse_anchor_to_single_mesh(a)

    os.makedirs(os.path.dirname(out_glb), exist_ok=True)

    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='WEBP',
        export_image_quality=84,
    )
    size_mb = os.path.getsize(out_glb) / (1024 * 1024)
    print(f'EXPORTED_MERGED_GLB: {out_glb} ({size_mb:.2f} MB), top_objects={len(bpy.context.scene.objects)}')


if __name__ == '__main__':
    main()
