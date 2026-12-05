"""Core Blender 5.3 3D modeling, coordinate conversion, and PBR texture toolkit.

Coordinate convention:
All public placement helpers (`t_vec`, `t_euler`, `make_anchor`, `add_box`, `add_cyl`, etc.)
accept **Three.js local coordinates** `(x, y, z)` where:
  +X = right
  +Y = up
  +Z = forward (towards viewer)

Internally they convert to Blender Z-up coordinates `(x, -z, y)` so that when Blender exports
with `export_yup=True`, every node and vertex lands at the EXACT Three.js coordinate `(x, y, z)`!
"""

from __future__ import annotations

import math
from typing import Iterable, Sequence

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate conversion: Three.js (X right, Y up, Z front) -> Blender (X right, Y back, Z up)
# ---------------------------------------------------------------------------

def t_vec(x: float, y: float, z: float) -> Vector:
    """Convert Three.js position (x, y, z) to Blender Z-up position (x, -z, y)."""
    return Vector((float(x), float(-z), float(y)))


def t_scale(sx: float, sy: float, sz: float) -> Vector:
    """Convert Three.js scale (sx, sy, sz) to Blender Z-up scale (sx, sz, sy)."""
    return Vector((float(sx), float(sz), float(sy)))


def t_euler(rx: float = 0.0, ry: float = 0.0, rz: float = 0.0) -> Euler:
    """Convert Three.js XYZ Euler (rx, ry, rz) to equivalent Blender rotation.

    In Three.js default Euler order is 'XYZ' (intrinsic XYZ = extrinsic ZYX).
    Conjugating R_T by M = Rx(+pi/2) (where v_B = M @ v_T):
      Rx_T(a) -> Rx_B(a)
      Ry_T(b) -> Rz_B(b)
      Rz_T(c) -> Ry_B(-c)
    Intrinsic XYZ in T becomes intrinsic XZY in B, which we convert to standard Blender XYZ Euler!
    """
    m_x = Matrix.Rotation(rx, 3, 'X')
    m_y = Matrix.Rotation(ry, 3, 'Z')
    m_z = Matrix.Rotation(-rz, 3, 'Y')
    mat = m_x @ m_y @ m_z
    return mat.to_euler('XYZ')


