"""고철 돌격대의 무대. levels.json의 땅과 발판 위에 긴 그림을 통째로 찍는다. 1칸 = 도트 하나 × U"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from scene import *
import kit, scene
U = .034; TILT = 11; UP = 300; DN = 80
LV = json.load(open('src/games/scrap-squad/levels.json')); P = lambda c: mat(c, 'plain'); MT_ = lambda c, c2='5a4438', s=2.5: mat(c, 'metal', c2, scale=s); GL = lambda c, g=1.1: mat(c, 'glow', glow=g)
def pano(name, w):
    K = 1 if DRAFT else 2; h = UP + DN; s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.eevee.taa_render_samples = 6 if DRAFT else 16; s.view_settings.view_transform = 'Standard'; a = math.radians(TILT); W = w * U
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = W; c.clip_end = 200; o = bpy.data.objects.new('c', c); kit.COL.objects.link(o); mid = (UP - DN) / 2 * U; o.location = (W / 2, -40 * math.cos(a) - mid * math.sin(a) * 0, 40 * math.sin(a) + mid / math.cos(a)); o.rotation_euler = (math.pi / 2 - a, 0, 0); s.camera = o
    r = s.render; r.resolution_x = w * K; r.resolution_y = h * K; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    m = bpy.data.materials.new('depth'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); cd = t.nodes.new('ShaderNodeCameraData'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 30; mr.inputs[2].default_value = 70; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); t.links.new(mr.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], u.inputs[0])
    s.view_layers[0].material_override = m; s.view_settings.view_transform = 'Raw'; r.image_settings.color_depth = '16'; r.filter_size = 0; s.eevee.taa_render_samples = 1; r.filepath = os.path.join(OUT, name + '.z.png'); bpy.ops.render.render(write_still=True); print('SCENE', name, flush=True)
def ground(L, front, top, deep, edge=.5, blk=1.1):
    """앞면은 큰 덩어리, 윗면은 얇은 판"""
    for x0, x1, h in L['ground']:
        a, b, z = x0 * U, x1 * U, h * U; put(BOX(0), T((a + b) / 2, 5.4, z / 2 - 2.2) @ S(b - a, 13, z + 4.2), deep); put(BOX(0), T((a + b) / 2, 7.4, z - .12) @ S(b - a, 8, .16), top); x = a
        while x < b - .02:
            w = min(blk * R.uniform(.8, 1.5), b - x)
            if b - x - w < .3: w = b - x
            zz = z - .16
            while zz > -3: hh = blk * R.uniform(.45, .75); put(BOX(.1, .97, .97), T(x + w / 2, -1.0, zz - hh / 2) @ S(w - .03, .7, hh - .03), front); zz -= hh
            put(BOX(.1), T(x + w / 2, .0, z - .1) @ RY(R.uniform(-.5, .5)) @ S(w - .01, 2.9, .2), top); put(BOX(.1), T(x + w / 2, 2.6, z - .12) @ S(w - .01, 2.6, .2), top); x += w
def pits(L, wall, spike, tip=None):
    for p, q in zip(L['ground'], L['ground'][1:]):
        if q[0] > p[1]:
            a, b = p[1] * U, q[0] * U; put(BOX(0), T((a + b) / 2, 2.4, -2.6) @ S(b - a + .2, .4, 4.6), wall); n = int((b - a) / .42)
            for k in range(n): cone(T(a + (k + .5) * (b - a) / n, R.uniform(-.6, .6), -2.4), .2, R.uniform(1.1, 1.5), spike)
def scatter(L, n, fn, y=(1.3, 3.6), x0=0):
    for i in range(n):
        x = R.uniform(x0, L['w'] * U); g = [q for q in L['ground'] if q[0] * U + .3 < x < q[1] * U - .3]
        if g: fn(x, R.uniform(*y), g[0][2] * U, i)
def hz(L, x): return next((g[2] * U for g in L['ground'] if g[0] * U <= x <= g[1] * U), -3)
def pile(x, y, z, i, s=1, cs=('8a6a4a', '6a7078', 'a85a3a', '5a7a88')):
    for k in range(int(9 * s)): m = T(x + R.uniform(-.7, .7) * s, y + R.uniform(-.3, .3), z + R.uniform(0, .5) * s) @ RZ(R.uniform(0, 360)) @ RX(R.uniform(-40, 40)); c = MT_(R.choice(cs)); R.random() < .5 and put(BOX(.08), m @ S(R.uniform(.3, .8), R.uniform(.2, .5), R.uniform(.08, .3)), c) or put(CYL(), m @ RX(80) @ S(.24, .24, .12), c)
def car(x, y, z, c, a=0): m = T(x, y, z) @ RZ(a); b = MT_(c, '6a4030', 2); put(BOX(.2, .9, .9), m @ T(0, 0, .45) @ S(2.5, 1.1, .5), b); put(BOX(.25, .7, .8), m @ T(-.1, 0, .9) @ S(1.4, 1, .5), b); put(BOX(.1, .74, .8), m @ T(-.1, -.04, .9) @ S(1.2, 1, .36), P('2a3440')); [put(CYL(), m @ T(k, -.5, .24) @ RX(90) @ S(.25, .25, .2), P('2a2830')) for k in (-.8, .8)]
# 1 사막 폐허
def m1(L):
    st = mat('d8b07a', 'stone', 'b08656', scale=1.3); top = mat('ecc88c', 'cloth', 'd8a868', scale=1.4); dp = P('9a6a44'); wd = mat('9a6a40', 'wood', '6a4428', scale=1.5); ground(L, st, top, dp); st2 = mat('e0bc8a', 'stone', 'b89064', top='f0d8a0', topw=.9, scale=1.5); cl = [mat(c, 'cloth') for c in ('d8583a', '3a8a9a', 'e8a838')]; gr = P('8a9a4a')
    pits(L, P('5a3828'), MT_('9aa0a8'))
    for i, (a, b, h) in enumerate(L['plats']):
        a, b, z = a * U, b * U, h * U; put(BOX(.06), T((a + b) / 2, .3, z - .13) @ S(b - a, 2, .26), wd); [put(BOX(.05), T(a + .3 + k * .62, -.72, z - .1) @ S(.5, .1, .3), wd) for k in range(int((b - a - .3) / .62) + 1)]
        for x in (a + .3, (a + b) / 2, b - .3): g = hz(L, x); put(CYL(.9, 10), T(x, 1.1, (g + z - .2) / 2) @ S(.13, .13, z - .2 - g), wd)
    W = L['w'] * U; x = 1
    while x < W:
        k = R.randrange(6); z = hz(L, x)
        if z > -2:
            if k == 0: put(CYL(.88, 14), T(x, 4, z + 2.4) @ S(.6, .6, 4.8), st2); put(BOX(.15), T(x, 4, z + 4.9) @ S(1.6, 1.4, .4), st2); put(BOX(.15), T(x, 4, z + .2) @ S(1.6, 1.4, .4), st2); [put(CYL(1, 14), T(x, 4, z + q) @ S(.62, .62, .06), P('a88054')) for q in (1.4, 2.6, 3.8)]
            elif k == 1: h = R.uniform(2.6, 4.6); wallstone(x - 2, x + 2, 4.6, h, st2, .9, int(x)); put(BOX(.05), T(x, 4.0, 1.2 + z) @ S(1.2, .5, 2), P('6a4630')); c = R.choice(cl); put(BOX(.05), T(x, 3.4, z + 2.5) @ RX(28) @ S(2, 1.4, .06), c)
            elif k == 2: car(x, 3, z, R.choice(('4a8a9a', 'c86a3a', 'b8a050')), R.uniform(-20, 20)); pile(x + 1.6, 3.4, z, 0, 1.2)
            elif k == 3:
                for s in (-1, 1): put(BOX(.1), T(x + s * 1.5, 4.6, z + 1.9) @ S(.9, 1, 3.8), st2)
                for q in range(9): A = math.radians(q * 22.5); put(BOX(.08), T(x + math.cos(A) * 1.5, 4.6, z + 3.7 + math.sin(A) * 1.5) @ RY(-math.degrees(A)) @ S(.9, 1, .6), st2)
            elif k == 4: c = mat('5a9a5a', 'fur', '3a7044'); tube([(x, 3, z), (x, 3, z + 2.4)], [.3, .32, .2], c, 10); [tube(curve([(x, 3, z + .9 + q), (x + s * .7, 3, z + 1 + q), (x + s * .75, 3, z + 1.8 + q)], 6), [.18, .18, .12], c, 9) for s, q in ((1, .2), (-1, .5))]
            else: pile(x, 3, z, 0, 2)
        x += R.uniform(3.4, 6)
    grass(0, W, 1.2, 2.6, 900, gr, .5) if False else None; scatter(L, 90, lambda x, y, z, i: put(ROCK(i % 7, .2, 2), T(x, y, z) @ S(R.uniform(.1, .3)), st2)); scatter(L, 40, lambda x, y, z, i: grass(x - .3, x + .3, y - .1, y + .1, 16, gr, .5) and None)
    for i in range(5): X = 6 + i * 20; tube(curve([(X, 5, 6.4), (X + 4, 5, 5.4), (X + 8, 5, 6.6)], 12), .03, P('5a4030'), 5); [put(POLY([(-.3, 0), (.3, 0), (0, -.7)], .03), T(X + 1 + k * 1.2, 5, 6.1 - .16 * k * (5 - k) * .7), cl[k % 3]) for k in range(6)]
    kit.light('day', 'c8b0a0', .75)
# 2 밀림 유적
def m2(L):
    st = mat('7a8a72', 'stone', '55644e', top='6a9a3c', topw=.7, scale=1.4); top = mat('6aa83e', 'fur', '4a8434', scale=4); dp = P('3a4a34'); wd = mat('8a6438', 'wood', '5a3e24', scale=1.5); ground(L, st, top, dp); bark = mat('6a5038', 'wood', '443224', top='5a8a34', topw=.8, scale=1.2); lf = [P(c) for c in ('3f8a3a', '58a644', '2f7048', '7ab848')]; go = mat('e0b84a', 'metal', '8a6a30')
    pits(L, P('1c3024'), mat('a88a5a', 'wood', '7a5a38'))
    for i, (a, b, h) in enumerate(L['plats']):
        a, b, z = a * U, b * U, h * U; put(BOX(.08), T((a + b) / 2, .3, z - .17) @ S(b - a, 2, .34), st); grass(a, b, -.5, 1.2, int((b - a) * 40), lf[1], .16); n = int((b - a) / .5); [tube(curve([(a + k * .5 + .2, -.72, z - .1), (a + k * .5 + .25, -.78, z - .5), (a + k * .5 + .1, -.76, z - R.uniform(.6, 1.2))], 5), [.04, .035, .01], lf[k % 4], 5) for k in range(n)]
        if hz(L, (a + b) / 2) > -2: [put(BOX(.06), T(x, 1.0, (hz(L, x) + z - .3) / 2) @ S(.5, .5, z - .3 - hz(L, x)), st) for x in (a + .4, b - .4)]
    W = L['w'] * U; x = 0
    while x < W:
        k = R.randrange(6); z = max(hz(L, x), -.4)
        if k in (0, 1): tree(x, 5 + R.random() * 2, R.uniform(.5, .9), 13, bark, lf[R.randrange(4)], int(x), low=6, n=420)
        elif k == 2: [put(BOX(.06), T(x, 5, z + .5 + q * .9) @ S(4.4 - q * .9, 2.4, .9), st) for q in range(4)]; put(BOX(.05), T(x, 3.75, z + .9) @ S(1, .3, 1.7), P('20301f')); put(BOX(.1), T(x, 4, z + 4.4) @ S(1.1, .8, 1.1), st); [put(SPH(12), T(x + s * .24, 3.55, z + 4.5) @ S(.13), GL('ffc850')) for s in (-1, 1)]
        elif k == 3: put(LATHE([(.9, 0), (.95, .4), (.7, .6), (.75, 1.6), (1.0, 1.9), (.9, 2.7), (.5, 3.1), (.01, 3.15)], 16), T(x, 4, z), st); [put(BOX(.2), T(x + s * .3, 3.15, z + 2.3) @ S(.32, .2, .14), P('26331f')) for s in (-1, 1)]; put(BOX(.2), T(x, 3.1, z + 1.75) @ S(.7, .2, .12), P('26331f'))
        elif k == 4: [put(BOX(0), T(x + q * .32, 6.2, 4) @ S(.3, .1, 12), mat(c, 'plain')) for q, c in ((-1, '9ad8e8'), (0, 'd8f4ff'), (1, 'a8e0f0'), (2, 'c8f0ff'))]; [put(ROCK(q, .3, 2), T(x + R.uniform(-1.4, 1.8), 5, z + .2) @ S(R.uniform(.4, .9)), st) for q in range(6)]
        else: tree(x, 6, .4, 12, bark, lf[0], int(x) + 3, low=5, n=300); pile(x + 1, 3.2, z, 0, 1.4)
        x += R.uniform(2.6, 4.6)
    for i in range(int(W / 1.1)): X = i * 1.1 + R.uniform(-.4, .4); z = hz(L, X); z > -2 and leaves((X, 3.2 + R.random(), z + .3), R.uniform(.5, 1), 110, lf[i % 4], .2, (1.2, .7, .8))
    scatter(L, 170, lambda x, y, z, i: grass(x - .4, x + .4, y - .3, y + .3, 26, lf[i % 4], .6)); scatter(L, 60, lambda x, y, z, i: grass(x - .3, x + .3, -1.35, -1.2, 14, lf[i % 4], .3)); scatter(L, 40, lambda x, y, z, i: ball(T(x, y, z + .4), .1, P(('ff7a9a', 'ffd84a', 'b88aff')[i % 3])))
    for i in range(int(W / 3)): X = i * 3 + R.random() * 2; leaves((X, 2.4, 9.6 + R.random()), 1.5, 380, lf[i % 4], .24, (1.6, .6, .6), 1); tube(curve([(X, 2.3, 9.4), (X + .3, 2.2, 7.8), (X + R.uniform(-.4, .4), 2.2, R.uniform(5, 7))], 7), [.05, .04, .02], lf[2], 5)
    kit.light([((44, 0, 30), 3.4, 'f4ffd8', 1), ((-58, 0, 44), 2.0, '8affd0', 0), ((74, 0, 60), .6, 'ffe8c0', 0)], '7aa890', .8)
# 3 제철소
def m3(L):
    st = MT_('5a6274', '3a3038', 1.6); top = MT_('8a92a4', '5a4a48', 1.6); dp = P('24222e'); ground(L, st, top, dp, blk=1.5); br = MT_('8a4a34', '4a2a28', 2); ye = MT_('e8b03a', '6a4a30', 2); hot = GL('ff8a2a', 1.12); hot2 = GL('ffd050', 1.12); ir = MT_('6a7286', '40343a', 2)
    for x0, x1, h in L['ground']:
        n = int((x1 - x0) * U / .5); [put(BOX(0), T(x0 * U + k * .5 + .25, -1.37, h * U - .16) @ RY(30) @ S(.16, .03, .3), ye) for k in range(n)]
    for a, b in zip(L['ground'], L['ground'][1:]):
        if b[0] > a[1]: put(BOX(0), T((a[1] + b[0]) / 2 * U, 2, -1.6) @ S((b[0] - a[1]) * U, 7, .4), hot); [ball(T(R.uniform(a[1], b[0]) * U, -1.2, -1.4), (R.uniform(.1, .3), .2, .08), hot2) for _ in range(9)]; lamp((a[1] + b[0]) / 2 * U, -.6, -.4, 'ff8030', 260, .6)
    for a, b, h in L['plats']:
        a, b, z = a * U, b * U, h * U; put(BOX(.05), T((a + b) / 2, .3, z - .1) @ S(b - a, 2, .2), top); put(BOX(.02), T((a + b) / 2, -.74, z - .14) @ S(b - a, .06, .3), ye); [put(BOX(0), T(a + .3 + k * .55, -.78, z - .14) @ RY(30) @ S(.18, .04, .28), P('2a2830')) for k in range(int((b - a) / .55))]; [tube([(x, 1.1, z), (x, 1.1, 12)], .04, ir, 6) for x in (a + .2, b - .2)]
    W = L['w'] * U; x = 1
    while x < W:
        k = R.randrange(5); z = max(-.4, hz(L, x))
        if k == 0: put(LATHE([(1.2, 0), (1.3, .3), (1.3, 3), (1.5, 3.2), (1.5, 3.5)], 20), T(x, 4.6, z + 1), br); [put(LATHE([(1.33, -.06), (1.38, 0), (1.33, .06)], 20), T(x, 4.6, z + 1 + q), ir) for q in (.8, 1.8, 2.7)]; put(CYL(), T(x, 4.6, z + 4.5) @ S(1.36, 1.36, .1), hot2); lamp(x, 3.6, z + 5.2, 'ff9040', 200, .5); put(BOX(.1), T(x, 3.3, z + 2) @ S(.8, .2, .9), hot); [box(T(x + s * 1, 4.6, z + .5), (.3, .3, 1), ir) for s in (-1, 1)]
        elif k == 1: [tube(curve([(x + q * .7, 4.4, z - .5), (x + q * .7, 4.4, 5 + q), (x + q * .7 + 2, 4.6, 6 + q), (x + 8, 4.6, 6 + q)], 14), .26, (ir, br, ye)[q], 12) for q in range(3)]; [put(CYL(), T(x + q * .7, 4.4, 2.2 + z) @ S(.34, .34, .2), ir) for q in range(3)]; put(LATHE([(.4, -.05), (.42, 0), (.4, .05)], 16), T(x, 4.05, 3.2 + z) @ RX(90), P('d8483a'))
        elif k == 2: M0 = T(x, 5, z + 2.4) @ RX(90); put(CYL(1, 24), M0 @ S(1.5, 1.5, .4), ir); [box(M0 @ RZ(q * 30) @ T(1.6, 0, 0), (.4, .4, .4), ir) for q in range(12)]; put(CYL(), M0 @ T(0, 0, .2) @ S(.5, .5, .4), ye); M1 = T(x + 2.3, 5.1, z + 4) @ RX(90); put(CYL(1, 20), M1 @ S(.9, .9, .4), br); [box(M1 @ RZ(q * 40) @ T(1, 0, 0), (.3, .3, .4), br) for q in range(9)]
        elif k == 3: put(BOX(.04), T(x, 5, z + 2) @ S(3.4, .8, 4), MT_('4a4a5c')); [put(BOX(.05), T(x - 1.1 + q % 4 * .74, 4.56, z + 1.2 + q // 4 * 1.0) @ S(.5, .1, .6), GL(('ffb050', '58d8ff', '3a4a5a', 'ffb050')[(q * 7) % 4], .95)) for q in range(12)]
        else: [box(T(x + R.uniform(-1, 1), 3.2, z + .4 + q * .7), (.9, .8, .7), mat('a8784a', 'wood', '7a5030'), .05) for q in range(3)]; [put(LATHE([(.32, 0), (.34, .04), (.34, .84), (.32, .9), (.01, .9)], 16), T(x + 1.4 + q * .7, 3, z), R.choice((br, ye, ir))) for q in range(3)]
        x += R.uniform(3.2, 5.4)
    for i in range(int(W / 7)): X = i * 7 + 2; box(T(X, 6.5, 5), (.5, .5, 14), MT_('4a4456')); [box(T(X + 3.5, 6.5, q) @ RY(s * 28), (7.6, .16, .16), MT_('4a4456')) for q in (9,) for s in (-1, 1)]; tube([(X + 2, 2, 12), (X + 2, 2, 7.4)], .04, ir, 6); put(CYL(.4), T(X + 2, 2, 7.2) @ S(.5, .5, .4), ir); ball(T(X + 2, 1.9, 7.0), .2, hot2); lamp(X + 2, 1, 6.4, 'ffc070', 160, .4)
    box(T(W / 2, 5.6, 8.6), (W, .5, .4), ye); kit.light([((44, 0, 30), 2.2, 'e8e4ff', 1), ((-58, 0, 44), 2.4, 'ff9048', 0), ((74, 0, 60), .7, '90a8ff', 0)], '6a5a78', .8)
# 4 눈 덮인 철길
def m4(L):
    st = mat('8aa0b8', 'stone', '64789a', top='f4faff', topw=.8, scale=1.3); top = mat('f0f6ff', 'cloth', 'c8d8f0', scale=1.4); dp = P('4a5a78'); ground(L, st, top, dp); wd = mat('7a5640', 'wood', '4c3428', top='f4f8ff', topw=.8, scale=1.5); pn = [P(c) for c in ('2f6a5a', '3f8068', 'dcecf8')]; bark = mat('4c3a38', 'wood', '32262a'); sn_ = mat('f4f9ff', 'cloth', 'd0def4')
    pits(L, P('2a3a5c'), mat('c8ecff', 'gloss'))
    for a, b, h in L['plats']:
        a, b, z = a * U, b * U, h * U; put(BOX(.08), T((a + b) / 2, .4, z - .3) @ S(b - a, 2, .5), MT_(R.choice(('b04a3a', '3a6a8a', '4a7a5a')), '6a4030', 2)); put(BOX(.3), T((a + b) / 2, .3, z - .05) @ S(b - a + .1, 2.2, .16), sn_)
        if h < 80: put(BOX(.05), T((a + b) / 2, .5, (z + hz(L, a)) / 2 + .1) @ S(b - a - .2, 1.6, z - hz(L, a) - .7), MT_('6a4a40', '4a3430', 2)); [put(CYL(), T(a + .6 + k * (b - a - 1.2) / 3, -.3, hz(L, a) + .3) @ RX(90) @ S(.3, .3, .2), MT_('4a4c5a')) for k in range(4)]; [put(BOX(.1), T(a + .9 + k * 1.2, -.34, z - .9) @ S(.6, .1, .5), GL('ffd890', .95)) for k in range(int((b - a - 1) / 1.2))]
        else: [put(BOX(.05), T(x, 1.1, (max(hz(L, x), -1) + z) / 2) @ S(.24, .24, z - max(hz(L, x), -1)), wd) for x in (a + .3, b - .3)]
        n = int((b - a) / .4); [cone(T(a + k * .4 + .2, -.72, z - .34) @ RX(180), .06, R.uniform(.2, .5), mat('bfe4ff', 'gloss')) for k in range(n)]
    W = L['w'] * U; x = 0
    while x < W:
        k = R.randrange(6); z = max(hz(L, x), -.4)
        if k in (0, 1, 2): [pine(x + q * 1.4, 4.4 + q * .9, R.uniform(5, 8), bark, pn[q % 2], int(x) + q, 1.7, 300) for q in range(2)]; pine(x + .06, 4.3, 7, bark, pn[2], int(x), 1.3, 90)
        elif k == 3: car(x, 3.6, z, 'a85040'); put(BOX(.3), T(x - .1, 3.6, z + 1.16) @ S(1.3, 1, .14), sn_)
        elif k == 4: put(BOX(.04), T(x, 5, z + 1.4) @ S(4, 2, 2.8), wd); [put(BOX(.06), T(x + s * 1.1, 3.98, z + 1.5) @ S(.8, .1, .9), GL('ffd080', .95)) for s in (-1, 1)]; [put(BOX(.1), T(x, 5 - s * .7, z + 3.3) @ RX(s * 34) @ S(4.8, 1.9, .3), sn_) for s in (1, -1)]; lamp(x, 3, z + 1.6, 'ffb060', 90, .4); put(CYL(), T(x + 1.2, 5, z + 4.2) @ S(.24, .24, 1), st)
        else: tube([(x, 3.4, z), (x, 3.4, z + 3.6)], .09, MT_('4a5468'), 8); put(BOX(.2, .7, .7), T(x, 3.4, z + 3.8) @ S(.5, .5, .6), GL('ffe0a0', 1)); put(BOX(.3), T(x, 3.4, z + 4.2) @ S(.7, .7, .16), sn_); lamp(x, 2.8, z + 3.6, 'ffc070', 120, .4); put(BOX(.1), T(x + .5, 3.4, z + 2.4) @ S(1, .1, .5), P('3a5a8a'))
        x += R.uniform(2.4, 4.6)
    scatter(L, 120, lambda x, y, z, i: put(SPH(), T(x, y, z - .1) @ S(R.uniform(.4, 1.2), .5, R.uniform(.15, .4)), sn_), (1.8, 4)); scatter(L, 50, lambda x, y, z, i: put(ROCK(i % 7, .2, 2), T(x, y, z) @ S(R.uniform(.12, .34)), st)); [put(BOX(.05), T(q * .5, 2.6, max(hz(L, q * .5), -3) + .04) @ S(.22, 1.5, .1), wd) for q in range(int(W * 2))]; [put(BOX(.02), T((a + b) / 2 * U, 2.6 + s * .5, h * U + .14) @ S((b - a) * U, .07, .12), MT_('8a90a0')) for a, b, h in L['ground'] for s in (-1, 1)]
    kit.light([((46, 0, 32), 3.0, 'fff4e8', 1), ((-58, 0, 44), 2.4, '88c0ff', 0), ((74, 0, 60), .7, 'c0d0ff', 0)], '8aa0d0', .8)
# 5 고철 요새
def m5(L):
    st = MT_('4e4a66', '332e44', 1.4); top = MT_('78749a', '4a4258', 1.6); dp = P('1c1828'); ground(L, st, top, dp, blk=1.4); rd = GL('ff3a4a', 1.1); go = MT_('d8a840', '6a4a30', 2); ir = MT_('605c7c', '3a3448', 2); cl = mat('b02a3c', 'cloth', '7a1c2c'); bl = GL('58c8ff', 1.05)
    pits(L, P('140e22'), MT_('b0a0c8'))
    for x0, x1, h in L['ground']: [put(BOX(.1), T(x0 * U + .8 + k * 1.6, -1.37, h * U - .5) @ S(.5, .06, .1), rd if k % 3 == 0 else bl) for k in range(int((x1 - x0) * U / 1.6))]
    for a, b, h in L['plats']:
        a, b, z = a * U, b * U, h * U; put(BOX(.05), T((a + b) / 2, .3, z - .14) @ S(b - a, 2, .28), top); put(BOX(.1), T((a + b) / 2, -.74, z - .15) @ S(b - a - .3, .06, .08), rd); g = [put(BOX(.05, 1.6, 1), T(x, .8, z - .6) @ S(.5, .8, .7), ir) for x in (a + .5, b - .5)]; hz(L, (a + b) / 2) > -2 and put(CYL(), T((a + b) / 2, 1.1, (z + hz(L, (a + b) / 2)) / 2) @ S(.24, .24, z - hz(L, (a + b) / 2)), ir)
    W = L['w'] * U; x = 1
    while x < W:
        k = R.randrange(5); z = max(-.4, hz(L, x))
        if k == 0: put(BOX(.03), T(x, 5.4, z + 3.4) @ S(3.6, 1.6, 6.8), ir); [put(BOX(.02), T(x - 1.35 + q * .9, 5.4, z + 7.1) @ S(.5, 1.7, .6), ir) for q in range(4)]; put(BOX(.02), T(x, 4.5, z + 4.2) @ S(1.4, .06, 3), cl); put(CYL(1, 8), T(x, 4.44, z + 4.4) @ RX(90) @ S(.44, .44, .08), go); put(CYL(1, 8), T(x, 4.4, z + 4.4) @ RX(90) @ S(.2, .2, .1), cl)
        elif k == 1: put(BOX(.03), T(x, 5.6, z + 2.4) @ S(4.4, 1.4, 4.8), MT_('565070')); [put(BOX(.08), T(x - 1.5 + q % 4 * 1.0, 4.86, z + 1.6 + q // 4 * 1.4) @ S(.5, .1, .7), GL('ffc060' if (q * 5) % 3 else 'ff5a4a', .95)) for q in range(8)]
        elif k == 2: put(CYL(.8, 14), T(x, 4.4, z + 1) @ S(1, 1, 2), ir); ball(T(x, 4.4, z + 2.3), 1, MT_('6a5a8a')); tube([(x, 4.2, z + 2.6), (x - 2, 3.4, z + 4.2)], [.36, .28], go, 14); lamp(x, 3, z + 3, 'ff5060', 80, .4)
        elif k == 3: [tube([(x + q * .8, 4.4, z), (x + q * .8, 4.4, z + 4.4)], .3, ir, 12) and put(CYL(), T(x + q * .8, 4.4, z + 2.4) @ S(.33, .33, 2.2), GL(('ff4a6a', 'b06aff', '58c8ff')[q], .9)) for q in range(3)]; lamp(x + .8, 3, z + 2.4, 'c070ff', 160, .5)
        else: pile(x, 3.2, z, 0, 2.4, ('6a6480', '8a5a4a', '4a4660', 'a88a40'))
        x += R.uniform(3.4, 5.4)
    for i in range(int(W / 9)): X = i * 9 + 4; tube([(X, 6.4, 13), (X, 6.4, -1)], .3, MT_('3e3a54'), 10); put(BOX(.1), T(X, 6, 8.8) @ S(1.2, .5, .3), rd); lamp(X, 4.8, 8.4, 'ff4050', 200, .5)
    kit.light([((46, 0, 32), 2.4, 'f0e0ff', 1), ((-58, 0, 44), 2.8, 'ff5a78', 0), ((74, 0, 60), .8, '7080ff', 0)], '5a4a80', .85)
# ── 먼 배경 ──
def f1():
    s1, s2 = mat('e8b878', 'cloth', 'd09a5c', scale=.3), mat('c88a5a', 'stone', 'a06a4a', scale=.4); put(BOX(0), T(0, 40, -1) @ S(200, 120, 1), s1); [hill(x, y, w, h, s1, i, 6) for i, (x, y, w, h) in enumerate(((-16, 18, 34, 3), (14, 24, 40, 4), (-2, 34, 60, 5)))]
    for i, (x, y, w, h) in enumerate(((-22, 44, 9, 10), (-8, 56, 12, 14), (15, 48, 10, 12), (28, 58, 14, 16))): put(BOX(.12, .8, .8), T(x, y, h / 2) @ S(w, 8, h), s2); put(BOX(.1, .86, .86), T(x + 2, y - 2, h * .3) @ S(w * 1.5, 9, h * .6), s2)
    for i in range(70): x = R.gauss(4, 6); put(BOX(.05), T(x, 30 + R.random() * 6, max(0, 5 - abs(x - 4) * .5) * R.random()) @ RZ(R.uniform(0, 90)) @ RX(R.uniform(-30, 30)) @ S(R.uniform(1, 3), R.uniform(.5, 2), R.uniform(.3, 1)), MT_(R.choice(('8a6a5a', '6a7078', 'a86a4a'))))
    sun(48, 30, 3.2, 'fff0d0'); ambient('c8a8a0', .8)
def f2():
    lf = [P(c) for c in ('2f7a4a', '3f9a50', '5ab060', '2a6a50')]; bark = mat('5a4a38', 'wood', '3a3026'); put(BOX(0), T(0, 40, -1) @ S(200, 120, 1), lf[0]); st = mat('8a9a80', 'stone', '667a62', top='6a9a4c', topw=.6)
    [hill(x, y, w, h, lf[i % 4], i, 8) for i, (x, y, w, h) in enumerate(((-20, 40, 40, 12), (18, 46, 46, 15), (0, 60, 70, 18)))]
    for i in range(70): y = R.uniform(10, 46); x = R.uniform(-.75, .75) * (y + 14); tube([(x, y, -1), (x + R.uniform(-.5, .5), y, 5)], [.3, .16], bark, 7); leaves((x, y, R.uniform(4.5, 7.5)), R.uniform(1.8, 3), 420, lf[i % 4], .34, (1.2, 1, .7))
    [put(BOX(.04), T(9, 32, 1 + q * 2) @ S(16 - q * 3, 9 - q * 1.5, 2), st) for q in range(5)]; put(BOX(.05), T(9, 27, 4.6) @ S(1.6, 1, 2), P('26331f')); sun(46, 30, 3.2, 'f8ffd8'); sun(-55, -20, 1.6, 'a0ffe0'); ambient('80b0a0', .8)
def f3():
    w = MT_('544a5e', '3a3040', .8); put(BOX(0), T(0, 40, -1) @ S(200, 120, 1), P('2c2430')); hot = GL('ff8a3a'); [put(BOX(0), T(-32 + i * 8, 22, 12) @ S(1, 1, 30), w) for i in range(9)]; [put(BOX(0), T(0, 22.3, z) @ S(80, .6, .8), w) for z in (4, 10, 16)]
    for i in range(16): x = -30 + i * 4 + R.uniform(-1, 1); y = R.uniform(32, 56); h = R.uniform(6, 18); put(CYL(.75, 14), T(x, y, h / 2) @ S(1.2, 1.2, h), MT_('5a4a5a')); put(LATHE([(1, -.3), (1.1, 0), (1, .3)], 14), T(x, y, h), hot if i % 3 == 0 else MT_('8a5a4a')); i % 3 == 0 and lamp(x, y, h + 2, 'ff8a40', 1500, 2)
    for i in range(12): x = R.uniform(-28, 28); y = R.uniform(12, 18); put(BOX(.03), T(x, y, 1.6) @ S(R.uniform(2, 5), 2, R.uniform(2, 5)), MT_('4a4456')); put(BOX(.1), T(x, y - 1.1, 1.6) @ S(1, .1, .8), GL(R.choice(('ffb050', 'ff7a3a')), 1))
    [tube(curve([(-34, 19, 7 + i * 3), (-10, 19, 8 + i * 3), (4, 19, 6 + i * 3.5), (34, 19, 8 + i * 3)], 30), .5, MT_(('7a5a4a', '5a6274', 'a87a3a')[i]), 12) for i in range(3)]; sun(-55, 10, 2.6, 'ff9a58'); sun(48, 30, 1.2, 'b0b0ff'); ambient('6a4a60', .8)
def f4():
    sw = mat('e8f2ff', 'cloth', 'b8cce8', scale=.4); rk = mat('7a90b8', 'stone', '5a6e98', top='f4faff', topw=.35, scale=.35); put(BOX(0), T(0, 40, -1) @ S(200, 120, 1), sw); [put(ROCK(i, .5, 4), T(x, y, 0) @ S(w, 8, h), rk) for i, (x, y, w, h) in enumerate(((-26, 60, 14, 18), (-8, 66, 16, 25), (12, 62, 15, 20), (30, 64, 14, 23), (2, 74, 24, 17)))]; [hill(x, y, w, h, sw, i, 6) for i, (x, y, w, h) in enumerate(((-16, 24, 34, 3), (16, 28, 40, 4)))]
    pn = [P('3a7064'), P('4a8478'), P('e0eefa')]; bark = P('4c3a38'); [pine(R.uniform(-.75, .75) * (y + 14), y, R.uniform(4, 7), bark, pn[i % 3 if i % 3 < 2 else 2], i, 1.5, 200, .22) for i, y in enumerate([R.uniform(10, 40) for _ in range(60)])]; sun(46, 30, 2.8, 'ffe8d0'); sun(-50, -20, 1.6, 'a0c8ff'); ambient('90a8d8', .8)
def f5():
    w = MT_('4a4468', '302a44', .5); put(BOX(0), T(0, 40, -1) @ S(200, 120, 1), P('221c34'))
    for i in range(30): x = R.uniform(-36, 36); y = R.uniform(16, 60); h = R.uniform(4, 11) + max(0, 14 - abs(x)) * .7; b = R.uniform(2.4, 5); put(BOX(.02), T(x, y, h / 2) @ S(b, 3, h), w); [put(BOX(0), T(x + R.uniform(-.4, .4) * b, y - 1.55, R.uniform(.5, h - .5)) @ S(.36, .1, .5), GL(R.choice(('ffc060', 'ff5a4a', 'ffd890')), 1)) for _ in range(7)]; i % 3 == 0 and put(CYL(.1, 8), T(x, y, h + 1.6) @ S(b * .3, b * .3, 3.4), w)
    put(BOX(.03, .8, .9), T(0, 50, 9) @ S(16, 8, 18), w); put(CYL(1, 8), T(0, 45.6, 13) @ RX(90) @ S(3, 3, .5), MT_('d8a840')); put(CYL(1, 8), T(0, 45.3, 13) @ RX(90) @ S(1.6, 1.6, .5), GL('ff3a4a')); lamp(0, 40, 13, 'ff4050', 6000, 3); sun(-55, 14, 2.4, 'ff6a80'); sun(48, 30, 1.2, 'a0a0ff'); ambient('5a4a80', .85)
for n in ARGS:
    kit.reset(); scene.R.seed(int(n[1]) * 11); i = int(n[1])
    if n[0] == 'm': L = LV[i - 1]; globals()[n](L); pano('sq_' + n, L['w'])
    else: globals()[n](); snap('sq_' + n, 900, 480, 21.6, 3.2, 4.6, 62)
