"""블렌더 스크립트 공통 도구. 앞은 +Y(웹에서는 -Z), 단위는 미터."""
import bpy, math, sys, os
OUT = sys.argv[sys.argv.index('--') + 1]
P = dict(ink='1d2340', white='ffffff', gray='9aa0b4', dark='2a2f45', steel='c3cadb', blue='5b8cff', navy='2b4aa0', coral='ff7a59', red='e5484d', gold='ffc53d', green='2e9e6a', mint='7fd69a', violet='8b5cf6', cyan='2a9bc8', orange='ff9a3d', cream='fff1d6', brown='8a5a3c', glass='22304f', pink='ffa9c0', skin='ffd9b8', black='15182a')
def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
_m = {}
def mat(n, glow=0, rough=.55, metal=0):
    k = f'{n}_{glow}_{metal}'
    m = bpy.data.materials.get(k)
    if m: return m
    m = bpy.data.materials.new(k); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; c = lin(P.get(n, n))
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if glow: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = glow
    return m
def fin(o, m, bev=0, seg=2, rot=None, smooth=True):
    if rot: o.rotation_euler = [math.radians(r) for r in rot]
    o.data.materials.clear(); o.data.materials.append(m if not isinstance(m, str) else mat(m))
    if bev:
        d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = seg; d.limit_method = 'ANGLE'; d.harden_normals = True
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        e = o.modifiers.new('w', 'WEIGHTED_NORMAL'); e.keep_sharp = True
    return o
def box(s, at, m, bev=.04, rot=None, taper=None, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if taper:  # 윗면을 줄인다 (x배, y배, y이동)
        for v in o.data.vertices:
            if v.co.z > 0: v.co.x *= taper[0]; v.co.y = v.co.y * taper[1] + (taper[2] if len(taper) > 2 else 0)
    return fin(o, m, bev, seg, rot)
def cyl(r, h, at, m, bev=.03, rot=None, n=20, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=at); return fin(bpy.context.object, m, bev, 2, rot)
def ball(r, at, m, s=(1, 1, 1), n=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=max(6, n // 2), radius=r, location=at); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, m)
def tor(R, r, at, m, rot=None, n=24, k=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=n, minor_segments=k, location=at); return fin(bpy.context.object, m, 0, 1, rot)
def join(name, parts, origin=(0, 0, 0)):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.scene.cursor.location = origin; bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); o.name = name; o.data.name = name; return o
def export(file):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, file), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False, export_animations=False, export_cameras=False, export_lights=False)
    print('MODEL', file, os.path.getsize(os.path.join(OUT, file)) // 1024, 'KB')