def reset_scene() -> None:
    """Clear all objects, meshes, materials, images, lights, cameras."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_anchor(name: str, parent: bpy.types.Object | None = None,
                pos: tuple[float, float, float] = (0.0, 0.0, 0.0),
                rot: tuple[float, float, float] = (0.0, 0.0, 0.0)) -> bpy.types.Object:
    """Create a named Empty anchor in Three.js coordinates."""
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_size = 0.15
    bpy.context.scene.collection.objects.link(empty)
    if parent is not None:
        empty.parent = parent
    empty.location = t_vec(*pos)
    empty.rotation_euler = t_euler(*rot)
    return empty


def link_obj(obj: bpy.types.Object, parent: bpy.types.Object | None,
             pos: tuple[float, float, float] = (0.0, 0.0, 0.0),
             rot: tuple[float, float, float] = (0.0, 0.0, 0.0)) -> bpy.types.Object:
    if obj.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    obj.location = t_vec(*pos)
    obj.rotation_euler = t_euler(*rot)
    return obj


# ---------------------------------------------------------------------------
# Color & Procedural PBR Image Texture Generators (packed into GLB!)
# ---------------------------------------------------------------------------

def hex_rgb(color: str) -> tuple[float, float, float]:
    c = color.lstrip('#')
    sr, sg, sb = int(c[0:2], 16) / 255.0, int(c[2:4], 16) / 255.0, int(c[4:6], 16) / 255.0

    def srgb_to_lin(v: float) -> float:
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return (srgb_to_lin(sr), srgb_to_lin(sg), srgb_to_lin(sb))


def hex_srgb_np(color: str) -> np.ndarray:
    c = color.lstrip('#')
    return np.array([int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)], dtype=np.float32) / 255.0


def _hash2d(ix: np.ndarray, iy: np.ndarray, seed: int = 0) -> np.ndarray:
    n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = n ^ (n >> 16)
    return (n.astype(np.float32)) / 4294967295.0


def tileable_noise(w: int, h: int, freq_x: int, freq_y: int, seed: int = 1) -> np.ndarray:
    """Fast smooth periodic value noise in [0, 1] of shape (h, w)."""
    xs = np.linspace(0.0, freq_x, w, endpoint=False, dtype=np.float32)
    ys = np.linspace(0.0, freq_y, h, endpoint=False, dtype=np.float32)
    gx, gy = np.meshgrid(xs, ys)
    ix = np.floor(gx).astype(np.int64)
    iy = np.floor(gy).astype(np.int64)
    fx = gx - ix
    fy = gy - iy
    ux = fx * fx * (3.0 - 2.0 * fx)
    uy = fy * fy * (3.0 - 2.0 * fy)

    ix0 = ix % freq_x
    ix1 = (ix + 1) % freq_x
    iy0 = iy % freq_y
    iy1 = (iy + 1) % freq_y

    v00 = _hash2d(ix0, iy0, seed)
    v10 = _hash2d(ix1, iy0, seed)
    v01 = _hash2d(ix0, iy1, seed)
    v11 = _hash2d(ix1, iy1, seed)

    a = v00 * (1.0 - ux) + v10 * ux
    b = v01 * (1.0 - ux) + v11 * ux
    return a * (1.0 - uy) + b * uy


def fbm_noise(w: int, h: int, base_fx: int = 4, base_fy: int = 4, octaves: int = 4, seed: int = 1) -> np.ndarray:
    total = np.zeros((h, w), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for i in range(octaves):
        fx = max(1, base_fx * (2 ** i))
        fy = max(1, base_fy * (2 ** i))
        total += amp * tileable_noise(w, h, fx, fy, seed + i * 37)
        norm += amp
        amp *= 0.5
    return total / norm


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    """Convert (h, w) height map in [0,1] to tangent-space normal RGBA in [0,1]."""
    dy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    dx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    nx = -dx * strength
    ny = -dy * strength
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgba = np.ones((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[..., 0] = (nx * inv_len) * 0.5 + 0.5
    rgba[..., 1] = (ny * inv_len) * 0.5 + 0.5
    rgba[..., 2] = (nz * inv_len) * 0.5 + 0.5
    return rgba


def make_image(name: str, rgba: np.ndarray, non_color: bool = False) -> bpy.types.Image:
    """Create a packed Blender Image from an (H, W, 4) float32 array in [0, 1]."""
    if name in bpy.data.images:
        return bpy.data.images[name]
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False)
    img.colorspace_settings.name = 'Non-Color' if non_color else 'sRGB'
    flat = np.clip(rgba, 0.0, 1.0).astype(np.float32).ravel()
    img.pixels.foreach_set(flat)
    img.pack()
    return img


# ---------------------------------------------------------------------------
# Material Cache & Builders
# ---------------------------------------------------------------------------

_MAT_CACHE: dict[str, bpy.types.Material] = {}


def pbr_mat(
    name: str,
    color: str = '#cccccc',
    roughness: float = 0.55,
    metallic: float = 0.0,
    emission: str | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.0,
    coat_roughness: float = 0.15,
    sheen: float = 0.0,
    alpha: float = 1.0,
    base_img: bpy.types.Image | None = None,
    normal_img: bpy.types.Image | None = None,
    normal_strength: float = 0.45,
    rough_img: bpy.types.Image | None = None,
    uv_scale: tuple[float, float] = (1.0, 1.0),
) -> bpy.types.Material:
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*hex_rgb(color), 1.0)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    if coat > 0.0:
        bsdf.inputs['Coat Weight'].default_value = coat
        bsdf.inputs['Coat Roughness'].default_value = coat_roughness
    if sheen > 0.0:
        bsdf.inputs['Sheen Weight'].default_value = sheen
        bsdf.inputs['Sheen Roughness'].default_value = 0.65
    if emission is not None and emission_strength > 0.0:
        bsdf.inputs['Emission Color'].default_value = (*hex_rgb(emission), 1.0)
        bsdf.inputs['Emission Strength'].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs['Alpha'].default_value = alpha
        mat.blend_method = 'BLEND' if hasattr(mat, 'blend_method') else 'HASHED'

    mapping_out = None
    if uv_scale != (1.0, 1.0) and any(x is not None for x in (base_img, normal_img, rough_img)):
        uv_node = nodes.new('ShaderNodeTexCoord')
        map_node = nodes.new('ShaderNodeMapping')
        map_node.inputs['Scale'].default_value = (uv_scale[0], uv_scale[1], 1.0)
        links.new(uv_node.outputs['UV'], map_node.inputs['Vector'])
        mapping_out = map_node.outputs['Vector']

    if base_img is not None:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = base_img
        if mapping_out is not None:
            links.new(mapping_out, tex.inputs['Vector'])
        links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])

    if rough_img is not None:
        rtex = nodes.new('ShaderNodeTexImage')
        rtex.image = rough_img
        if mapping_out is not None:
            links.new(mapping_out, rtex.inputs['Vector'])
        links.new(rtex.outputs['Color'], bsdf.inputs['Roughness'])

    if normal_img is not None:
        ntex = nodes.new('ShaderNodeTexImage')
        ntex.image = normal_img
        if mapping_out is not None:
            links.new(mapping_out, ntex.inputs['Vector'])
        nmap = nodes.new('ShaderNodeNormalMap')
        nmap.inputs['Strength'].default_value = normal_strength
        links.new(ntex.outputs['Color'], nmap.inputs['Color'])
        links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])

    _MAT_CACHE[name] = mat
    return mat


def wood_mat(name: str, dark_hex: str, light_hex: str, roughness: float = 0.42,
             coat: float = 0.18, seed: int = 10, uv_scale: tuple[float, float] = (1.0, 1.0)) -> bpy.types.Material:
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    w, h = 256, 256
    xs = np.linspace(0.0, 1.0, w, endpoint=False, dtype=np.float32)
    ys = np.linspace(0.0, 1.0, h, endpoint=False, dtype=np.float32)
    gx, gy = np.meshgrid(xs, ys)
    warp = fbm_noise(w, h, 3, 6, octaves=4, seed=seed)
    fine = tileable_noise(w, h, 6, 96, seed=seed + 99)
    rings = 0.5 + 0.5 * np.sin((gy * 18.0 + warp * 5.5 + gx * 1.5) * math.pi * 2.0)
    grain = np.clip(rings * 0.62 + fine * 0.38, 0.0, 1.0)

    c0 = hex_srgb_np(dark_hex)
    c1 = hex_srgb_np(light_hex)
    rgb = c0[None, None, :] * (1.0 - grain[..., None]) + c1[None, None, :] * grain[..., None]
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)

    base = make_image(f'{name}_albedo', rgba, non_color=False)
    nrm = make_image(f'{name}_normal', height_to_normal(grain * 0.6 + fine * 0.4, strength=1.8), non_color=True)
    return pbr_mat(name, light_hex, roughness=roughness, coat=coat, coat_roughness=0.28,
                   base_img=base, normal_img=nrm, normal_strength=0.28, uv_scale=uv_scale)


def fabric_mat(name: str, base_hex: str, accent_hex: str, roughness: float = 0.88,
               weave_freq: int = 64, seed: int = 21, uv_scale: tuple[float, float] = (2.0, 2.0)) -> bpy.types.Material:
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    w, h = 256, 256
    xs = np.linspace(0.0, weave_freq * math.pi * 2.0, w, endpoint=False, dtype=np.float32)
    ys = np.linspace(0.0, weave_freq * math.pi * 2.0, h, endpoint=False, dtype=np.float32)
    gx, gy = np.meshgrid(xs, ys)
    warp = 0.5 + 0.5 * np.sin(gx) * (0.65 + 0.35 * np.cos(gy * 0.5))
    weft = 0.5 + 0.5 * np.sin(gy) * (0.65 + 0.35 * np.cos(gx * 0.5))
    fuzz = fbm_noise(w, h, 8, 8, octaves=4, seed=seed)
    weave = np.clip(0.45 * warp + 0.45 * weft + 0.35 * (fuzz - 0.5), 0.0, 1.0)

    c0 = hex_srgb_np(base_hex)
    c1 = hex_srgb_np(accent_hex)
    t = np.clip(weave * 0.55 + fuzz * 0.45, 0.0, 1.0)[..., None]
    rgb = c0[None, None, :] * (1.0 - t) + c1[None, None, :] * t
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)

    base = make_image(f'{name}_albedo', rgba, non_color=False)
    nrm = make_image(f'{name}_normal', height_to_normal(weave, strength=3.0), non_color=True)
    return pbr_mat(name, base_hex, roughness=roughness, sheen=0.45,
                   base_img=base, normal_img=nrm, normal_strength=0.48, uv_scale=uv_scale)


def plaster_mat(name: str, base_hex: str, shade_hex: str, roughness: float = 0.84,
                seed: int = 33, uv_scale: tuple[float, float] = (2.0, 2.0)) -> bpy.types.Material:
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    w, h = 256, 256
    macro = fbm_noise(w, h, 3, 3, octaves=4, seed=seed)
    micro = tileable_noise(w, h, 64, 64, seed=seed + 17)
    blend = np.clip(macro * 0.72 + micro * 0.28, 0.0, 1.0)[..., None]
    c0 = hex_srgb_np(shade_hex)
    c1 = hex_srgb_np(base_hex)
    rgb = c0[None, None, :] * (1.0 - blend) + c1[None, None, :] * blend
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=-1)

    base = make_image(f'{name}_albedo', rgba, non_color=False)
    nrm = make_image(f'{name}_normal', height_to_normal(micro * 0.65 + macro * 0.35, strength=1.2), non_color=True)
    return pbr_mat(name, base_hex, roughness=roughness, base_img=base, normal_img=nrm,
                   normal_strength=0.10, uv_scale=uv_scale)


# ---------------------------------------------------------------------------
# High-Detail Mesh Builders (Beveled, Smooth-Shaded, Auto-UV'd!)
# ---------------------------------------------------------------------------

def _apply_auto_uv(mesh: bpy.types.Mesh) -> None:
    """Box-project UVs directly in BMesh so every beveled mesh has clean UVs without context ops."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * 0.5 + 0.5, co.y * 0.5 + 0.5
            elif ax >= ay:
                u, v = co.y * 0.5 + 0.5, co.z * 0.5 + 0.5
            else:
                u, v = co.x * 0.5 + 0.5, co.z * 0.5 + 0.5
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def finalize_mesh(obj: bpy.types.Object, mat: bpy.types.Material | None = None,
                  smooth: bool = True, auto_uv: bool = True) -> bpy.types.Object:
    mesh = obj.data
    if auto_uv and len(mesh.uv_layers) == 0:
        _apply_auto_uv(mesh)
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    if mat is not None:
        if len(mesh.materials) == 0:
            mesh.materials.append(mat)
        else:
            mesh.materials[0] = mat
    return obj


