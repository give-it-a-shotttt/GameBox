"""고철 돌격대: 주인공, 깡통 병사, 기계 적, 전차, 물건, 폭발"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
sn = lambda x: math.sin(x * 2 * math.pi); U = .034
ME_ = lambda c, c2=None, s=None: mat(c, 'metal', c2, scale=s)
GL = lambda c, g=1.1: mat(c, 'glow', glow=g)
def gun(G, wd, ir, k=1): box(G @ T(0, 0, .02), (.1, .09, .34 * k), ir, .15); tube([(0, 0, .1), (0, 0, .52 * k)], .035, ir, 8, 1, G); put(CYL(), G @ T(0, 0, .5 * k) @ S(.055, .055, .09), ir); box(G @ T(.0, 0, -.24), (.1, .07, .2), wd, .2); box(G @ T(.12, 0, .04) @ F(-8), (.16, .07, .1), wd, .15)
HL = dict(top='e8843a', sleeve='f0e6d2', fore='f4c79c', pants='3f5670', shoe='4a3226', sole='d8c8a8', belt='6a4028', skin='f4c79c', hair='5a2c22', iris='2c3c50', w=.165, th=1.12, hs=1.6, leg=.58, arm=.48, tor=.42, foot=1.3, hd=1.5, kpad='c8b48a')
def hero(m, q):
    m = m @ RZ(-24); p = Person(m, HL, q); C = p.J['chest0']; w = q.get('wind', .3)
    p.spikes('6a3426', [(180, 10, .13, .06, .3), (150, 34, .14, .06, .2), (210, 34, .14, .06, .2), (30, 46, .1, .05, .5), (-30, 46, .1, .05, .5), (90, 0, .1, .05, .5), (-90, 0, .1, .05, .5)], (.13, .134, .14), '9a5634')
    band = ME_('6a4a34'); put(LATHE([(.14, -.018), (.146, 0), (.14, .018)], 18), p.H @ T(-.008, 0, .068) @ F(8), band); [put(CYL(), p.H @ RZ(y * 24) @ T(.128, 0, .08) @ RY(90) @ S(.045, .045, .04), ME_('c8a050')) or put(CYL(), p.H @ RZ(y * 24) @ T(.15, 0, .08) @ RY(90) @ S(.034, .034, .012), GL('7adfff', .9)) for y in (-1, 1)]
    rd = mat('d8343c', 'cloth', 'a42430'); tube([V((.02 + .12 * math.cos(a / 12 * 6.283), .14 * math.sin(a / 12 * 6.283), .43)) for a in range(13)], .05, rd, 8, 1, C); [tube(curve([(-.1, d, .43), (-.28, d * 1.6, .42 + w * .08), (-.46 - w * .06, d * 2, .34 + w * .24), (-.6 - w * .1, d * 2, .32 + w * .34)], 7), [.04, .055, .05, .012], rd, 7, .5, C) for d in (-.04, .05)]
    box(C @ T(-.2, 0, .22), (.16, .27, .32), mat('6a7a4a', 'cloth'), .2); put(CYL(), C @ T(-.2, 0, .42) @ RX(90) @ S(.07, .07, .3), mat('c8b48a')); tube([(.15, -.06, .38), (.17, .02, .2), (.12, .12, .04)], .022, mat('4a3024', 'plain'), 6, 1, C); [box(p.J['pelvis'] @ T(.05, y * .15, -.02), (.11, .07, .11), mat('8a5a34'), .2) for y in (-1, 1)]
    if q.get('sw') is not None: gun(aim(p, m, 'handn', q['sw']), mat('8a5030', 'wood'), ME_('7a8494', '4a505c'))
    if q.get('nade'): B = p.J['handf'] @ T(0, 0, -.1); put(CYL(), B @ S(.05, .05, .13), ME_('5a7a48')); put(CYL(), B @ T(0, 0, -.09) @ S(.02, .02, .06), ME_('d8b050'))
    if q.get('wr'): W = aim(p, m, 'handn', q['wr']); tube([(0, 0, -.1), (0, 0, .4)], .035, ME_('c8d0dc'), 8, 1, W); put(POLY([(-.1, .36), (.1, .36), (.13, .58), (.05, .6), (.04, .47), (-.04, .47), (-.05, .6), (-.13, .58)], .07), W, ME_('c8d0dc'))
I = dict(lean=5, hn=18, kn=24, hf=-14, kf=20, tn=4, tf=-4, hbn=9, hbf=9)
FW = dict(an=44, en=44, sw=90, bn=12, af=66, ef=34, bf=-14); UP = dict(an=104, en=62, sw=2, bn=14, af=118, ef=50, bf=-12, nod=16, neck=-6); DN = dict(an=22, en=10, sw=178, bn=10, af=30, ef=30, bf=-16, nod=-22)
def run(t, **k): s = sn(t); return dict(lean=14, hn=54 * s, hf=-54 * s, kn=18 + 66 * max(0, sn(t + .3)), kf=18 + 66 * max(0, sn(t + .8)), z=.045 * abs(sn(t + .1)), wind=1.0, tn=-14 * (s < 0), tf=-14 * (s > 0)) | k
CR = dict(z=-.24, lean=20, hn=88, kn=112, hf=10, kf=92, tn=20, tf=-50, wind=.2); JP = dict(hn=62, kn=78, hf=-10, kf=46, tn=-20, tf=-30, wind=.6, lean=8)
HERO = [(f'i{k}', I | FW | dict(z=sn(k / 4) * .012 - .006, wind=.35 + .15 * sn(k / 4))) for k in range(4)] + [(f'u{k}', I | UP | dict(z=sn(k / 2) * .012)) for k in range(2)] + [(f'r{k}', run(k / 8, **FW)) for k in range(8)] + [(f'q{k}', run(k / 8, **UP)) for k in range(8)] + [
  ('c0', CR | FW | dict(an=52, en=34)), ('c1', CR | FW | dict(an=52, en=34, hn=74, kn=108, hf=34, kf=104)), ('c2', CR | dict(an=60, en=30, af=160, ef=40, nade=1)), ('j0', JP | FW), ('j1', JP | FW | dict(hn=30, kn=40, hf=-20, kf=60, wind=1.2)), ('ju', JP | UP), ('jd', JP | DN),
  ('t0', I | dict(lean=-6, twist=-20, an=40, en=60, sw=70, af=190, ef=50, nade=1)), ('t1', I | dict(lean=20, twist=24, an=20, en=50, sw=80, af=70, ef=10, hn=36, kn=40, hf=-28)), ('m0', I | dict(lean=-6, twist=-34, an=150, en=60, wr=-50, af=40, ef=60)), ('m1', I | dict(lean=26, twist=34, an=60, en=6, wr=100, af=-20, ef=40, hn=46, kn=50, hf=-34, kf=12)),
  ('h', I | dict(lean=-24, an=80, en=30, sw=40, af=110, ef=30, hn=40, kn=30, hf=-10, eye=.4, mouth=1.4, nod=-10)), ('d0', dict(lean=-30, pitch=-40, z=-.1, hn=50, kn=40, hf=20, kf=30, an=140, en=20, af=150, ef=20, eye=.2, mouth=1.4)), ('d1', dict(pitch=-88, z=-.5, hn=16, kn=24, hf=6, kf=10, an=150, en=20, af=120, ef=20, eye=0)),
  ('v0', I | dict(an=170, en=16, sw=-10, af=30, ef=70, mouth=1.2, nod=8)), ('v1', I | dict(an=182, en=10, sw=10, af=40, ef=80, mouth=1.4, nod=12, z=.03)), ('s', dict(z=-.2, hn=84, kn=88, hf=76, kf=88, lean=6, an=60, en=40, af=56, ef=40, wind=.7))]
class Tin(Person):
    def head(s, N, hs, skin, L, q):
        h = N @ S(hs); s.H = h; c = L['tc']; put(LATHE([(.01, -.14), (.105, -.135), (.112, -.12), (.105, -.1), (.105, .08), (.112, .1), (.1, .12), (.01, .125)], 18), h, c)
        box(h @ T(.085, 0, .01), (.06, .16, .075), mat('1c1a22', 'plain'), .2); e = q.get('eye', 1); [put(SPH(12), h @ T(.118, y * .045, .012) @ S(.02, .028, .028 * e), GL('ffd040' if not q.get('mad') else 'ff5030', 1.15)) for y in (-1, 1) if e]; [box(h @ T(.1, y * .035, -.075), (.03, .012, .04), mat('1c1a22', 'plain'), 0) for y in (-1, 0, 1)]
        if L['hat'] == 'pot': put(LATHE([(.155, .06), (.16, .075), (.13, .09), (.12, .17), (.07, .215), (.01, .225)], 18), h @ F(6), L['hc']); ball(h @ T(-.015, 0, .235), .022, ME_('d8c060'))
        elif L['hat'] == 'funnel': put(LATHE([(.17, .09), (.15, .11), (.05, .24), (.026, .25), (.022, .36), (.01, .365)], 18), h @ F(-6), L['hc'])
        else: put(LATHE([(.13, .04), (.135, .1), (.11, .18), (.01, .2)], 18), h, L['hc']); box(h @ T(.1, 0, .08), (.12, .2, .02), L['hc'], .1); put(CYL(), h @ T(0, -.125, .02) @ RX(90) @ S(.045, .045, .05), ME_('d8c060'))
def tinman(kind):
    B, B2, hat, hc = dict(tin=('8a9a5c', '5a4a34', 'pot', '66763e'), shd=('b0644a', '5a3a30', 'funnel', 'a8b0bc'), rkt=('6a86a8', '4a4450', 'cap', '3e5474'))[kind]
    def f(m, q):
        m = m @ RZ(-24); b = ME_(B, B2, 5); g = ME_('9aa0aa', '5a4a40', 5); L = dict(skin=g, top=b, pants=g, shoe=ME_(hc, B2), sleeve=g, fore=b, hand=g, shin=b, w=.17, th=.92, hs=1.5, leg=.5, arm=.46, tor=.42, foot=1.35, hd=1.5, fat=1.18, tc=g, hat=hat, hc=ME_(hc, B2, 5), belt=ME_('d0b050')); p = Tin(m, L, q); C = p.J['chest0']; [ball(C @ T(.19, y * .08, z), .018, ME_('e8d070')) for y in (-1, 1) for z in (.16, .3)]
        K = C @ T(-.22, 0, .24) @ RX(q.get('key', 0)); tube([(.04, 0, 0), (-.1, 0, 0)], .022, ME_('e0b848'), 7, 1, K); [put(LATHE([(.05, -.02), (.085, 0), (.05, .02)], 12), K @ T(-.12, y * .07, 0) @ RY(90), ME_('e0b848')) for y in (-1, 1)]
        if q.get('sw') is not None:
            G = aim(p, m, 'handn', q['sw'])
            if kind == 'tin': gun(G, mat('7a5030', 'wood'), ME_('5a6270'), .95)
            elif kind == 'rkt': put(LATHE([(.1, -.5), (.07, -.42), (.075, .4), (.11, .5)], 14), G @ T(-.08, 0, .1), ME_('4e6848', '3a3a34')); put(CYL(.2), G @ T(-.08, 0, .66) @ S(.07, .07, .2), ME_('d8483a')) if not q.get('empty') else None; box(G @ T(-.0, 0, .1), (.08, .06, .12), g)
            else: tube([(0, 0, -.1), (0, 0, .36)], .028, mat('8a5a38', 'wood'), 7, 1, G); put(CYL(), G @ T(0, 0, .4) @ RY(90) @ S(.075, .075, .24), ME_('7a8290'))
        if kind == 'shd': D = p.J['handf'] @ T(0, 0, 0); r = m.copy(); r.translation = D.translation; s = r @ T(.14, -.06, -.02) @ F(q.get('sh', 0)) @ RZ(-14); put(LATHE([(.4, -.03), (.41, 0), (.36, .03), (.34, .035), (.24, .05), (.22, .07), (.05, .08), (.01, .08)], 22), s @ RY(90), ME_('a8b2bc', '7a5a40', 3)); box(s @ T(.1, 0, 0), (.05, .16, .04), ME_('6a7078'), .2)
        if q.get('nade'): B_ = p.J['handf'] @ T(0, 0, -.12); ball(B_, .075, mat('2a2a36', 'metal')); ball(B_ @ T(0, 0, .09), .03, GL('ffb040'))
    return f
TF = dict(an=44, en=44, sw=90, bn=12, af=60, ef=36, bf=-12); TS = dict(an=20, en=80, sw=20, bn=20, af=70, ef=40, bf=-6)
def tposes(b, z=0): return [(f'i{k}', I | b | dict(z=sn(k / 2) * .012, key=k * 45)) for k in range(2)] + [(f'r{k}', run(k / 6, **(b | dict(key=k * 30, lean=8)))) for k in range(6)] + [('a0', I | b | dict(lean=-2, mad=1)), ('a1', I | b | dict(lean=-10, mad=1, empty=1)), ('n0', I | b | dict(lean=-8, twist=-20, af=180, ef=50, nade=1, mad=1)), ('n1', I | b | dict(lean=22, twist=20, af=60, ef=10)), ('x0', dict(lean=-26, hn=40, kn=20, hf=-10, kf=30, an=120, en=30, af=140, ef=20, eye=1.4)), ('x1', dict(lean=-20, pitch=-50, z=-.12, hn=50, kn=40, hf=20, kf=30, an=150, en=20, af=160, ef=20, eye=0)), ('x2', dict(pitch=-88, z=-.4, hn=20, kn=30, hf=6, kf=10, an=150, en=20, af=110, ef=20, eye=0)), ('w', I | dict(an=176, en=16, af=170, ef=20, eye=1.5)), ('w1', run(.2, an=170, en=20, af=176, ef=10, eye=1.5)), ('w2', run(.7, an=176, en=10, af=168, ef=20, eye=1.5))]
SH = dict(an=30, en=70, sw=30, bn=16, af=52, ef=46, bf=-30); SHA = [('a0', I | SH | dict(an=170, en=40, sw=-40, lean=-6, mad=1)), ('a1', I | SH | dict(an=60, en=8, sw=100, lean=22, twist=20, mad=1))]
# ── 정비공 ──
def mec(m, q):
    m = m @ RZ(-24); p = Person(m, dict(top='f0e8d8', sleeve='f0e8d8', pants='3a78b0', shoe='5a3a28', skin='f0c09a', hair='c8c4cc', w=.17, th=1.05, hs=1.6, leg=.5, arm=.46, tor=.44, fat=1.12, foot=1.3, hd=1.4), q); C = p.J['chest0']; box(C @ T(.15, 0, .2), (.08, .2, .24), mat('3a78b0'), .2); [tube([(.14, y * .08, .3), (.02, y * .1, .46), (-.16, y * .08, .3)], .025, mat('3a78b0'), 6, 1, C) for y in (-1, 1)]
    put(LATHE([(.135, .03), (.14, .08), (.1, .16), (.01, .18)], 18), p.H, mat('e8a83a')); box(p.H @ T(.13, 0, .06), (.12, .18, .022), mat('e8a83a'), .2); tufts(p.H @ T(.06, 0, -.09), (.08, .1, .06), 90, .1, mat('e4e0e8', 'fur', 'a8a4b4'), .025, (.1, 0, -1), .7, 5, lambda d: d.z < .3 and d.x > 0, .1)
    if q.get('tie'): [put(LATHE([(1, -.03), (1.06, 0), (1, .03)], 14), C @ T(0, 0, .12 + i * .07) @ S(.25, .3, 1), mat('d8b878', 'cloth')) for i in range(3)]
    if q.get('box'): B = T(*((p.J['handn'].translation + p.J['handf'].translation) / 2)); box(B @ T(.05, 0, .1), (.32, .3, .24), ME_('d8503a'), .1); box(B @ T(.05, 0, .1), (.34, .1, .26), ME_('f0d060'), .1)
MEC = [('t0', dict(z=-.3, hn=100, kn=128, hf=96, kf=126, an=-20, en=40, af=-20, ef=40, tie=1, nod=-14)), ('t1', dict(z=-.3, hn=100, kn=128, hf=96, kf=126, an=-20, en=40, af=-20, ef=40, tie=1, nod=8, mouth=1.4)), ('v0', I | dict(an=170, en=20, af=166, ef=24, mouth=1.4)), ('v1', I | dict(an=184, en=8, af=180, ef=10, mouth=1.4, z=.06)), ('g', I | dict(an=62, en=30, af=62, ef=30, box=1, lean=8))] + [(f'r{k}', run(k / 6, an=40 * sn(k / 6), en=70, af=-40 * sn(k / 6), ef=70)) for k in range(6)]
# ── 기계 ──
def wheel(m, r, w, a, tire='2c2a34', hub='9aa0aa'): put(CYL(), m @ RX(90) @ S(r, r, w), mat(tire)); put(CYL(), m @ RX(90) @ S(r * .62, r * .62, w * 1.12), ME_(hub)); [box(m @ RY(a + k * 72) @ T(r * .34, -w * .56, 0), (r * .4, .03, r * .16), mat('3a3844', 'plain'), 0) for k in range(5)]
def treads(m, l, r, w, t, c='3a3844'):
    n = int((2 * l + 6.28 * r) / .14); tot = 2 * l + 6.283 * r
    for i in range(n):
        d = ((i + t) / n % 1) * tot
        if d < l: p, a = (-l / 2 + d, r), 0
        elif d < l + 3.1416 * r: q = (d - l) / r; p, a = (l / 2 + math.sin(q) * r, math.cos(q) * r), math.degrees(q)
        elif d < 2 * l + 3.1416 * r: p, a = (l / 2 - (d - l - 3.1416 * r), -r), 180
        else: q = (d - 2 * l - 3.1416 * r) / r; p, a = (-l / 2 - math.sin(q) * r, -math.cos(q) * r), 180 + math.degrees(q)
        box(m @ T(p[0], 0, p[1]) @ RY(a), (.11, w, .06), ME_(c, '5a4438'), .1)
def drone(m, q):
    m = m @ T(0, 0, .75) @ RZ(-24) @ F(q.get('tilt', 0)); b = ME_('c8784a', '6a3c30', 4); put(LATHE([(.01, -.3), (.2, -.28), (.36, -.12), (.38, .06), (.28, .22), (.12, .28), (.01, .29)], 20), m, b); put(LATHE([(.39, -.04), (.41, 0), (.39, .04)], 20), m, ME_('d8b858')); tube(curve([(.3, 0, -.02), (.5, 0, .04), (.6, 0, .22)], 6), [.09, .06, .05], b, 9, 1, m); put(SPH(), m @ T(.27, -.08, .06) @ S(.13), mat('20202a', 'plain')); put(SPH(12), m @ T(.35, -.13, .07) @ S(.075), GL('ff5a3a', 1.15)); tube([(0, 0, .28), (0, 0, .46)], .03, ME_('6a7078'), 7, 1, m)
    a = q.get('rot', 0); [put(BOX(.2), m @ T(0, 0, .46) @ RZ(a + s) @ T(.3, 0, 0) @ RX(14) @ S(.56, .11, .02), ME_('d8dce4')) for s in (0, 180)]; tube(curve([(-.3, 0, .1), (-.5, 0, .1), (-.46, 0, -.12), (-.3, 0, -.14)], 8), .035, ME_('5a4a44'), 7, 1, m)
    if q.get('bomb', 1): ball(m @ T(0, 0, -.42), .12, mat('2a2a36', 'metal')); put(CYL(), m @ T(0, 0, -.3) @ S(.06, .06, .05), ME_('d8b858'))
def turret(m, q):
    m = m @ RZ(-24); w = mat('8a6040', 'wood', '5a3a2a'); put(LATHE([(.3, 0), (.36, .1), (.37, .3), (.3, .42)], 18), m, w); [put(LATHE([(.37, z - .03), (.385, z), (.37, z + .03)], 18), m, ME_('6a7078')) for z in (.1, .3)]; ball(m @ T(0, 0, .46), (.27, .27, .2), ME_('8a9a5c', '5a4a34')); G = m @ T(0, 0, .52) @ F(q.get('up', 0)); tube([(.1, 0, 0), (.62 - q.get('rec', 0), 0, 0)], .075, ME_('5a6270'), 10, 1, G); put(CYL(), G @ T(.6 - q.get('rec', 0), 0, 0) @ RY(90) @ S(.1, .1, .1), ME_('4a505c')); put(SPH(12), m @ T(.2, -.16, .52) @ S(.06), GL('ffd040' if not q.get('mad') else 'ff5030', 1.15))
def turwreck(m, q): w = mat('6a4a34', 'wood', '3a2a24'); put(LATHE([(.3, 0), (.36, .1), (.33, .2)], 9, False), m, w); [box(m @ T(R_.uniform(-.4, .4), R_.uniform(-.2, .2), .1) @ RZ(R_.uniform(0, 180)) @ RX(R_.uniform(-40, 40)), (.3, .07, .05), w) for _ in range(6)]
R_ = random.Random(3)
def sawb(m, q):
    m = m @ T(0, 0, .42) @ RZ(-18); a = q.get('rot', 0); st = ME_('c8ced8', '8a6a50', 3); put(CYL(1, 24), m @ RX(90) @ S(.33, .33, .1), st); [put(POLY([(0, 0), (.13, .03), (0, .15)], .07), m @ RY(a + k * 30) @ T(.0, 0, .3), st) for k in range(12)]; put(CYL(), m @ RX(90) @ S(.17, .17, .22), ME_('b0503a')); put(SPH(12), m @ T(.04, -.13, .02) @ S(.075, .04, .075), GL('ffd040', 1.15)); box(m @ T(.04, -.15, .08) @ RY(-14), (.18, .05, .05), ME_('7a3028'), .2)
def crab(m, q):
    z = q.get('z', 0); m = m @ RZ(-24) @ T(0, 0, z); b = ME_('d8a040', '7a4a30', 4); g = ME_('7a828e', '5a4438'); put(BOX(.2, .86, .86), m @ T(0, 0, .46 - q.get('sq', 0) * .16) @ S(.62, .56, .42 - q.get('sq', 0) * .1), b); T0 = m @ T(0, 0, .66 - q.get('sq', 0) * .2); [box(T0 @ T(-.04, y * .1, 0), (.4, .06, .04), mat('2a2530', 'plain'), 0) for y in (-1, 1)]; [put(SPH(12), m @ T(.31, y * .12 - .02, .5 - q.get('sq', 0) * .16) @ S(.03, .07, .07), GL('ff5a3a', 1.15)) for y in (-1, 1)]
    if q.get('toast'): [box(T0 @ T(-.04, y * .1, .12), (.3, .05, .24), GL('ff9a40', .95), .2) for y in (-1, 1)]
    s = q.get('st', 0)
    for y in (-1, 1):
        for i, x in enumerate((.22, -.22)): d = math.sin(s * 6.283 + i * 3.14 + y) * .08; e = q.get('ext', 0); tube([(x, y * .26, .34), (x * 2.1 + d, y * .42, .42 - e * .2), (x * 2.3 + d, y * .46, -z * .6 - e * .1)], [.05, .045, .03], g, 7, 1, m)
def van(m, q):
    m = m @ RZ(-16); b = ME_('9a8a4a', '5a4030', 3); d = ME_('6a5a3a', '3a2c28', 3); x = q.get('wreck'); [treads(m @ T(0, y * .52, .26), 1.3, .24, .28, q.get('t', 0)) for y in (-1, 1)]; [wheel(m @ T(k * .36, -.6, .24), .16, .12, 0, '4a4854') for k in (-1.6, -.5, .5, 1.6)]
    put(BOX(.14, .8, .9), m @ T(0, 0, .72) @ S(1.7, .94, .5), d if x else b); [ball(m @ T(-.7 + i * .35, -.45, .62), .03, ME_('d8c060')) for i in range(5)]
    if x: [put(ROCK(i, .3, 2), m @ T(-.4 + i * .24, 0, 1.0) @ S(.2, .2, .14), mat('2a2530', 'stone')) for i in range(4)]; return
    H = m @ T(-.05 - q.get('rec', 0) * .5, 0, 1.08); put(LATHE([(.46, -.12), (.48, 0), (.42, .22), (.26, .34), (.01, .36)], 20), H, b); put(CYL(), H @ T(-.1, 0, .4) @ S(.2, .2, .1), d); G = H @ T(.3, 0, .1) @ F(q.get('up', 8)); tube([(0, 0, 0), (.95 - q.get('rec', 0), 0, 0)], .09, ME_('5a6270'), 10, 1, G); put(CYL(), G @ T(.95 - q.get('rec', 0), 0, 0) @ RY(90) @ S(.13, .13, .2), ME_('4a505c')); put(SPH(12), H @ T(.34, -.26, .12) @ S(.09), GL('ff5a3a', 1.15)); tube([(-.8, -.2, .9), (-1.0, -.2, 1.0), (-1.0, -.2, 1.3)], .06, d, 8, 1, m)
def tank(m, q):
    m = m @ RZ(-18) @ T(0, 0, q.get('z', 0)); b = ME_('4aa0c8', '3a5a70', 3); w = ME_('e8e0d0', 'a89a88', 3); o = ME_('f0903a'); t = q.get('t', 0); [treads(m @ T(0, y * .46, .25), .98, .23, .26, t) for y in (-1, 1)]; [wheel(m @ T(k * .36, -.54, .23), .15, .12, 0, '4a4854', 'f0c060') for k in (-1, 0, 1)]
    put(BOX(.26, .86, .9), m @ T(0, 0, .74) @ S(1.36, .86, .56), b); box(m @ T(.02, 0, .56), (1.4, .9, .1), w, .1); put(LATHE([(.36, 0), (.38, .08), (.33, .16)], 20), m @ T(-.12, 0, 1.0), o); put(SPH(), m @ T(.52, -.24, .8) @ S(.1), GL('ffe890', 1.1)); put(LATHE([(.13, 0), (.13, .05)], 12), m @ T(.5, -.24, .8) @ RY(80), w); tube([(-.6, .1, .9), (-.78, .1, 1.0), (-.8, .1, 1.24)], .055, ME_('6a7078'), 8, 1, m); box(m @ T(-.1, -.44, .8), (.34, .04, .22), w, .1); put(POLY([(-.07, -.06), (.07, -.06), (0, .08)], .05), m @ T(-.1, -.47, .8), o)
    if q.get('ride'): R = Person(m @ T(-.12, 0, .78) @ RZ(8), HL | dict(leg=.02), dict(an=70, en=20, af=60, ef=30, wind=.6)); R.spikes('6a3426', [(180, 10, .13, .06, .3), (150, 34, .14, .06, .2), (210, 34, .14, .06, .2)], (.13, .134, .14), '9a5634'); put(LATHE([(.14, -.018), (.146, 0), (.14, .018)], 18), R.H @ T(-.008, 0, .068) @ F(8), ME_('6a4a34')); [put(CYL(), R.H @ RZ(y * 24) @ T(.14, 0, .08) @ RY(90) @ S(.04, .04, .04), GL('7adfff', .9)) for y in (-1, 1)]
def cannon(m, q): m = m @ T(0, 0, .3); tube([(-.1, 0, 0), (.62, 0, 0)], .085, ME_('e8e0d0', 'a89a88'), 12, 1, m); put(CYL(), m @ T(.6, 0, 0) @ RY(90) @ S(.125, .125, .16), ME_('f0903a')); ball(m @ T(-.08, 0, 0), .16, ME_('4aa0c8'))
# ── 작은 물건 ──
def thing(k):
    def f(m, q):
        n = m @ T(0, 0, .3)
        if k in 'HSRF':
            c = dict(H='e8b03a', S='d85a3a', R='5a9a4a', F='e8503a')[k]; put(BOX(.14), n @ RZ(-24) @ S(.56, .4, .44), ME_(c)); [box(n @ RZ(-24) @ T(x, 0, 0), (.06, .42, .46), ME_('f4ead0'), .1) for x in (-.2, .2)]
            t = {'H': [(-.09, .1, -.09, -.1), (.09, .1, .09, -.1), (-.09, 0, .09, 0)], 'S': [(.09, .1, -.08, .1), (-.08, .1, -.08, 0), (-.08, 0, .08, 0), (.08, 0, .08, -.1), (.08, -.1, -.09, -.1)], 'R': [(-.08, -.1, -.08, .1), (-.08, .1, .08, .1), (.08, .1, .08, .0), (.08, 0, -.08, 0), (-.02, 0, .09, -.1)], 'F': [(-.08, -.1, -.08, .1), (-.08, .1, .09, .1), (-.08, 0, .06, 0)]}[k]; [tube([(a, -.29, b), (c_, -.29, d)], .03, GL('fffbe8', 1.1), 6, 1, n) for a, b, c_, d in t]
        elif k == 'bomb': [put(CYL(), n @ T(x, y, 0) @ S(.09, .09, .26), ME_('5a7a48')) or put(CYL(), n @ T(x, y, .18) @ S(.035, .035, .1), ME_('d8b050')) for x, y in ((-.13, 0), (.13, 0), (0, -.14))]
        elif k == 'food': put(LATHE([(.1, -.12), (.2, -.1), (.27, .06), (.25, .07), (.01, .05)], 18), n, mat('e8e8f0', 'gloss')); ball(n @ T(0, 0, .07), (.23, .23, .12), mat('fff4e0', 'fur', 'e0d0b0')); [ball(n @ T(x, y, .17), (.07, .07, .04), mat(c, 'plain')) for x, y, c in ((-.08, -.06, 'd8483a'), (.08, -.04, '58a848'), (0, .05, 'f0c040'))]
        elif k == 'gem': put(LATHE([(.02, -.2), (.17, .02), (.1, .13), (.01, .13)], 6, False), n, mat('4ae0ff', 'gloss')); put(SPH(12), n @ T(-.05, -.12, .06) @ S(.03), GL('ffffff'))
        elif k == 'medal': put(CYL(1, 24), n @ RX(90) @ S(.18, .18, .06), ME_('f4c040', 'd89020')); put(POLY([(.12 * (1 if i % 2 else .45) * math.cos(i * .6283 + 1.5708), .12 * (1 if i % 2 else .45) * math.sin(i * .6283 + 1.5708)) for i in range(10)], .1), n, ME_('fff0a0'))
        elif k == 'gear': R = m @ T(0, 0, .3) @ RX(90) @ RZ(q.get('a', 0)); g = ME_('b0b6c0', '7a5a44'); put(CYL(), R @ S(.17, .17, .08), g); [box(R @ RZ(i * 45) @ T(.19, 0, 0), (.09, .08, .08), g, .1) for i in range(8)]; put(CYL(), R @ T(0, 0, .04) @ S(.07, .07, .04), mat('2a2530', 'plain'))
        elif k == 'spring': tube([(math.cos(i * .9) * .08, math.sin(i * .9) * .08, i * .012) for i in range(28)], .02, ME_('d0d6e0'), 5, 1, m @ T(0, 0, .15))
        elif k == 'plate': put(POLY([(-.18, -.1), (.1, -.14), (.18, .06), (-.02, .16), (-.16, .08)], .05), n @ RY(q.get('a', 0)), ME_('8a9a5c', '5a4a34', 5))
        elif k == 'head': h = n @ RY(q.get('a', 0)); L = dict(tc=ME_('9aa0aa', '5a4a40', 5), hat='pot', hc=ME_('66763e', '5a4a34')); Tin.head(type('o', (), {})(), h, 1.3, None, L, dict(eye=0))
        elif k == 'nade': R = n @ RY(q.get('a', 0)); put(CYL(), R @ S(.07, .07, .18), ME_('5a7a48')); put(CYL(), R @ T(0, 0, .13) @ S(.03, .03, .09), ME_('d8b050'))
        elif k == 'ball': ball(n, .13, mat('34343f', 'metal')); ball(n @ T(-.05, -.1, .05), .025, mat('ffffff', 'plain')); tube([(0, 0, .12), (.04, 0, .2)], .02, ME_('d8b050'), 6, 1, n); ball(n @ T(.05, 0, .22), .04, GL('ffc040'))
        elif k == 'rocket': R = n @ RY(90); put(LATHE([(.07, -.24), (.075, .12), (.05, .2), (.01, .27)], 14), R, ME_('d8dce4')); put(LATHE([(.078, .06), (.078, .1)], 14), R, ME_('d8483a')); [box(R @ RZ(a) @ T(.09, 0, -.2), (.1, .02, .12), ME_('d8483a'), .1) for a in (0, 90, 180, 270)]
        elif k == 'crate': w = mat('b07a48', 'wood', '7a4e30'); put(BOX(.05), m @ RZ(-20) @ T(0, 0, .42) @ S(.84, .7, .84), w); [box(m @ RZ(-20) @ T(x, -.36, .42), (.1, .06, .84), mat('8a5a34', 'wood')) for x in (-.36, .36)]; [box(m @ RZ(-20) @ T(0, -.36, z), (.84, .06, .1), mat('8a5a34', 'wood')) for z in (.06, .78)]; box(m @ RZ(-20) @ T(0, -.35, .42) @ RY(44), (.94, .04, .09), mat('8a5a34', 'wood'))
        elif k == 'barrel': put(LATHE([(.3, 0), (.32, .04), (.32, .8), (.3, .86), (.01, .86)], 20), m, ME_('d8483a', '7a3a30', 3)); [put(LATHE([(.325, z - .025), (.345, z), (.325, z + .025)], 20), m, ME_('a83a30')) for z in (.28, .58)]; put(LATHE([(.324, .36), (.326, .5)], 20), m, ME_('f4d050'))
        elif k == 'chest': b = ME_('4a7ab0'); put(BOX(.1), m @ RZ(-20) @ T(0, 0, .26) @ S(.8, .5, .5), b); box(m @ RZ(-20) @ T(0, -.26, .3), (.14, .06, .16), ME_('f4d050'), .1); [box(m @ RZ(-20) @ T(x, 0, .26), (.07, .53, .53), ME_('d8dce4')) for x in (-.3, .3)]
    return f
# ── 폭발 ──
def boom(m, q):
    t = q['t']; R = random.Random(q.get('s', 1)); n = q.get('n', 16); s0 = q.get('r', 1.0)
    for i in range(n):
        a = R.uniform(0, 6.283); e = R.uniform(-.2, 1) * 1.3; d = R.uniform(.2, 1) ** .6; r0 = R.uniform(.3, .5); lag = R.uniform(0, .22); u = (t - lag) / (1 - lag)
        if u <= 0: continue
        w = 1 - (1 - u) ** 3; p = V((math.cos(a) * math.cos(e) * d * w * 1.0, math.sin(a) * .5 * d * w, .5 + math.sin(e) * d * w * .9 + u * u * .7)) * s0; r = r0 * s0 * (min(1, u * 5) ** .5) * (1 - max(0, u - .35) / .65) ** .55
        if r < .03: continue
        c = 'fff6d0' if u < .14 else 'ffe060' if u < .3 else 'ff9a30' if u < .46 else 'e84a20' if u < .6 else None; mt = GL(c, 1.12) if c else mat('b09a94' if u < .72 else '8a7c84', 'cloth', '6a5c68', scale=3); put(ROCK(i % 7, .34, 3), m @ T(*p) @ RZ(i * 40) @ S(r), mt)
        if c and u > .14: put(ROCK(i % 7, .34, 3), m @ T(p.x * .92, p.y - r * .5, p.z - r * .1) @ S(r * .72), GL({'ffe060': 'fff6d0', 'ff9a30': 'ffe060', 'e84a20': 'ff9a30'}[c], 1.12))
MUZ = [(f'z{k}', dict(k=k)) for k in range(3)]
def muzzle(m, q):
    k = q['k']; n = m @ T(0, 0, .4); l = (.55, .8, .5)[k]
    for c, s in (('ff8a30', 1), ('ffe060', .74), ('fffbe0', .45)): put(LATHE([(.01, 0), (.13 * s, .12), (.16 * s, .26 * s), (.07 * s, .7 * l * s + .1), (.01, l * s + .16)], 10), n @ T(0, -.1 / s, 0) @ RY(90), GL(c, 1.12)); [put(CYL(0, 6), n @ T(.16, -.1 / s, 0) @ RY(90 + a) @ T(0, 0, .16 * s) @ S(.06 * s, .06 * s, .4 * s * l), GL(c, 1.12)) for a in (-60, 60, -30, 30)]
G = dict(suns='day', amb='7a84a8', ambs=.95)
SHEETS = dict(
  sq_hero=lambda: sheet('sq_hero', [('', hero)], HERO, 112, 96, U, 8, foot=22, **G),
  sq_tin=lambda: sheet('sq_tin', [('', tinman('tin'))], tposes(TF), 112, 92, U, 6, foot=20, **G),
  sq_shd=lambda: sheet('sq_shd', [('', tinman('shd'))], [p for p in tposes(SH) if p[0] not in ('a0', 'a1', 'n0', 'n1')] + SHA, 112, 100, U, 6, foot=20, **G),
  sq_rkt=lambda: sheet('sq_rkt', [('', tinman('rkt'))], [p for p in tposes(TF | dict(an=70, en=60)) if p[0] not in ('n0', 'n1')] + [('c0', CR | TF | dict(an=70, en=60)), ('c1', CR | TF | dict(an=70, en=60, lean=8, empty=1, mad=1))], 112, 92, U, 6, foot=20, **G),
  sq_mec=lambda: sheet('sq_mec', [('', mec)], MEC, 96, 92, U, 6, foot=20, **G),
  sq_mach=lambda: sheet('sq_mach', [('drn', drone)], [(str(k), dict(rot=k * 45, tilt=-6)) for k in range(4)] + [(f'e{k}', dict(rot=k * 45, bomb=0, tilt=-6)) for k in range(4)], 112, 88, U, 8, foot=20, **G),
  sq_tur=lambda: sheet('sq_tur', [('', turret)], [('0', dict(up=4)), ('1', dict(up=30)), ('2', dict(up=60)), ('0f', dict(up=4, rec=.12, mad=1)), ('1f', dict(up=30, rec=.12, mad=1)), ('2f', dict(up=60, rec=.12, mad=1))], 88, 76, U, 6, foot=20, **G),
  sq_saw=lambda: sheet('sq_saw', [('', sawb)], [(str(k), dict(rot=k * 7.5)) for k in range(4)], 60, 56, U, 4, foot=16, **G),
  sq_crab=lambda: sheet('sq_crab', [('', crab)], [(f'w{k}', dict(st=k / 4)) for k in range(4)] + [('s', dict(sq=1)), ('j', dict(ext=1, z=.1)), ('t', dict(toast=1, sq=.4))], 80, 64, U, 7, foot=18, **G),
  sq_van=lambda: sheet('sq_van', [('', van)], [(f'm{k}', dict(t=k / 4)) for k in range(4)] + [('f0', dict(rec=.24)), ('f1', dict(rec=.1)), ('u', dict(up=46)), ('uf', dict(up=46, rec=.2)), ('x', dict(wreck=1))], 128, 84, U, 5, foot=22, **G),
  sq_tank=lambda: (sheet('sq_tank', [('', tank)], [(f'm{k}', dict(t=k / 4)) for k in range(4)] + [(f'r{k}', dict(t=k / 4, ride=1)) for k in range(4)], 104, 100, U, 4, foot=22, **G)),
  sq_cannon=lambda: sheet('sq_cannon', [('', cannon)], [('c', {})], 64, 40, U, 1, foot=12, pitch=0, **G),
  sq_item=lambda: sheet('sq_item', [(k, thing(k)) for k in ('H', 'S', 'R', 'F', 'bomb', 'food', 'gem', 'medal', 'spring', 'ball', 'rocket', 'crate', 'barrel', 'chest')] + [(f'{k}{i}', (lambda kk, ii: lambda m, q: thing(kk)(m, dict(a=ii * 45)))(k, i)) for k in ('gear', 'plate', 'head', 'nade') for i in range(4)], [('', {})], 52, 48, U, 8, foot=12, **G),
  sq_boom=lambda: sheet('sq_boom', [('a', boom)], [(str(k), dict(t=.04 + k / 12 * .96, s=3)) for k in range(12)], 112, 116, U, 6, foot=26, **G),
  sq_boom2=lambda: sheet('sq_boom2', [('b', boom)], [(str(k), dict(t=.04 + k / 14 * .96, s=8, n=30, r=1.9)) for k in range(14)], 200, 200, U, 5, foot=44, **G),
  sq_muz=lambda: sheet('sq_muz', [('', muzzle)], MUZ, 56, 40, U, 3, foot=20, pitch=0, **G))
if __name__ == '__main__':
    for n in ARGS: SHEETS[n]()
