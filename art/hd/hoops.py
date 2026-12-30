"""농구 선수 아홉, 골대, 공, 체육관 둘. 유니폼은 자홍색으로 그려 게임에서 팀 색으로 바꾼다."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from scene import *
import kit
sn = lambda x: math.sin(x * 2 * math.pi)
JM, JD, WH = 'e01fd0', 'a01496', 'f6f4f0'
def player(L):
    def f(m, q):
        m = m @ RZ(-30 + q.get('yaw', 0)) @ S(L.get('s', 1)); w = L.get('w', .19); p = Person(m, dict(top=JM, pants=JD, skin=L['skin'], sleeve=L['skin'], fore=L['skin'], hand=L['skin'], shin=L['skin'], shoe=L.get('shoe', WH), sole=L.get('sole', 'd8384a'), hair=L['hair'], w=w, th=L.get('th', .96), fat=L.get('fat', 1), hs=1.1, foot=1.12, hd=1.15, leg=.9, arm=.68, pad=1, iris='1c1a2c', kpad=L.get('kpad')), q); jm, jd, wh = mat(JM), mat(JD), mat(WH)
        for k in 'nf': put(LATHE([(.72, .04), (.95, .0), (1.12, -.24), (1.2, -.42), (1.02, -.42), (.8, -.1)], 14), p.J['hip' + k] @ S(.112 * L.get('fat', 1) ** .5), jd) and put(LATHE([(1.17, -3.0), (1.27, -3.1), (1.27, -3.4), (1.17, -3.5)], 14), p.J['hip' + k] @ S(.105 * L.get('fat', 1) ** .5), wh); put(LATHE([(1.05, 0), (1.12, -2.9), (.96, -2.95)], 14), p.J['hip' + k] @ S(.108 * L.get('fat', 1) ** .5), jd); put(CYL(.92), p.J['foot' + k] @ T(0, 0, .09) @ S(.062, .062, .13), wh)
        C = p.J['chest0']; [tube([(-.02, y * w * .72, .53), (.03, y * w * .72, .55), (.1, y * w * .66, .46)], .035, wh, 6, 1, C) for y in (-1, 1)]; put(LATHE([(.98, -.03), (1.05, 0), (1.05, .05), (.98, .08)], 16), C @ S(.158 * L.get('fat', 1), w * .94 * L.get('fat', 1), 1), wh)
        [box(C @ T(.163 * L.get('fat', 1), y, .28), (.02, .035, .17), wh, .1) for y in ((-.05, .05) if L.get('num', 1) else (0,))]
        if L.get('band'): put(LATHE([(.123, -.02), (.133, 0), (.133, .045), (.123, .06)], 16), p.H @ T(-.004, 0, .055), mat(L['band']))
        if L.get('brow'): pass
        if L['style'] == 'bald': put(SPH(), p.H @ T(-.018, 0, .03) @ S(.124, .126, .138), mat(L['hair'], 'skin'))
        else: p.spikes(L['hair'], STY[L['style']], L.get('base'), L.get('hair2'))
        if L.get('wrist'): put(CYL(), p.J['eln'] @ T(0, 0, -.25) @ S(.056, .056, .07), mat(L['wrist']))
        if L.get('beard'): tufts(p.H @ T(.04, 0, -.1), (.085, .1, .06), 70, .07, mat(L['hair'], 'fur'), .02, (.2, 0, -1), .7, 5, lambda d: d.z < .3 and d.x > -.2, .1)
        if L['style'] == 'bun': ball(p.H @ T(-.13, 0, .12), .06, mat(L['hair'], 'fur'))
        if L['style'] == 'tail': tube(curve([(-.12, 0, .06), (-.24, 0, .04), (-.3, 0, -.12)], 6), [.04, .05, .01], mat(L['hair'], 'fur'), 8, 1, p.H)
    return f
STY = dict(spike=[(200, 26, .17, .06, .1), (165, 34, .18, .06, .1), (180, 60, .19, .06, 0), (230, 40, .16, .055, .1), (130, 40, .16, .055, .1), (30, 62, .16, .05, .1), (-30, 62, .16, .05, .1), (0, 80, .18, .055, 0), (60, 56, .15, .05, .1), (-60, 56, .15, .05, .1)],
  bang=[(180, 10, .12, .07, .3), (215, 24, .13, .06, .4), (145, 24, .13, .06, .4), (28, 44, .15, .055, .9), (-28, 44, .15, .055, .9), (0, 52, .14, .05, .8), (70, 40, .14, .055, .7), (-70, 40, .14, .055, .7), (100, 14, .14, .05, .7), (-100, 14, .14, .05, .7)],
  short=[(a, 40, .09, .05, .1) for a in range(0, 360, 40)], bun=[(a, 30, .08, .05, .3) for a in range(0, 360, 45)], tail=[(a, 34, .1, .05, .4) for a in range(0, 360, 40)],
  afro=[(a, e, .13, .08, 0) for a in range(0, 360, 30) for e in (10, 40, 70)], mohawk=[(180 - 180 * (k < 3), 90 - abs(k - 2.5) * 24, .2, .055, 0) for k in range(6)], side=[(-60, 30, .2, .06, .9), (-30, 50, .2, .06, .9), (-90, 20, .18, .06, .8), (180, 20, .12, .07, .4), (60, 50, .12, .06, .3), (120, 30, .12, .06, .4), (220, 30, .14, .06, .5)])
CH = dict(
  onyu=dict(skin='f2c49c', hair='2f5fd0', hair2='1f3f9a', style='bang', band='f6f4f0', wrist='f6f4f0', w=.175, th=.9, s=.95), kangu=dict(skin='e8b088', hair='ffc83a', hair2='e09a20', style='spike', wrist='2a2a34', w=.19, s=1.03, kpad='2a2a34'), daesan=dict(skin='c98a60', hair='2a2028', style='bun', beard=1, w=.24, th=1.2, fat=1.2, s=1.14, shoe='2a2a34'),
  r1=dict(skin='f4d0ac', hair='7a4a2a', style='short', w=.18, th=.9, s=.96), r2=dict(skin='d09468', hair='1c1a22', style='mohawk', w=.19, s=1.02, wrist='f6f4f0'), r3=dict(skin='e8b48c', hair='a8a8b8', style='bald', w=.25, th=1.24, fat=1.25, s=1.16, beard=0) | dict(hair='d8a47c'), r4=dict(skin='8a5a3c', hair='2a1c18', style='afro', w=.19, s=1.05, band='ffd84a'), r5=dict(skin='f6dcc0', hair='e8e8f4', hair2='a8b0d0', style='side', w=.175, th=.88, s=1.02), r6=dict(skin='e0a880', hair='30a878', hair2='1c7a5a', style='tail', w=.18, th=.92, s=.97, wrist='2a2a34'))
B0 = dict(lean=10, hn=24, kn=36, hf=-14, kf=30, hbn=9, hbf=9, tn=8, tf=-6)
def rn(t, **k): s = sn(t); return dict(lean=18, hn=56 * s, hf=-56 * s, kn=20 + 72 * max(0, sn(t + .3)), kf=20 + 72 * max(0, sn(t + .8)), z=.06 * abs(sn(t + .1)), an=-46 * s, af=46 * s, en=70, ef=70, tn=-16 * (s < 0), tf=-16 * (s > 0)) | k
AIR = dict(hn=10, kn=30, hf=-12, kf=40, tn=-34, tf=-34, lean=-4)
FR = [(f'i{k}', B0 | dict(an=22, en=60, af=22, ef=60, z=-.05 + sn(k / 4) * .012)) for k in range(4)] + [(f'b{k}', B0 | dict(an=34 + 16 * (k in (0, 1)), en=50 - 22 * (k in (1, 2)), af=20, ef=70, bf=30, z=-.06 + sn(k / 4) * .01, lean=16)) for k in range(4)] + [(f'r{k}', rn(k / 8)) for k in range(8)] + [(f'd{k}', rn(k / 8, an=40 + 14 * sn(k / 4), en=46 - 20 * sn(k / 4), lean=22)) for k in range(8)] + [
  (f's{k}', B0 | dict(lean=20, z=-.18, hn=54, kn=74, hf=10, kf=60, hbn=20, hbf=20, an=60 + sn(k / 4) * 8, bn=50, af=60 - sn(k / 4) * 8, bf=50, en=30, ef=30, yaw=-14)) for k in range(4)] + [
  ('j0', B0 | dict(lean=12, z=-.18, hn=52, kn=76, hf=20, kf=70, an=60, en=90, af=60, ef=90)), ('j1', AIR | dict(an=130, en=80, af=120, ef=70)), ('j2', AIR | dict(an=164, en=16, af=120, ef=60, wn=40)), ('j3', AIR | dict(an=150, en=14, af=70, ef=70, wn=80)),
  ('k0', B0 | dict(lean=22, z=-.1, hn=70, kn=90, hf=-30, kf=10, an=10, en=60, af=20, ef=70)), ('k1', dict(lean=4, hn=86, kn=96, hf=-34, kf=50, tn=-20, tf=-40, an=150, en=50, af=70, ef=40, bf=30)), ('k2', dict(lean=-12, hn=70, kn=100, hf=-20, kf=90, tn=-20, tf=-40, an=184, en=30, af=60, ef=50, bf=40, mouth=1)), ('k3', dict(lean=22, hn=50, kn=80, hf=10, kf=90, tn=-30, tf=-40, an=130, en=4, af=40, ef=60, wn=30, mouth=1)), ('k4', dict(lean=-6, hn=30, kn=60, hf=10, kf=70, tn=-30, tf=-40, an=176, en=6, af=20, ef=50, mouth=1)),
  ('u0', AIR | dict(hn=80, kn=90, lean=6, an=150, en=20, af=40, ef=60)), ('u1', AIR | dict(hn=60, kn=80, lean=2, an=168, en=4, af=30, ef=60, wn=30)), ('l0', AIR | dict(an=172, en=6, af=166, ef=10, bn=14, bf=14, mouth=1)), ('l1', AIR | dict(lean=16, an=140, en=6, af=150, ef=10, bn=14, bf=14)),
  ('t0', B0 | dict(lean=30, an=80, en=10, af=10, ef=60, z=-.12, hn=60, kn=60, hf=-36, kf=16)), ('t1', B0 | dict(lean=26, twist=30, an=60, en=20, af=-10, ef=60, z=-.1, hn=56, kn=60, hf=-34, kf=16)), ('p0', B0 | dict(an=50, en=100, af=50, ef=100)), ('p1', B0 | dict(lean=18, an=86, en=6, af=86, ef=6, hn=40, kn=36)), ('f', dict(pitch=-74, z=-.72, x=-.3, hn=50, kn=40, hf=20, kf=50, an=60, en=30, af=40, ef=30, bn=40, bf=30, eye=.1, mouth=1)), ('v0', B0 | dict(lean=-4, an=166, en=20, af=160, ef=30, mouth=1, kn=12, kf=12, hn=6, hf=-6)), ('v1', B0 | dict(lean=-8, an=176, en=10, af=172, ef=16, mouth=1, hn=30, kn=70, hf=-10, kf=70, z=.16, tn=-30, tf=-30)), ('o', B0 | dict(lean=34, an=10, en=20, af=10, ef=20, nod=-24, eye=.3, hn=10, kn=14))]
# 제치기(c), 돌아 나가기(h), 슛 페이크(e), 막아서기(z)
FR += [('c0', B0 | dict(lean=30, z=-.2, hn=60, kn=70, hf=-26, kf=30, an=34, en=20, bn=30, af=20, ef=70, bf=40, yaw=26)), ('c1', B0 | dict(lean=30, z=-.24, hn=30, kn=70, hf=40, kf=80, hbn=26, hbf=22, an=56, en=30, bn=-20, af=40, ef=60, bf=50, yaw=-46))] + [(f'h{k}', rn(.1 + k * .3, an=44, en=60, af=40, ef=80, lean=20, yaw=95 + k * 90)) for k in range(3)] + [
  ('e0', B0 | dict(lean=-2, z=.01, hn=14, kn=20, hf=-8, kf=14, tn=-20, tf=-20, an=150, en=60, af=130, ef=60, mouth=1))] + [(f'z{k}', B0 | dict(lean=20, z=-.24, hn=50, kn=78, hf=26, kf=72, hbn=30, hbf=30, an=70 + k * 10, bn=78, af=74 - k * 10, bf=78, en=14, ef=14, yaw=-10 + k * 6)) for k in range(2)]
def hoop(m, q):
    """왼쪽을 보는 골대. 받침은 오른쪽"""
    st = mat('5a6480', 'metal', '3c4460'); rd = mat('ff6a2a', 'plain'); wt = mat('f4f6fc', 'plain'); m = m @ RZ(-24)
    if q['p'] == 'back':
        box(m @ T(1.2, 0, .12), (1.3, 1.2, .24), mat('d8384a', 'cloth'), .1); tube(curve([(1.3, 0, .2), (1.24, 0, 2.2), (.9, 0, 3.0), (.44, 0, 3.15)], 12), .1, st, 10, 1, m); tube([(1.2, 0, 1.4), (.5, 0, 2.9)], .05, st, 8, 1, m); box(m @ T(1.26, 0, 1.0), (.36, .4, 1.6), mat('d8384a', 'cloth'), .12)
        B = m @ T(.36, 0, 3.3); box(B, (.07, 1.75, 1.15), wt, .02); box(B @ T(-.045, 0, 0), (.02, 1.6, 1.0), mat('cfe4f8', 'plain'), .02); [box(B @ T(-.06, y, z), (.02, w, h), mat('e0483a', 'plain'), .02) for y, z, w, h in ((0, .06, .62, .05), (0, -.36, .62, .05), (-.3, -.15, .05, .46), (.3, -.15, .05, .46))]; box(m @ T(.2, 0, 2.86), (.3, .16, .08), rd, .1)
    sg = range(0, 17) if q['p'] == 'back' else range(8, 17); a = [V((-.12 + math.cos(k / 16 * 6.283) * .3, math.sin(k / 16 * 6.283) * .3, 2.86)) for k in range(17)]; pts = [p for p in a if (p.y > -.02 if q['p'] == 'back' else p.y < .02)]; pts.sort(key=lambda p: p.x); tube(pts, .032, rd, 8, 1, m); sw = q.get('sw', 0)
    for k in range(12):
        t = k / 12 * 6.283; y = math.sin(t)
        if (y > 0) == (q['p'] == 'back'):
            for d in (1, -1): tube([(-.12 + math.cos(t + d * j * .26) * (.3 - .05 * j + sw * .06 * j), math.sin(t + d * j * .26) * (.3 - .05 * j + sw * .06 * j), 2.84 - j * .14 + sw * .09 * j) for j in range(4)], .013, wt, 4, 1, m)
def bball(m, q): B = m @ T(0, 0, .2) @ RY(q['r']) @ S(.155); ball(B, 1, mat('e8782c', 'gloss', 'd0621e')); dk = mat('3a1c14', 'plain'); [tube([V((math.cos(a / 14 * 6.283) * 1.01, 0, math.sin(a / 14 * 6.283) * 1.01)) for a in range(15)], .05, dk, 5, 1, B @ r) for r in (RZ(20), RX(90) @ RZ(0), RZ(70), RZ(-40))]
def court(big, fr):
    kit.reset(); R.seed(3); st = mat; w, d = 23.3, 7.4; ink = mat('f8f4ec', 'plain'); key = mat('c8402e' if not big else '2a50b0', 'cloth')
    for i in range(64):
        for j in range(6): x = -w / 2 - 8 + (i % 4) * 1.6 + j * 6.8; put(BOX(0), T(x + 3.4, -15.5 + i * .42, -.05) @ S(6.79, .41, .1), mat(R.choice(('e0a462', 'd89a58', 'e6ae6e', 'd4924e') if not big else ('c88a50', 'c08248', 'd09458', 'bc7c44')), 'wood', scale=1.2))
    L = lambda x, y, sx, sy: put(BOX(0), T(x, y, .004) @ S(sx, sy, .012), ink); [L(0, s * d / 2, w, .07) for s in (-1, 1)]; [L(s * w / 2, 0, .07, d) for s in (-1, 1)]; L(0, 0, .07, d)
    ring = lambda x, r, a0, a1, n=40: tube([V((x + math.cos(a0 + (a1 - a0) * i / n) * r, math.sin(a0 + (a1 - a0) * i / n) * r, .006)) for i in range(n + 1)], .035, ink, 4, .3); ring(0, 1.15, 0, 6.2832); put(CYL(1, 40), T(0, 0, -.002) @ S(1.12, 1.12, .01), key); put(POLY([(math.sin(i * .3927) * (.86 if i % 2 == 0 else .52), math.cos(i * .3927) * (.86 if i % 2 == 0 else .52)) for i in range(16)], .01), T(0, 0, .008) @ RX(90), mat('ffc83a', 'plain'))
    for s in (-1, 1): put(BOX(0), T(s * (w / 2 - 2.1), 0, .0) @ S(4.2, 2.6, .008), key); L(s * (w / 2 - 4.2), 0, .07, 2.6); [L(s * (w / 2 - 2.1), y * 1.3, 4.2, .07) for y in (-1, 1)]; ring(s * (w / 2 - 4.2), 1.15, 0, 6.2832); ring(s * (w / 2 - 1.2), 6.0, math.pi / 2 + .98 if s > 0 else -math.pi / 2 + .98, math.pi * 1.5 - .98 if s > 0 else math.pi / 2 - .98)
    wl = mat('d8c4a0' if not big else '2a2f5a', 'cloth', 'c4ac84' if not big else '1f2348', scale=1.4); wd = mat('9a6238' if not big else '1f2f7a', 'wood')
    put(BOX(0), T(0, d / 2 + 1.5, .45) @ S(40, .12, .9), mat('c8402e' if not big else '2a50b0', 'cloth')); [put(BOX(.05), T(x * 3.1, d / 2 + 1.42, .45) @ S(2.7, .06, .62), mat(R.choice(('f6f4f0', 'ffc83a', '2f5fd0', '30a878')), 'plain')) for x in range(-5, 6)]
    skin = ('f2c49c', 'e8b088', 'c98a60', 'f6dcc0', '8a5a3c'); shirt = ('d8384a', '2f5fd0', 'ffc83a', 'f6f4f0', '30a878', '8a4aa0', 'e8782c', '3a3f5a'); hair = ('2a2028', '5a3a28', '1c1a22', '8a5a30', '3a3040')
    for r in range(5 if big else 3):
        y = d / 2 + 2.3 + r * .95; z = .5 + r * .62; put(BOX(0), T(0, y + .3, z - .4) @ S(44, .95, .8), mat('4a4e6a' if big else 'b0a08c', 'cloth'))
        for i in range(56):
            x = -21 + i * .76 + (r % 2) * .38 + R.uniform(-.08, .08)
            if R.random() < .08: continue
            up = R.random() < (.35 if fr else .06); b = (.12 if up else 0) + R.uniform(0, .05); sh = mat(R.choice(shirt), 'cloth'); sk = mat(R.choice(skin), 'skin'); ball(T(x, y, z + .42 + b), (.22, .16, .34), sh); ball(T(x, y - .02, z + .9 + b), .155, sk); ball(T(x, y + .03, z + .95 + b), (.165, .16, .155), mat(R.choice(hair), 'plain'))
            if up: [tube([(x + s * .2, y, z + .6 + b), (x + s * .32, y - .04, z + .95 + b), (x + s * .26, y - .06, z + 1.25 + b)], [.06, .05, .045], sk, 6) for s in (-1, 1)]
            elif R.random() < .1: box(T(x, y - .2, z + .72), (.5, .03, .3), mat(R.choice(shirt), 'plain'), .05)
    yb = d / 2 + (7.6 if big else 5.4)
    if not big:
        put(BOX(0), T(0, yb, 5) @ S(50, .2, 12), wl); [put(BOX(0), T(x * 4.4, yb - .14, 5.6) @ S(3.4, .1, 2.5), mat('bfe8ff', 'glow', glow=1.0)) for x in range(-5, 6)]; [box(T(x * 4.4 + a * .85, yb - .22, 5.6), (.1, .06, 2.5), wd, 0) for x in range(-5, 6) for a in (-1, 0, 1)]; [box(T(x * 4.4, yb - .22, 5.6 + z), (3.5, .06, .1), wd, 0) for x in range(-5, 6) for z in (-1.2, 0, 1.2)]; [box(T(x * 4.4 + 2.2, yb - .2, 5), (.4, .3, 12), wd, .02) for x in range(-6, 6)]
        [box(T(x, yb - .3, 3.5), (3.6, .05, .8), mat(c, 'cloth'), .02) for x, c in ((-8.8, 'd8384a'), (0, '2f5fd0'), (8.8, '30a878'))]; [box(T(0, yb - 1.5, 8.4 + k * 1.3), (50, .2, .24), wd, 0) for k in range(3)]; [put(LATHE([(.1, .4), (.5, 0), (.52, -.06)], 14), T(x * 4.4 + 2.2, yb - 2.4, 8.0), mat('3a4a5a', 'metal')) and ball(T(x * 4.4 + 2.2, yb - 2.4, 7.92), (.4, .4, .1), mat('fff4d0', 'glow', glow=1.1)) for x in range(-5, 5)]
        sun(38, 24, 3.0, 'fff2dc'); sun(-58, 30, 1.2, 'cfe8ff', False); ambient('b0a8b8', .75)
    else:
        put(BOX(0), T(0, yb, 6) @ S(60, .2, 14), wl); box(T(0, yb - 1.2, 8.2), (6.4, 1, 2.6), mat('141830', 'plain'), .04); [box(T(s * 1.6, yb - 1.75, 8.3), (2.4, .05, 1.6), mat('ffb040', 'glow', glow=1.0), .04) for s in (-1, 1)]; [box(T(s * 1.6, yb - 1.8, 8.3), (2.1, .05, 1.3), mat('7a2a18', 'plain'), .04) for s in (-1, 1)]
        for x in range(-6, 7): box(T(x * 3.4, yb - .6, 6.3), (2.2, .06, 1.3), mat(R.choice(('d8384a', '2f5fd0', 'ffc83a', '30a878')), 'cloth'), .02)
        for x in range(-7, 8): x != 0 and [put(CYL(.7, 12), T(x * 2.9, yb - 2, 10 + a * .9) @ RX(24) @ S(.34, .34, .5), mat('3a3f5a', 'metal')) or ball(T(x * 2.9, yb - 2.1, 9.76 + a * .9), (.28, .28, .1), mat('fff8e0', 'glow', glow=1.1)) for a in (0, 1)]
        sun(34, 20, 3.0, 'fff6ea'); sun(-60, 0, 1.4, '7a90ff', False); ambient('5a5a90', .8); [lamp(x, 1, 6, 'ffe8c0', 500, 1.5) for x in (-8, 0, 8)]
    # 비스듬히 내려다보는 직교 카메라
    n = f'court{2 if big else 1}{"b" if fr else "a"}'; s = bpy.context.scene; W, H, U, PT = 1000, 560, .0265, 24; o = snap_cam(W * U, PT, d); render(n, W, H)
def snap_cam(scale, pt, d):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; c.clip_end = 400; o = bpy.data.objects.new('c', c); kit.COL.objects.link(o); a = math.radians(pt); D = 30; up = 2.6; o.location = (0, -D * math.cos(a) - up * math.sin(a) * -1, D * math.sin(a) + up * math.cos(a)); o.rotation_euler = (math.pi / 2 - a, 0, 0); bpy.context.scene.camera = o; return o
def render(name, w, h, K=2):
    K = 1 if kit.DRAFT else K; s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE'; s.eevee.taa_render_samples = 6 if kit.DRAFT else 20; s.view_settings.view_transform = 'Standard'; r = s.render; r.resolution_x = w * K; r.resolution_y = h * K; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('SCENE', name, flush=True)
    m = bpy.data.materials.new('depth'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); cd = t.nodes.new('ShaderNodeCameraData'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 100; e = t.nodes.new('ShaderNodeEmission'); u = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); t.links.new(mr.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], u.inputs[0]); s.view_layers[0].material_override = m; s.view_settings.view_transform = 'Raw'; r.image_settings.color_depth = '16'; r.filter_size = 0; s.eevee.taa_render_samples = 1; r.filepath = os.path.join(OUT, name + '.z.png'); bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    for n in ARGS:
        if n in CH: sheet(f'bb_{n}', [('', player(CH[n]))], FR, 132, 132, .0265, 10, foot=20, suns='gym', amb='9a98b8', ambs=.8, K=3)
        elif n == 'hoop': sheet('hoop', [('', hoop)], [('back', dict(p='back')), ('net0', dict(p='net')), ('net1', dict(p='net', sw=1)), ('net2', dict(p='net', sw=-.4))], 150, 170, .0265, 4, foot=24, pitch=24, suns='gym', amb='9a98b8', ambs=.8, K=3)
        elif n == 'ball': sheet('ball', [('', bball)], [(f'{k}', dict(r=k * 45)) for k in range(8)], 20, 24, .0265, 8, foot=6, pitch=8, suns='gym', amb='9a98b8', ambs=.8, K=4)
        else: court(int(n[5]) - 1, n[6] == 'b')