def add_beveled_box(
    parent: bpy.types.Object | None,
    name: str,
    pos: tuple[float, float, float],
    size: tuple[float, float, float],
    mat: bpy.types.Material,
    bevel: float = 0.012,
    segments: int = 3,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a beveled box in Three.js coordinates: size = (width_X, height_Y, depth_Z)."""
    wx, hy, dz = size
    # In Blender Z-up: X = wx, Y = dz, Z = hy
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((wx, dz, hy)), verts=bm.verts)
    max_b = min(wx, dz, hy) * 0.42
    actual_b = min(bevel, max_b)
    if actual_b > 1e-5 and segments > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=actual_b,
            segments=segments,
            profile=0.5,
            affect='EDGES',
        )
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent, pos=pos, rot=rot)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def add_cyl(
    parent: bpy.types.Object | None,
    name: str,
    pos: tuple[float, float, float],
    radius: float,
    height: float,
    mat: bpy.types.Material,
    r_top: float | None = None,
    verts: int = 28,
    bevel: float = 0.004,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a vertical cylinder (along Three.js +Y / Blender +Z) with beveled end caps."""
    rt = radius if r_top is None else r_top
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=verts,
        radius1=radius,
        radius2=rt,
        depth=height,
    )
    max_b = min(radius, max(rt, 1e-4), height * 0.4) * 0.45
    actual_b = min(bevel, max_b)
    if actual_b > 1e-5:
        cap_edges = [e for e in bm.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.z - e.link_faces[1].normal.z) > 0.4]
        if cap_edges:
            bmesh.ops.bevel(bm, geom=cap_edges, offset=actual_b, segments=2, profile=0.5, affect='EDGES')
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent, pos=pos, rot=rot)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def add_tube(
    parent: bpy.types.Object | None,
    name: str,
    points_three: Sequence[tuple[float, float, float]],
    radius: float,
    mat: bpy.types.Material,
    bevel_res: int = 6,
    curve_res: int = 16,
    taper_end: float | None = None,
    pos: tuple[float, float, float] = (0.0, 0.0, 0.0),
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a smooth NURBS/Bezier cable, wire, stem, or tail converted cleanly to a Mesh."""
    curve_data = bpy.data.curves.new(f'{name}_curve', type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = curve_res
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = bevel_res
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new('CATMULL_ROM' if False else 'NURBS')
    pts = [t_vec(*p) for p in points_three]
    spline.points.add(len(pts) - 1)
    for i, pt in enumerate(pts):
        spline.points[i].co = (pt.x, pt.y, pt.z, 1.0)
        if taper_end is not None and len(pts) > 1:
            t = i / (len(pts) - 1)
            spline.points[i].radius = (1.0 - t) + taper_end * t
    spline.use_endpoint_u = True
    spline.order_u = min(4, len(pts))

    temp_obj = bpy.data.objects.new(f'{name}_temp', curve_data)
    bpy.context.scene.collection.objects.link(temp_obj)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    eval_obj = temp_obj.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(eval_obj)
    mesh.name = f'{name}_mesh'
    bpy.data.objects.remove(temp_obj, do_unlink=True)
    bpy.data.curves.remove(curve_data)

    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent, pos=pos, rot=rot)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)


def add_ellipsoid(
    parent: bpy.types.Object | None,
    name: str,
    pos: tuple[float, float, float],
    radii: tuple[float, float, float],
    mat: bpy.types.Material,
    subdivisions: int = 3,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a smooth quad-sphere ellipsoid (no pinching at poles!) with Three.js radii (rx, ry, rz)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=(2 ** subdivisions) - 1, use_grid_fill=True)
    rx, ry, rz = radii
    for v in bm.verts:
        n = v.co.normalized()
        v.co = Vector((n.x * rx, n.y * rz, n.z * ry))
    mesh = bpy.data.meshes.new(f'{name}_mesh')
    bm.to_mesh(mesh)
    bm.free()
    _apply_auto_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, parent, pos=pos, rot=rot)
    return finalize_mesh(obj, mat, smooth=True, auto_uv=False)
