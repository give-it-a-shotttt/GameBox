"""배경 도구. 원근 카메라, 앞은 -Y, 뒤로 갈수록 +Y. 안개와 흐림은 bg.mjs가 깊이로 넣는다."""
from kit import *
import kit
import numpy as np
R = random.Random(7)
def big(name, bm, mt, m=M()):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(None); return put(me, m, mt)
def leaves(at, r, n, mt, size=.12, sq=(1, 1, 1), hang=0):
    """잎 뭉치: 작은 사각 잎을 공 모양으로 뿌린다"""
    vs = []; fs = []
    for i in range(n):
        d = V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * r * (.55 + .45 * R.random()); p = V(at) + V((d.x * sq[0], d.y * sq[1], d.z * sq[2])); a = V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1) - hang)).normalized(); b = a.cross(d.normalized() + V((.01, 0, .3))).normalized(); s = size * R.uniform(.6, 1.3); k = len(vs)
        vs += [p - a * s, p + b * s * .5, p + a * s, p - b * s * .5]; fs.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new('lv'); me.from_pydata(vs, [], fs); me.materials.append(None); return put(me, M(), mt)
def grass(x0, x1, y0, y1, n, mt, h=.3):
    vs = []; fs = []
    for i in range(n):
        x, y = R.uniform(x0, x1), R.uniform(y0, y1); a = R.uniform(0, 3.14); s = h * R.uniform(.5, 1.3); w = .025 + s * .06; k = len(vs); dx, dy = math.cos(a) * w, math.sin(a) * w; vs += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + R.uniform(-.4, .4) * s, y + R.uniform(-.3, .3) * s, s)]; fs.append((k, k + 1, k + 2))
    me = bpy.data.meshes.new('gr'); me.from_pydata(vs, [], fs); me.materials.append(None); return put(me, M(), mt)
def slabs(x0, x1, y0, y1, mt, w=1.0, d=.6, gap=.06, hz=.05, keep=1):
    y = y0
    while y < y1:
        dd = d * R.uniform(.75, 1.25); x = x0 - R.random() * w
        while x < x1:
            ww = w * R.uniform(.6, 1.5)
            if R.random() < keep: put(BOX(.16, .94, .94), T(x + ww / 2, y + dd / 2, R.uniform(-hz, hz) - .1) @ RX(R.uniform(-2, 2)) @ RY(R.uniform(-2, 2)) @ RZ(R.uniform(-3, 3)) @ S(ww - gap, dd - gap, .24), mt)
            x += ww
        y += dd
def tree(x, y, r, h, bark, lf, seed=0, lean=0, low=3.5, n=700, sz=.16):
    q = random.Random(seed); pts = [(x + lean * z / h + math.sin(z * .9 + seed) * r * .25, y, z) for z in [i * h / 8 for i in range(9)]]; tube(curve(pts, 20), [r * 1.7, r * 1.05, r * .95, r * .85, r * .7, r * .55], bark, 14)
    for i in range(7): a = i / 7 * 6.28 + q.random(); tube(curve([(x, y, .5 + q.random() * .5), (x + math.cos(a) * r * 1.5, y + math.sin(a) * r * 1.5, .16), (x + math.cos(a) * r * 3, y + math.sin(a) * r * 3, -.15)], 6), [r * .5, r * .3, .04], bark, 8)
    for i in range(6):
        z = low + (h - low) * i / 6 + q.random(); a = q.uniform(0, 6.28); l = q.uniform(1.4, 3) * (r * 1.2 + .4); e = (x + math.cos(a) * l, y + math.sin(a) * l * .7, z + l * q.uniform(.1, .5)); tube(curve([(x + lean * z / h, y, z - .4), ((x + e[0]) / 2, (y + e[1]) / 2, z + .2), e], 8), [r * .35, r * .2, .03], bark, 7)
        if lf: leaves(e, 1.2 * (r + .5), n, lf, sz, (1.2, 1, .6))
def pine(x, y, h, bark, lf, seed=0, r=1.6, n=260, sz=.17):
    q = random.Random(seed); tube([(x, y, 0), (x, y, h)], [.22 * h / 7, .05], bark, 8)
    for i in range(9): k = i / 9; leaves((x, y, h * (.22 + .8 * k)), r * (1 - k) + .15, int(n * (1 - k * .7)), lf, sz, (1, 1, .28), 1.4)
def bamboo(x, y, h, mt, lf, seed=0):
    q = random.Random(seed); lx = q.uniform(-.8, .8); n = int(h / .55); P = lambda t: (x + lx * t * t, y, h * t)
    for i in range(n): a, b = P(i / n), P((i + .93) / n); tube([a, b], .085, mt, 8); tube([P((i + .93) / n), P((i + 1) / n)], .1, mt, 8)
    for i in range(5): t = q.uniform(.45, 1); p = P(t); leaves((p[0] + q.uniform(-.5, .5), y, p[2]), .8, 60, lf, .24, (1, .6, .5), 1.2)
def stonelamp(x, y, mt, glow, s=1):
    m = T(x, y, 0) @ S(s); put(LATHE([(.4, 0), (.4, .14), (.22, .2), (.15, .3), (.14, .95), (.26, 1.05), (.34, 1.12), (.34, 1.2)], 8, False), m, mt)
    for a in range(4): put(BOX(.05), m @ RZ(45 + a * 90) @ T(.26, 0, 1.42) @ S(.08, .08, .44), mt)
    if glow: put(BOX(.1), m @ T(0, 0, 1.42) @ S(.3, .3, .36), glow)
    put(LATHE([(.3, 1.62), (.56, 1.66), (.55, 1.72), (.3, 1.84), (.1, 1.98), (.09, 2.12)], 8, False), m, mt)
