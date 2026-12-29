"""관절 인형을 격자로 세워 한 번에 찍는다. 도트 처리는 pixel.mjs가 한다."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from mathutils import Matrix as M, Vector as V
import bmesh
def base():
    global SPH, BOX, CYL, MAT
    reset(); s = bpy.context.scene
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1); SPH = bpy.context.object.data
    bpy.ops.mesh.primitive_cube_add(size=1); BOX = bpy.context.object.data; bm = bmesh.new(); bm.from_mesh(BOX); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.14, segments=2, affect='EDGES'); bm.to_mesh(BOX)
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=1, radius2=0, depth=1); CYL = bpy.context.object.data
    for o in list(s.collection.objects): bpy.data.objects.remove(o)
    for me in (SPH, CYL):
        for p in me.polygons: p.use_smooth = True
    MAT = bpy.data.materials.new('m'); MAT.use_nodes = True; t = MAT.node_tree; b = t.nodes['Principled BSDF']; i = t.nodes.new('ShaderNodeObjectInfo'); t.links.new(i.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = 0
    for me in (SPH, BOX, CYL): me.materials.clear(); me.materials.append(MAT)
def put(me, m, c):
    o = bpy.data.objects.new('p', me); o.matrix_world = m; o.color = lin(P.get(c, c)); bpy.context.scene.collection.objects.link(o)
T = lambda x, y, z: M.Translation((x, y, z))
S = lambda x, y=None, z=None: M.Diagonal((x, y or x, z or x, 1))
RX = lambda a: M.Rotation(math.radians(a), 4, 'X'); RY = lambda a: M.Rotation(math.radians(a), 4, 'Y'); RZ = lambda a: M.Rotation(math.radians(a), 4, 'Z')
def person(m, L, q):
    """L: 옷차림, q: 자세. 앞은 -Y. 각도는 앞으로 드는 쪽이 +"""
    f = L.get('fat', 1); m = m @ T(0, 0, .42 + q.get('z', 0)) @ RX(q.get('lean', 0)) @ RZ(q.get('twist', 0))
    put(BOX, m @ T(0, 0, .22) @ S(.46 * f, .34 * f, .46), L['top']); put(BOX, m @ T(0, 0, .02) @ S(.44 * f, .34 * f, .16), L['pants'])
    if L.get('belt'): put(BOX, m @ T(0, 0, .1) @ S(.49 * f, .37 * f, .08), L['belt'])
    for s, k in ((-1, 'l'), (1, 'r')):
        a = m @ T(s * .27 * f, 0, .36) @ RX(q.get('a' + k, 0)) @ RY(-s * q.get('s' + k, 12))
        put(SPH, a @ T(0, 0, -.12) @ S(.1, .1, .18), L['top']); put(SPH, a @ T(0, 0, -.32) @ S(.12 if not L.get('glove') else .16), L.get('glove', L['skin']))
        if k == 'r' and L.get('stick'): put(BOX, a @ T(0, -.02, -.2) @ S(.05, .05, 1.0), 'brown'); 
        g = m @ T(s * .13 * f, 0, 0) @ RX(q.get('g' + k, 0)); put(SPH, g @ T(0, 0, -.18) @ S(.1, .1, .17), L['pants']); put(BOX, g @ T(0, -.05, -.36) @ S(.18, .3, .14), L['shoe'])
    h = m @ T(0, 0, .52) @ RX(q.get('head', 0)) @ T(0, 0, .3); w = L.get('hs', 1)
    put(SPH, h @ S(.36 * w, .34 * w, .34 * w), L['skin'])
    for s in (-1, 1): put(SPH, h @ T(s * .14 * w, -.31 * w, .0) @ S(.05, .04, .075), 'ink')
    t = L.get('hat'); c = L.get('hair', 'brown')
    if t != 'bald': put(SPH, h @ T(0, .05, .08) @ S(.385 * w, .36 * w, .32 * w), c)
    if t == 'straw': put(CYL, h @ T(0, 0, .26) @ S(.62, .62, .28), 'gold'); put(SPH, h @ T(0, 0, .2) @ S(.62, .62, .06), 'gold')
    if t == 'horn':
        for s in (-1, 1): put(CYL, h @ T(s * .26, 0, .3) @ RY(s * 24) @ S(.1, .1, .4), 'cream')
    if t == 'band': put(SPH, h @ T(0, 0, .1) @ S(.4, .38, .08), L['belt'])
    if t == 'ears':
        for s in (-1, 1): put(SPH, h @ T(s * .24, .02, .32) @ S(.13, .08, .15), c)
    if t == 'crown':
        for i in range(5): put(CYL, h @ RZ(i * 72) @ T(0, .28, .38) @ S(.1, .1, .3), 'gold')
        put(SPH, h @ T(0, 0, .28) @ S(.33, .33, .08), 'gold')
    if t == 'cap': put(SPH, h @ T(0, 0, .14) @ S(.4, .38, .28), L['belt']); put(BOX, h @ T(0, -.4, .14) @ S(.4, .3, .06), L['belt'])
    if t == 'tail': put(SPH, h @ T(0, .4, -.02) @ S(.12, .14, .24), c)
    if t == 'cursor': put(CYL, h @ T(0, -.02, .42) @ RY(18) @ S(.2, .2, .42), 'white'); put(SPH, h @ T(0, 0, .2) @ S(.4, .38, .1), 'white')
    if L.get('cape'): put(BOX, m @ T(0, .24, .16) @ RX(-q.get('cape', 8)) @ S(.5, .06, .62), L['cape'])
def shoot(name, cols, rows, px, unit):
    s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.view_settings.view_transform = 'Standard'
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = unit * max(cols, rows); c.clip_end = 200; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = (unit * cols / 2, -60, -unit * rows / 2); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
    for r, e in (((50, -18, -28), 3.0), ((70, 30, 60), .8)):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.use_shadow = False; q = bpy.data.objects.new('l', l); q.rotation_euler = [math.radians(a) for a in r]; s.collection.objects.link(q)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    s.render.resolution_x = cols * px; s.render.resolution_y = rows * px; s.render.film_transparent = True; s.render.filter_size = 0; s.render.filepath = os.path.join(OUT, name + '.png'); s.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True); print('SHEET', name, cols, rows)
cell = lambda i, j, u, dz=-.8: T((i + .5) * u, 0, -(j + .5) * u + dz)
# ── 기우뚱 대결: 싸움꾼 아홉 ──
base(); U = 2.4; B = dict(al=58, ar=48, sl=8, sr=8, lean=8)
F = [B | dict(gl=14, gr=-14), B | dict(z=-.04, gl=18, gr=-18, al=64)] + [B | dict(gl=a, gr=-a, z=abs(a) * -.001) for a in (32, 10, -32, -10)] + [
  dict(ar=-50, al=70, twist=30, lean=0, gl=20, gr=-20), dict(ar=96, al=20, twist=-34, lean=16, gl=34, gr=-30, sr=0), dict(ar=80, al=30, twist=-20, lean=10, gl=30, gr=-26, sr=0),
  dict(ar=-30, al=-20, sl=50, sr=50, gl=40, gr=-10, z=.06), dict(ar=150, al=150, sl=10, sr=10, gl=50, gr=50, lean=-10, z=.05), dict(ar=-40, al=-60, sl=40, sr=40, lean=-24, head=-16, gl=30, gr=10), dict(ar=110, al=110, sl=-14, sr=-14, lean=12, z=-.12, gl=34, gr=-34), dict(ar=170, al=170, sl=20, sr=20, z=.02), dict(ar=150, al=150, sl=36, sr=36, z=.12, gl=16, gr=-16)]
W = [dict(top='coral', pants='navy', shoe='white', skin='skin', hair='brown', belt='gold', hat='band', glove='red'), dict(top='mint', pants='green', shoe='brown', skin='skin', hair='ink', belt='cream', hat='tail'), dict(top='pink', pants='violet', shoe='white', skin='ffc79a', hair='gold', belt='violet', hat='ears'), dict(top='white', pants='white', shoe='brown', skin='skin', hair='ink', belt='ink', hat='bald', fat=1.3),
  dict(top='gold', pants='brown', shoe='ink', skin='e0a878', hair='orange', belt='red', hat='cap'), dict(top='cyan', pants='ink', shoe='red', skin='skin', hair='white', belt='white', hat='straw'), dict(top='violet', pants='ink', shoe='gold', skin='a8e0b0', hair='ink', belt='gold', hat='horn', glove='green'), dict(top='dark', pants='black', shoe='steel', skin='c89070', hair='red', belt='steel', hat='band', fat=1.15, glove='steel'), dict(top='red', pants='gold', shoe='gold', skin='ffb48a', hair='cream', belt='gold', hat='crown', fat=1.35, cape='violet')]
for j, w in enumerate(W):
    for i, q in enumerate(F): person(cell(i, j, U) @ RZ(62), w, q)
shoot('fighters', len(F), len(W), 48, U)
# ── 위에서 내려다본 걷기: 복붙 용사, 양치기 ──
base(); U = 2.3; w4 = [dict(gl=a, gr=-a, al=-a, ar=a, z=abs(a) * .001) for a in (30, 0, -30, 0)]
for j, w in enumerate([dict(top='blue', pants='navy', shoe='white', skin='skin', hair='ink', belt='white', hat='cursor', cape='coral'), dict(top='cream', pants='green', shoe='brown', skin='skin', hair='brown', belt='coral', hat='straw', stick=1)]):
    for k, yaw in enumerate((0, 90, 180)):
        for i, q in enumerate(w4 + [dict(al=80, ar=80, lean=6)]): person(cell(k * 5 + i, j, U, -.7) @ RX(28) @ RZ(yaw), w, q | dict(cape=16))
shoot('walkers', 15, 2, 32, U)
# ── 용: 여덟 방향, 날갯짓 넷 ──
base(); U = 4.6
for j in range(8):
    for i, a in enumerate((34, 6, -26, 4)):
        m = cell(i, j, U, 0) @ RX(52) @ RZ(j * 45) @ T(0, .2, 0)
        for k in range(6): put(SPH, m @ T(math.sin(k * .7 + i * 1.5) * .06 * k, .5 + k * .3, -.02 * k) @ S(.34 - k * .048), 'red')
        put(CYL, m @ T(0, 2.3, -.1) @ RX(-90) @ S(.26, .1, .4), 'gold'); put(SPH, m @ S(.5, .72, .42), 'red'); put(SPH, m @ T(0, -.05, -.1) @ S(.38, .62, .38), 'gold'); put(SPH, m @ T(0, -.68, .16) @ S(.24, .34, .24), 'red'); put(SPH, m @ T(0, -1.02, .3) @ S(.32, .4, .28), 'red'); put(SPH, m @ T(0, -1.34, .22) @ S(.21, .22, .15), 'orange')
        for k in range(5): put(CYL, m @ T(0, -.5 + k * .36, .5 - abs(k - 1) * .05) @ S(.09, .16, .28), 'gold')
        for s in (-1, 1):
            put(CYL, m @ T(s * .2, -.78, .56) @ RX(-40) @ S(.08, .08, .4), 'cream'); put(SPH, m @ T(s * .2, -1.16, .46) @ S(.09, .1, .1), 'white'); put(SPH, m @ T(s * .21, -1.23, .47) @ S(.05, .06, .07), 'ink')
            g = m @ T(s * .36, -.1, .22) @ RY(-s * a); put(BOX, g @ T(s * .62, -.22, 0) @ RZ(-s * 12) @ S(1.3, .13, .1), 'redd' if 0 else 'b3262b')
            for k in range(3): put(BOX, g @ T(s * (.35 + k * .36), .2 - k * .06, -.02) @ RZ(s * (14 + k * 16)) @ S(.4, .95 - k * .16, .05), 'orange')
            g2 = g @ T(s * 1.2, -.3, 0) @ RY(-s * a * .7); put(BOX, g2 @ T(s * .3, .2, 0) @ RZ(s * 34) @ S(.7, .6, .05), 'orange')
shoot('dragon', 4, 8, 72, U)
