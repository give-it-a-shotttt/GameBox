"""고품질 도트용 블렌더 도구. 인물은 +X를 보고, 카메라는 -Y에서 본다. 여러 장면을 격자에 놓고 한 번에 찍는다.
결과는 pack.mjs가 축소, 안쪽 선, 외곽선, 색 줄이기를 거쳐 도트로 만든다."""
import bpy, bmesh, math, sys, os, json, random
from mathutils import Matrix as M, Vector as V, noise
OUT = os.path.abspath(sys.argv[sys.argv.index('--') + 1]); ARGS = sys.argv[sys.argv.index('--') + 2:]
T = lambda x=0, y=0, z=0: M.Translation((x, y, z))
S = lambda x, y=None, z=None: M.Diagonal((x, x if y is None else y, x if z is None else z, 1))
_r = lambda a, ax: M.Rotation(math.radians(a), 4, ax)
RX = lambda a: _r(a, 'X'); RY = lambda a: _r(a, 'Y'); RZ = lambda a: _r(a, 'Z')
F = lambda a: _r(-a, 'Y')            # 앞(+X)으로 드는 각도
def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)
DRAFT = bool(os.environ.get('HD_DRAFT')); ME = {}; MT = {}; HOLD = False; SKIP = False; COL = None
def reset():
    global ME, MT, COL
    bpy.ops.wm.read_factory_settings(use_empty=True); ME = {}; MT = {}; COL = bpy.context.scene.collection
def mesh(key, build):
    if key not in ME:
        bm = bmesh.new(); build(bm); me = bpy.data.meshes.new(str(key)[:40]); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(None); ME[key] = me
    return ME[key]
def smooth(bm, on=True):
    for f in bm.faces: f.smooth = on