def redgate(x, y, w, h, mt, dark):
    """홍살문: 두 기둥, 가로대 둘, 위로 뻗은 화살살"""
    for s in (-1, 1): put(CYL(.86), T(x + s * w / 2, y, h / 2) @ S(.24, .24, h), mt); put(CYL(1), T(x + s * w / 2, y, .22) @ S(.36, .36, .44), dark)
    for z, e in ((h * .84, .5), (h * .72, .4)): box(T(x, y, z), (w + e * 2, .24, .2), mt, .1)
    n = int(w / .34)
    for i in range(n + 1): u = -w / 2 + i * w / n; t = 1 + (.22 if abs(u) < .5 else 0); box(T(x + u, y, h * .84 + .28 * t), (.09, .09, 1.5 * t), mt, .05); cone(T(x + u, y, h * .84 + 1.03 * t), .08, .3, mt)
def wallstone(x0, x1, y, h, mt, s=.7, seed=0):
    q = random.Random(seed); z = 0
    while z < h:
        hh = s * q.uniform(.6, .9); x = x0
        while x < x1: w = s * q.uniform(.8, 1.6); put(ROCK(q.randrange(7), .14), T(x + w / 2, y + q.uniform(-.08, .08), z + hh / 2) @ S(w * .56, s * .5, hh * .58), mt); x += w
        z += hh * .92
def roof(x, y, z, w, d, tile, wood, h=1.3, curl=.5):
    """기와지붕: 처마가 들린 곡면과 기왓골"""
    n = int(w / .3)
    for i in range(n + 1):
        u = -1 + 2 * i / n; c = curl * abs(u) ** 3; X = x + u * w / 2; tube(curve([(X, y - d / 2, z + c), (X * .985 + x * .015, y - d * .28, z + h * .36 + c * .6), (X * .95 + x * .05, y, z + h + c * .4)], 6), .1, tile, 7)
    bm = bmesh.new(); g = []
    for i in range(17): u = -1 + i / 8; c = curl * abs(u) ** 3; g.append([bm.verts.new((x + u * w / 2 * (1 - .05 * t), y - d / 2 + t * d / 2, z - .05 + c * (1 - .6 * t) + h * (t * .55 + t * t * .45))) for t in (0, .33, .66, 1)])
    for a, b in zip(g, g[1:]):
        for i in range(3): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    big('rf', bm, tile); tube(curve([(x - w * .49, y, z + h + curl * .55), (x - w * .25, y, z + h + .16), (x, y, z + h + .12), (x + w * .25, y, z + h + .16), (x + w * .49, y, z + h + curl * .55)], 14), .17, tile, 8)
    box(T(x, y - d * .3, z - .12), (w * .9, d * .4, .14), wood)
def hill(x, y, w, h, mt, seed=0, d=3, n=40):
    bm = bmesh.new(); g = []
    for i in range(n + 1):
        u = -1 + 2 * i / n; g.append([bm.verts.new((x + u * w / 2, y + d * (t - 1) * 1.2, max(-.5, h * t * (max(0, 1 - abs(u) ** 1.7) ** .9) * (1 + .5 * noise.noise(V((u * 3 + seed, t * 2, seed)))) + .25 * h * noise.noise(V((u * 9, t * 5, seed + 4))) * t))) for t in (0, .25, .5, .75, 1)])
    for a, b in zip(g, g[1:]):
        for i in range(4): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
    smooth(bm, False); big('hill', bm, mt)
def lamp(x, y, z, c, e, r=.3):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = lin(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = (x, y, z); kit.COL.objects.link(o)
def sun(rx, rz, e, c, sh=True):
    l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = lin(c)[:3]; l.use_shadow = sh; l.angle = .03; o = bpy.data.objects.new('l', l); o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); kit.COL.objects.link(o)
def ambient(c, e):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(c); b.inputs[1].default_value = e
def snap(name, w=640, h=540, dist=21.6, cz=3.6, tz=2.3, fov=40, K=2, ortho=0, x=0):
    """물체는 투명 배경 위에 찍고 하늘은 bg.mjs가 그린다. 초점면은 y=0"""
    K = 1 if DRAFT else K; s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.eevee.taa_render_samples = 6 if DRAFT else 20; s.view_settings.view_transform = 'Standard'
    c = bpy.data.cameras.new('c'); c.clip_end = 400; o = bpy.data.objects.new('c', c); kit.COL.objects.link(o); o.location = (x, -dist, cz)
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho; o.rotation_euler = (math.pi / 2, 0, 0)
    else: c.angle = math.radians(fov); o.rotation_euler = (math.pi / 2 - math.atan2(cz - tz, dist), 0, 0)
    s.camera = o; r = s.render; r.resolution_x = w * K; r.resolution_y = h * K; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    m = bpy.data.materials.new('depth'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); cd = t.nodes.new('ShaderNodeCameraData'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 100; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); t.links.new(mr.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], u.inputs[0])
    s.view_layers[0].material_override = m; s.view_settings.view_transform = 'Raw'; r.image_settings.color_depth = '16'; r.filter_size = 0; s.eevee.taa_render_samples = 1; r.filepath = os.path.join(OUT, name + '.z.png'); bpy.ops.render.render(write_still=True); print('SCENE', name, flush=True)