# ── 재질: 색 두 개를 무늬로 섞고, 위를 향한 면에 이끼나 눈을 얹는다 ──
def mat(c, kind='cloth', c2=None, top=None, topw=.55, scale=None, glow=0):
    k = (c, kind, c2, top, topw, scale, glow)
    if k in MT: return MT[k]
    m = bpy.data.materials.new(str(k)[:50]); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; b = N['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .15
    R = dict(cloth=(.95, 0, .16, 5), skin=(.7, 0, .05, 2), metal=(.34, .75, .22, 6), stone=(.95, 0, .5, 4), wood=(.85, 0, .45, 3), fur=(1, 0, .4, 12), glow=(1, 0, 0, 1), plain=(.9, 0, 0, 1), gloss=(.22, 0, .1, 2))[kind]
    b.inputs['Roughness'].default_value = R[0]; b.inputs['Metallic'].default_value = R[1]
    if glow or kind == 'glow':
        b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = glow or 1; MT[k] = m; return m
    def mix(a, bb, f, mode='MIX'):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; n.clamp_factor = True
        for s, v in ((n.inputs[0], f), (n.inputs[6], a), (n.inputs[7], bb)):
            if hasattr(v, 'is_output'): L.new(v, s)
            else: s.default_value = v
        return n.outputs[2]
    co = N.new('ShaderNodeTexCoord').outputs['Object']; col = lin(c); d = lin(c2) if c2 else tuple(x * (1 - R[2]) for x in col[:3]) + (1,)
    def noi(sc, det=3, st=None):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; v = co
        if st: mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = st; L.new(co, mp.inputs[0]); v = mp.outputs[0]
        L.new(v, n.inputs['Vector']); return n.outputs[0]
    def ramp(v, a, bb):
        n = N.new('ShaderNodeMapRange'); n.inputs[1].default_value = a; n.inputs[2].default_value = bb; L.new(v, n.inputs[0]); return n.outputs[0]
    if R[2]: 
        st = dict(wood=(6, 6, .7), fur=(2.4, 2.4, .5)).get(kind); col = mix(col, d, ramp(noi(scale or R[3], 3, st), .42, .62))
    if kind == 'stone':
        n = N.new('ShaderNodeTexVoronoi'); n.feature = 'DISTANCE_TO_EDGE'; n.inputs['Scale'].default_value = (scale or 4) * .55; L.new(co, n.inputs['Vector']); col = mix(tuple(x * .22 for x in lin(c)[:3]) + (1,), col, ramp(n.outputs[0], .0, .07))
    if kind == 'metal':
        n = noi((scale or 6) * 2.4, 4); col = mix(col, lin(c2) if c2 else (.09, .05, .04, 1), ramp(n, .58, .72))
    if top:
        g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'ADD'; L.new(s.outputs[2], a.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; L.new(noi(7, 3), q.inputs[0]); q.inputs[1].default_value = 1.5; q.inputs[2].default_value = -.75; L.new(q.outputs[0], a.inputs[1]); col = mix(col, lin(top), ramp(a.outputs[0], topw, topw + .12))
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .28; ao.samples = 8; col = mix(mix(col, (.16, .13, .3, 1), .72), col, ramp(ao.outputs[1], .25, .8))
    L.new(col, b.inputs['Base Color'])
    if kind in ('stone', 'wood', 'fur'):
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .08; L.new(noi((scale or R[3]) * 1.6, 4, dict(wood=(6, 6, .7), fur=(3, 3, .5)).get(kind)), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    MT[k] = m; return m
def put(me, m, mt):
    if SKIP: return None
    o = bpy.data.objects.new('p', me); o.matrix_world = m; COL.objects.link(o)
    if isinstance(mt, str): mt = mat(mt)
    o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mt
    if HOLD: o.is_holdout = True
    return o
class holdout:
    def __enter__(s): global HOLD; HOLD = True
    def __exit__(s, *a): global HOLD; HOLD = False
# ── 모양 ──
def SPH(n=20):
    def b(bm): bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(8, n * 2 // 3), radius=1); smooth(bm)
    return mesh(('sph', n), b)
def BOX(bev=.12, tx=1, ty=1, sm=True):
    def b(bm):
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            if v.co.z > 0: v.co.x *= tx; v.co.y *= ty
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=2, affect='EDGES', profile=.6)
        smooth(bm, sm)
    return mesh(('box', bev, tx, ty, sm), b)
def CYL(r2=1, n=18, sm=True):
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=1, radius2=max(r2, .001), depth=1); smooth(bm, sm)
        if sm:
            for f in bm.faces:
                if len(f.verts) > 4: f.smooth = False
    return mesh(('cyl', r2, n, sm), b)
def ROCK(seed=0, d=.24, n=3, flat=False):
    def b(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); o = V((seed * 7.3, seed * 3.1, seed * 5.7)); R = random.Random(seed); pl = [(V((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1))).normalized(), R.uniform(.62, .86)) for _ in range(11)]
        for v in bm.verts:
            p = v.co.normalized()
            for q, h in pl:
                k = v.co.dot(q)
                if k > h: v.co -= q * (k - h) * .92
            v.co += p * noise.noise(p * 2.4 + o) * d
        smooth(bm, not flat)
    return mesh(('rock', seed, d, n, flat), b)
def LATHE(prof, n=20, sm=True):
    """[(반지름, 높이)...]를 돌린다"""
    def b(bm):
        rs = [[bm.verts.new((r * math.cos(i * 2 * math.pi / n), r * math.sin(i * 2 * math.pi / n), z)) for i in range(n)] for r, z in prof]
        for a, c in zip(rs, rs[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
        bm.faces.new(rs[0][::-1]); bm.faces.new(rs[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); smooth(bm, sm)
    return mesh(('lathe', tuple(prof), n, sm), b)
def POLY(pts, th=.05, bev=0):
    """x-z 평면의 다각형 판"""
    def b(bm):
        f = bm.faces.new([bm.verts.new((x, -th / 2, z)) for x, z in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, th, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=1, affect='EDGES')
    return mesh(('poly', tuple(pts), th, bev), b)
_n = 0
def tube(pts, rad, mt, n=10, flat=1, m=M()):
    """점을 잇는 관. rad는 수나 목록, flat은 납작한 정도"""
    global _n; _n += 1; P = [V(p) for p in pts]; k = len(P); rr = rad if isinstance(rad, (list, tuple)) else [rad] * k
    if len(rr) != k: rr = [rr[min(len(rr) - 1, int(i * (len(rr) - 1) / (k - 1)))] * (1 - (i * (len(rr) - 1) / (k - 1)) % 1) + rr[min(len(rr) - 1, int(i * (len(rr) - 1) / (k - 1)) + 1)] * ((i * (len(rr) - 1) / (k - 1)) % 1) for i in range(k)]
    bm = bmesh.new(); up = V((0, 1, 0)); rs = []
    for i, p in enumerate(P):
        d = (P[min(k - 1, i + 1)] - P[max(0, i - 1)]).normalized(); s = d.cross(up)
        if s.length < .05: s = d.cross(V((1, 0, 0)))
        s.normalize(); u = s.cross(d).normalized(); up = u if abs(u.y) > .2 else up; r = max(rr[i], .002)
        rs.append([bm.verts.new(p + (s * math.cos(a * 2 * math.pi / n) + u * math.sin(a * 2 * math.pi / n) * flat) * r) for a in range(n)])
    for a, c in zip(rs, rs[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
    bm.faces.new(rs[0]); bm.faces.new(rs[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); smooth(bm); me = bpy.data.meshes.new(f't{_n}'); bm.to_mesh(me); bm.free(); me.materials.append(None); return put(me, m, mt)
def curve(pts, n=16):
    """캣멀롬으로 부드럽게"""
    P = [V(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; o = []; k = len(P) - 3
    for i in range(n + 1):
        t = i / n * k; j = min(k - 1, int(t)); t -= j; a, b, c, d = P[j:j + 4]; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o
def limb(m, l, r1, r2, mt, bulge=.12):
    """m의 원점에서 -Z로 내려가는 팔다리"""
    p = LATHE([(.01, r1 * .95), (r1 * .7, r1 * .7), (r1, 0), (r1 * (1 + bulge), -l * .3), ((r1 + r2) / 2, -l * .65), (r2, -l), (r2 * .7, -l - r2 * .7), (.01, -l - r2 * .95)], 14); return put(p, m, mt)
def ball(m, r, mt): return put(SPH(), m @ (S(*r) if isinstance(r, tuple) else S(r)), mt)
def box(m, s, mt, bev=.12, tx=1, ty=1): return put(BOX(bev, tx, ty), m @ S(*s), mt)
def cone(m, r, h, mt, r2=0): return put(CYL(r2), m @ T(0, 0, h / 2) @ S(r if not isinstance(r, tuple) else r[0], r if not isinstance(r, tuple) else r[1], h), mt)
# ── 사람 ──
class Person:
    """L: 체격과 옷, q: 자세(도). 관절 행렬을 J에 남겨 소품을 붙인다. n=가까운 쪽(-Y), f=먼 쪽"""
    def __init__(s, m, L, q):
        g = L.get; Q = lambda k, d=0: q.get(k, d); s.J = J = {}; s.L = L
        leg, arm, tor, w, hs, fat, th = g('leg', .86), g('arm', .62), g('tor', .52), g('w', .2), g('hs', 1), g('fat', 1), g('th', 1)
        skin, top, pants, shoe = g('skin', 'e8b48c'), g('top', '8a2f3a'), g('pants', '2b3350'), g('shoe', '3a2a2a'); up, lo = leg * .5, leg * .5; ua, la = arm * .5, arm * .5
        MS = lambda c, k='cloth': c if not isinstance(c, str) else mat(c, k); skin = MS(skin, 'skin'); top = MS(top); pants = MS(pants); shoe = MS(shoe); slv = MS(g('sleeve', L.get('top', '8a2f3a'))); fore = MS(g('fore', g('skin', 'e8b48c')), 'skin'); hand = MS(g('hand', g('skin', 'e8b48c')), 'skin'); shin = MS(g('shin', L.get('pants', '2b3350')))
        P = m @ T(Q('x'), Q('y'), leg + .07 + Q('z')) @ F(-Q('pitch')) @ RZ(Q('turn')); J['pelvis'] = P
        C = P @ F(-Q('lean')) @ RZ(Q('twist')); J['chest0'] = C; J['chest'] = C @ T(0, 0, tor)
        put(SPH(), P @ T(0, 0, .02) @ S(.155 * fat, w * .8 * fat, .13), pants)
        put(LATHE([(.01, -.06), (.8, -.02), (.82, .2), (1, .62), (1.04, .82), (.7, .98), (.01, 1.03)], 18), C @ S(.165 * fat, w * fat, tor), top)
        if g('belt'): put(LATHE([(.9, -.5), (1, -.4), (1, .4), (.9, .5)], 18), C @ T(0, 0, .05) @ S(.158 * fat, w * .93 * fat, .09), MS(g('belt')))
        for k, y in (('f', 1), ('n', -1)):
            H = P @ T(0, y * w * .52 * fat, 0) @ RX(-y * Q('hb' + k, 5)) @ F(Q('h' + k)); J['hip' + k] = H; limb(H, up, .098 * th * fat ** .5, .072 * th, pants); K = H @ T(0, 0, -up) @ F(-Q('k' + k)); J['knee' + k] = K; limb(K, lo, .074 * th, .05 * th, shin, .25); A = K @ T(0, 0, -lo) @ F(Q('t' + k)); J['foot' + k] = A
            if g('kpad'): ball(K @ T(.03, 0, 0), (.075, .07, .08), MS(g('kpad')))
            put(BOX(.3), A @ T(.05, 0, -.03) @ S(.25 * g('foot', 1), .115 * g('foot', 1), .1 * g('foot', 1)), shoe)
            if g('sole'): put(BOX(.2), A @ T(.05, 0, -.07) @ S(.26 * g('foot', 1), .12 * g('foot', 1), .035), MS(g('sole')))
        for k, y in (('f', 1), ('n', -1)):
            U = C @ T(0, y * w * 1.08 * fat, tor * .84) @ RX(-y * Q('b' + k, 10)) @ F(Q('a' + k)) @ RZ(y * Q('r' + k)); J['sh' + k] = U; limb(U, ua, .078 * th * fat ** .5, .056 * th, slv); E = U @ T(0, 0, -ua) @ F(Q('e' + k, 12)); J['el' + k] = E; limb(E, la, .058 * th, .042 * th, fore, .2); W = E @ T(0, 0, -la) @ F(Q('w' + k)); J['hand' + k] = W; ball(W @ T(0, 0, -.05), (.058 * th * g('hd', 1), .045 * th * g('hd', 1), .066 * th * g('hd', 1)), hand)
            if g('pauld'): put(SPH(), U @ T(0, y * .02, .0) @ S(.13, .12, .11), MS(g('pauld'), 'metal'))
            if g('brace'): put(CYL(.8), E @ T(0, 0, -la * .55) @ S(.072 * th, .072 * th, la * .6), MS(g('brace'), 'metal'))
        put(CYL(), C @ T(.01, 0, tor * 1.04) @ F(-Q('neck')) @ S(.055 * fat, .055 * fat, .14), skin)
        N = C @ T(.01, 0, tor * 1.06) @ F(-Q('neck')) @ RZ(Q('look')) @ F(Q('nod')) @ T(.02 * hs, 0, .15 * hs); J['head'] = N; s.head(N, hs, skin, L, q)
    def head(s, N, hs, skin, L, q):
        h = N @ S(hs); s.H = h
        put(LATHE([(.01, -.17), (.05, -.165), (.09, -.12), (.118, -.03), (.125, .05), (.105, .12), (.06, .16), (.01, .172)], 18), h @ S(1.02, .95, 1), skin)
        for y in (-1, 1):
            e = h @ RZ(y * 27) @ T(.112, 0, -.012); o = q.get('eye', 1)
            if o: put(SPH(12), e @ S(.02, .027, .036 * o), mat('fbf6ee', 'plain')); put(SPH(12), e @ T(.012, -y * .004, -.002) @ S(.016, .017, .031 * o), mat(L.get('iris', '1c1a2c'), 'plain'))
            put(BOX(.1), e @ T(.01, 0, .05 + q.get('brow', 0) * .01) @ RX(-y * 14) @ S(.018, .062, .014), mat(L.get('hair', '201c28'), 'plain')); ball(h @ T(-.01, y * .118, -.015), (.026, .014, .034), skin)
        if q.get('mouth'): put(SPH(12), h @ T(.1, 0, -.098) @ S(.022, .034, .026 * q['mouth']), mat('5a1a22', 'plain'))
        put(SPH(12), h @ T(.122, 0, -.045) @ S(.015, .014, .018), skin)
    def spikes(s, col, list_, base=None, c2=None):
        """머리카락: (방위, 위각, 길이, 굵기, 처짐) 목록"""
        mt = mat(col, 'fur', c2, scale=9); h = s.H; put(SPH(), h @ T(-.022, 0, .035) @ S(*(base or (.128, .13, .142))), mt)
        for az, el, l, r, dr in list_:
            a, e = math.radians(az), math.radians(el); d = V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); p = V((-.02, 0, .035)) + V((d.x * .1, d.y * .105, d.z * .115)); tube(curve([p, p + d * l * .5 + V((0, 0, l * .05)), p + d * l + V((0, 0, -dr * l))], 6), [r, r * .82, .004], mt, 8, .7, h)
def aim(p, m, hand, wa, off=.05):
    """손 위치에서 무기를 세계 각도로 겨눈다. 0=위, 90=앞, 180=아래, 음수=뒤"""
    c = (p.J[hand] @ T(0, 0, -off)).translation; r = m.copy(); r.translation = c; return r @ F(-wa)
# ── 촬영 ──
SUNS = dict(moon=[((50, 0, 34), 3.6, 'f2ecff', 1), ((-58, 0, 44), 4.2, '58c8ff', 0), ((66, 0, -60), 1.1, '8aa0ff', 0)], fire=[((50, 0, 34), 3.6, 'fff0dc', 1), ((-58, 0, 44), 4.2, 'ff8a48', 0), ((66, 0, -60), 1.1, 'a088d8', 0)], day=[((44, 0, 34), 3.4, 'fff2dc', 1), ((-60, 0, 46), 1.8, 'a8d8ff', 0), ((74, 0, 60), .7, 'ffe0c0', 0)], gym=[((36, 0, 26), 3.2, 'fff6ea', 1), ((-58, 0, 40), 1.6, 'ffd9a0', 0), ((74, 0, 60), .9, 'd8e4ff', 0)])
def light(suns='moon', amb='4a5480', ambs=.6):
    s = bpy.context.scene
    for r, e, c, sh in (SUNS[suns] if isinstance(suns, str) else suns):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = lin(c)[:3]; l.use_shadow = bool(sh); l.angle = .02; o = bpy.data.objects.new('l', l); o.rotation_euler = [math.radians(a) for a in r]; s.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(amb); b.inputs[1].default_value = ambs
def shoot(name, cols, rows, cw, ch, unit, names, K=3, foot=6):
    """unit: 도트 하나의 길이(블렌더 단위). 칸 (i,j)의 바닥 가운데가 cell()이다"""
    K = 2 if DRAFT else K; s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.eevee.taa_render_samples = 6 if DRAFT else 24; s.view_settings.view_transform = 'Standard'; W, H = cols * cw * unit, rows * ch * unit
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, H); c.clip_end = 200; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = (W / 2, -60, -H / 2); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
    r = s.render; r.resolution_x = cols * cw * K; r.resolution_y = rows * ch * K; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    m = bpy.data.materials.new('depth'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); cd = t.nodes.new('ShaderNodeCameraData'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 50; mr.inputs[2].default_value = 70; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); t.links.new(mr.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], u.inputs[0])
    s.view_layers[0].material_override = m; s.view_settings.view_transform = 'Raw'; r.image_settings.color_depth = '16'; r.filter_size = 0; s.eevee.taa_render_samples = 1; r.filepath = os.path.join(OUT, name + '.z.png'); bpy.ops.render.render(write_still=True)
    json.dump(dict(cols=cols, rows=rows, cw=cw, ch=ch, k=K, unit=unit, foot=foot, names=names), open(os.path.join(OUT, name + '.json'), 'w')); print('SHEET', name, cols, rows, flush=True)
def cell(i, j, cw, ch, unit, foot=6, pitch=8): return T((i + .5) * cw * unit, 0, -((j + 1) * ch - foot) * unit) @ RX(pitch)

class part:
    """부위 레이어. LAYER가 맞을 때만 그리고, 몸통은 부위 레이어에서 가림막이 된다"""
    LAYER = 'base'
    def __init__(s, n): s.n = n
    def __enter__(s):
        global SKIP, HOLD; s.o = (SKIP, HOLD); SKIP = part.LAYER != s.n; HOLD = False
    def __exit__(s, *a):
        global SKIP, HOLD; SKIP, HOLD = s.o
def tufts(m, r, n, l, mt, w=.05, flow=(0, 0, -1), k=.7, seed=1, zone=None, bend=.35):
    """타원체 겉에 털 뭉치를 심는다. flow 쪽으로 눕는다"""
    if SKIP: return
    q = random.Random(seed); vs = []; fs = []; fl = V(flow)
    for i in range(n):
        d = V((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized()
        if zone and not zone(d): continue
        p = V((d.x * r[0], d.y * r[1], d.z * r[2])); g = (d * (1 - k) + fl * k).normalized(); s = g.cross(d)
        if s.length < .05: s = g.cross(V((0, 1, .1)))
        s.normalize(); L = l * q.uniform(.6, 1.25); b = len(vs); u = d * w * .7; vs += [p - s * w, p + s * w, p + u, p + g * L * .55 + d * L * bend * .5 - s * w * .7, p + g * L * .55 + d * L * bend * .5 + s * w * .7, p + g * L]; fs += [(b, b + 1, b + 4, b + 3), (b + 3, b + 4, b + 5), (b, b + 2, b + 3), (b + 1, b + 4, b + 2)]
    me = bpy.data.meshes.new('tf'); me.from_pydata(vs, [], fs); me.materials.append(None); return put(me, m, mt)
def sheet(name, fns, poses, cw, ch, unit, cols, layers=('base',), foot=12, pitch=8, suns='moon', amb='5a6490', ambs=.7, K=2):
    """fns: [(이름, 함수)], poses: [(이름, 자세)]. 자세마다, 레이어마다 한 칸"""
    reset(); light(suns, amb, ambs); names = []; i = 0; todo = [(f'{a}{"_" + b if b else ""}' + ('' if l == 'base' else '.' + l), fn, q, l) for a, fn in fns for l in layers for b, q in poses]; rows = math.ceil(len(todo) / cols); names = [[None] * cols for _ in range(rows)]
    global HOLD
    for k, (n, fn, q, l) in enumerate(todo): part.LAYER = l; HOLD = l != 'base'; fn(cell(k % cols, k // cols, cw, ch, unit, foot, pitch), q); HOLD = False; names[k // cols][k % cols] = n.strip('_')
    shoot(name, cols, rows, cw, ch, unit, names, K, foot)
