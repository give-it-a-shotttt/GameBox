"""혼불 사냥꾼의 싸움터 열 곳"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from scene import *
import kit
P = lambda c: mat(c, 'plain')
def floor(c): put(BOX(0), T(0, 14, -.7) @ S(120, 90, 1), P(c))
def s1():
    st = mat('6f8296', 'stone', '465a72', top='4f7a3c', topw=.94, scale=1.6); st2 = mat('66757c', 'stone', '42525c', top='5d7a34', topw=.55, scale=1.4); bark = mat('4a3a34', 'wood', '2a2226', top='4c6a30', topw=.8, scale=1.2); red = mat('c83c32', 'wood', '922626', scale=1.5); dk = mat('3a3a44', 'stone'); lf, lf2 = P('2f5c3a'), P('3d7048'); go = mat('ffb648', 'glow', glow=1.1)
    floor('1c2a2a'); slabs(-15, 15, -13, 6.5, st, 1.25, .75)
    for i in range(7): z = i * .22; [put(BOX(.14), T(-3 + k * 1.02, 8.2 + i * .55, z) @ S(.98, .56, .26), mat('7c8c94', 'stone', '55656e', top='5d7a34', topw=.8, scale=2)) for k in range(7)]
    wallstone(-15, -3.6, 7.4, 1.5, st2, .75, 1); wallstone(3.6, 15, 7.4, 1.5, st2, .75, 2); redgate(0, 9.5, 5.4, 6.2, red, dk)
    for i, (x, y, r, h) in enumerate([(-9.5, 6.5, 1.05, 16), (9.8, 6.2, 1.15, 16), (-6.6, 12, .8, 17), (6.4, 13, .85, 17), (-12.5, 10, .9, 16), (13, 11, .9, 16), (-4.6, 19, .6, 18), (4.4, 20, .6, 18), (-8.5, 20, .7, 18), (9, 21, .7, 18)]): tree(x, y, r, h, bark, lf if i % 2 else lf2, i, low=6.2, n=700)
    for s in (-1, 1): stonelamp(s * 5.4, 5.6, st2, go, 1.05); lamp(s * 5.4, 4.9, 1.6, 'ff9a3d', 60)
    grass(-15, 15, 5.6, 7.2, 2400, P('4a7a3e'), .5); grass(-15, 15, -12, 5, 900, P('3f6a3a'), .22); [leaves((R.uniform(-14, 14), R.uniform(6.2, 7), .3), R.uniform(.4, .8), 160, lf2, .13) for i in range(16)]
    for x, z in ((-12, 8.2), (12, 8.4), (-8, 9.6), (8.4, 9.7)): leaves((x, 1, z), 2.0, 700, lf, .2, (1.6, .6, .5), 1.5)
    sun(-58, 12, 3.0, '9fe8ff'); sun(50, -30, 1.6, '9ab4ff'); ambient('3a5a80', .75); lamp(0, 16, 6, '8ff0ff', 700, 2)
def s2():
    rk = mat('4c4654', 'stone', '2e2a38', scale=1.2); rk2 = mat('5e4c4c', 'stone', '382c34', scale=1.5); lava = mat('ff7a1e', 'glow', glow=1.1); lv2 = mat('ffc850', 'glow', glow=1.1); wd = mat('6a4632', 'wood', '3c2820', scale=2); ir = mat('8a90a4', 'metal', '6a4030', scale=2)
    floor('1a1218'); slabs(-15, 15, -13, 5, rk2, 1.6, 1.1, .1, .09)
    put(BOX(0), T(0, 6.4, -.12) @ S(40, 2.2, .1), lava); [put(ROCK(i % 7, .2, 2), T(R.uniform(-14, 14), R.uniform(5.5, 7.3), -.02) @ S(R.uniform(.2, .6), R.uniform(.15, .3), .1), rk) for i in range(34)]; [put(BOX(.3), T(R.uniform(-14, 14), R.uniform(5.7, 7.1), -.05) @ S(R.uniform(.5, 1.4), .12, .05), lv2) for i in range(20)]
    for i in range(46): x = R.uniform(-17, 17); y = R.uniform(8.5, 16); h = R.uniform(1.2, 3) * (1 + abs(x) / 8); put(ROCK(i % 7, .3), T(x, y, h * .4) @ RZ(R.uniform(0, 360)) @ S(R.uniform(1.2, 2.2), 1.3, h), rk)
    for i in range(40): x = R.uniform(-17, 17); put(CYL(.02, 7), T(x, R.uniform(3, 16), R.uniform(8.5, 11.5) - abs(x) * .16) @ RX(180) @ S(R.uniform(.3, 1), R.uniform(.3, .9), R.uniform(2, 6)), rk)
    for x in (-6.5, 6.2): put(BOX(.05), T(x, 8.4, 1.6) @ S(3.4, 2, 3.2), mat('6a4a44', 'stone', '44302e', scale=2.5)); put(CYL(.8, 12), T(x, 8.6, 4.6) @ S(.9, .9, 3.6), rk2); put(BOX(.2), T(x, 7.42, 1.1) @ S(1.7, .3, 1.6), lava); put(BOX(.2), T(x, 7.3, .8) @ S(1.1, .2, .9), lv2); lamp(x, 6.4, 1.4, 'ff8a30', 420, .6)
    box(T(-1.6, 7.9, .5), (.9, .8, 1), wd, .1); put(BOX(.15, 1.3, 1.2), T(-1.6, 7.7, 1.2) @ S(1.3, .5, .42), ir); cone(T(-.9, 7.7, 1.25) @ RY(90), .16, .6, ir); [tube([(x, y, 12), (x + .2, y, z)], .05, ir, 6) or [put(BOX(.3), T(x + .2, y, z - k * .3) @ RZ(k * 90) @ S(.22, .07, .34), ir) for k in range(5)] for x, y, z in ((-3.4, 7, 6.6), (2.6, 7.6, 7.4), (9.8, 5, 6.8), (-10.6, 5, 6.4))]
    [put(ROCK(i % 7, .3, 2), T(R.uniform(3, 14) * R.choice((-1, 1)), R.uniform(4, 5.2), .15) @ S(R.uniform(.2, .6)), rk) for i in range(26)]
    sun(-60, 10, 1.4, 'ff9060'); sun(48, 28, 1.7, 'a8b0ff'); ambient('54405c', .7); [lamp(x, 6.4, .7, 'ff7020', 260, 1) for x in (-10, -3, 1.5, 10)]; lamp(0, 13, 4, 'ff6a28', 900, 3)
def s3():
    gr = mat('4c4a6a', 'stone', '34324e', scale=1.2, top='4a5a60', topw=.9); bark = mat('3c3448', 'wood', '221e30', scale=1.4); st = mat('7c7c98', 'stone', '55546e', top='5a6c5a', topw=.8, scale=2.2); gs = P('4a5a66'); gh = mat('8affd8', 'glow', glow=1)
    floor('2a2a40'); slabs(-15, 15, -13, 5, gr, 1.7, 1.2, .14, .05, .8); grass(-15, 15, -12, 6, 3800, gs, .34)
    for x, y, r in ((-7.4, 9, 2.6), (-2, 11.6, 2.2), (3.2, 9.6, 2.5), (8.8, 10.6, 3), (-12.6, 12, 3), (13.4, 8.4, 2.2), (.8, 15, 2)): put(SPH(28), T(x, y, -.2) @ S(r, r, r * .82), mat('42505c', 'fur', '2c3646', scale=6)); grass(x - r, x + r, y - r, y - r * .6, 160, gs, .4); put(BOX(.12, .9, 1), T(x + r * .2, y - r - .5, .7) @ RY(R.uniform(-9, 9)) @ S(.8, .24, 1.5), st); put(BOX(.1), T(x + r * .2, y - r - .5, .06) @ S(1.3, .6, .2), st); put(BOX(.1), T(x + r * .2 - .1, y - r - 1.1, .16) @ S(.9, .5, .3), st)
    for i, (x, y, r, h) in enumerate([(-10.6, 6.4, .7, 11), (11.4, 6.8, .75, 12), (-4.8, 13, .5, 11), (6, 14, .5, 12)]):
        tree(x, y, r, h, bark, None, i + 3, lean=(-1) ** i * 1.6, low=3); [tube(curve([(x, y, 4 + k), (x + R.uniform(-3, 3), y - .3, 5.6 + k), (x + R.uniform(-4.5, 4.5), y - .5, 6 + k + R.random())], 7), [.2, .1, .01], bark, 6) for k in range(5)]
    [ball(T(R.uniform(-13, 13), R.uniform(5, 12), R.uniform(.8, 3.6)), R.uniform(.05, .11), gh) for i in range(22)]; [lamp(x, 7, 1.4, '60ffd0', 60, .5) for x in (-9, -1, 6)]
    for x in (-13, 12.6): stonelamp(x, 5, st, None, 1.1)
    sun(-52, -20, 3.2, 'b0a0ff'); sun(50, 30, 1.6, '9a9ae8'); ambient('4a4478', .8)
def s4():
    st = mat('a89088', 'stone', '80686a', scale=1.7); bark = mat('5c3a30', 'wood', '3a2426', scale=1.4); A = [P(c) for c in ('d8482a', 'e8742c', 'f0a030', 'c23434')]; wd = mat('8a4a34', 'wood', '5c2e28'); tl = mat('4a4a58', 'stone', '34343f', scale=3); pl = mat('c04a38', 'wood', '8c3430')
    floor('6a4434'); slabs(-15, 15, -13, 5.6, st, 1.5, .9, .08, .06); [put(BOX(0), T(R.uniform(-15, 15), R.uniform(-12, 7), .06) @ RZ(R.uniform(0, 90)) @ S(.13, .1, .02), R.choice(A)) for i in range(520)]
    for i, (x, y, r, h) in enumerate([(-9, 6.4, .75, 10), (9.6, 6.8, .8, 10.5), (-13, 9, .7, 11), (13.6, 9.6, .7, 11), (-4.4, 13, .55, 10), (4.8, 14.6, .5, 10), (-8.6, 16, .5, 11), (9.4, 17, .5, 11)]): tree(x, y, r, h, bark, A[i % 4], i + 2, lean=(-1) ** i * .8, low=3.6, n=900, sz=.18)
    [hill(x, y, w, h, P(c), s, 6) for x, y, w, h, c, s in ((-8, 34, 34, 9, 'a8503c', 1), (12, 38, 38, 11, '9a4a48', 2), (0, 50, 60, 15, '8a4a5c', 3))]
    X, Y = 1.2, 11; put(BOX(.05), T(X, Y, .3) @ S(6.4, 4, .8), st); [put(CYL(), T(X + a * 2.4, Y + b * 1.3, 1.9) @ S(.15, .15, 2.6), pl) for a in (-1, -.35, .35, 1) for b in (-1, 1)]; box(T(X, Y - 1.3, 1.1), (4.9, .1, .1), pl); [box(T(X - 2.2 + i * .4, Y - 1.3, .9), (.06, .06, .4), pl) for i in range(12)]; roof(X, Y, 3.4, 7.6, 5.4, tl, pl, 1.7, .7); [box(T(X - 2.4 + i * .8, Y - 1.6, 3.1), (.3, .5, .2), mat('3a8a80', 'plain')) for i in range(7)]
    grass(-15, 15, 5.4, 8, 1800, P('b07a3a'), .42); sun(-52, 24, 3.4, 'ffb070'); sun(46, -34, 2.0, 'ffd8b0'); ambient('8a5a68', .75)
def s5():
    st = mat('9c94b0', 'stone', '746c8c', scale=1.4); st2 = mat('b4aac0', 'stone', '867c98', scale=2); tl = mat('44485e', 'stone', '2e3044', scale=3); rd = mat('b8423c', 'wood', '86303a'); gn = mat('2f8a78', 'plain'); go = mat('ffc860', 'glow', glow=1.05); wd = mat('74382e', 'wood', '4c2626')
    floor('4a4460'); slabs(-16, 16, -13, 6.4, st, 1.7, 1.0, .05, .025)
    for i, (y, z, w) in enumerate(((8, .35, 26), (9.6, 1.05, 23))): put(BOX(.02), T(0, y + 6, z) @ S(w, 12, .7), st2); [box(T(-w / 2 + .5 + k * 1.3, y, z + .75), (.16, .16, .8), st2, .1) for k in range(int(w / 1.3)) if abs(-w / 2 + .5 + k * 1.3) > 2.2]; [box(T(s * (w / 4 + 1.1), y, z + .95), (w / 2 - 2.4, .12, .12), st2, .1) for s in (-1, 1)]
    for i in range(7): put(BOX(.05), T(0, 6.6 + i * .5, .1 + i * .2) @ S(4, .5, .22), st2)
    for x in range(-4, 5): put(CYL(), T(x * 2.1, 11.6, 3.6) @ S(.24, .24, 4.6), rd); x < 4 and [box(T(x * 2.1 + 1.05, 12, 2.9), (1.7, .08, 2.8), wd, .02), [box(T(x * 2.1 + .45 + k * .3, 11.94, 2.9), (.05, .05, 2.6), gn, .0) for k in range(5)], [box(T(x * 2.1 + 1.05, 11.94, 2 + k * .4), (1.6, .05, .05), gn, 0) for k in range(5)], x % 3 == 0 and box(T(x * 2.1 + 1.05, 11.98, 3.1), (1.3, .05, 1.9), go, 0)]
    roof(0, 12, 6.0, 23, 7, tl, gn, 2.2, 1.0); put(BOX(.02), T(0, 13, 8.4) @ S(15, 3, 1.6), rd); roof(0, 13, 9.4, 18, 6, tl, gn, 2.4, 1.1); [box(T(-10 + i * .7, 9.3, 5.6), (.36, .5, .3), gn if i % 2 else rd, .05) for i in range(29)]
    for s in (-1, 1): stonelamp(s * 6.2, 6.4, st2, go, 1.25); lamp(s * 6.2, 5.7, 1.9, 'ffb050', 120); put(CYL(.9), T(s * 11, 5.6, .5) @ S(.9, .9, 1), st2); put(LATHE([(.5, 0), (.8, .3), (.85, .7), (.7, 1), (.75, 1.1)], 14), T(s * 11, 5.6, 1), mat('8a7040', 'metal', '4a5a4a')); cone(T(s * 11, 5.6, 1.9), .5, 1.2, go); lamp(s * 11, 4.8, 2.6, 'ff9a40', 260)
    sun(-50, 26, 2.6, 'e890ff'); sun(46, -30, 1.9, 'c8b0ff'); ambient('6a5490', .85)
def s6():
    st = mat('6a5a70', 'stone', '463c54', scale=1.6); wd = mat('7a5038', 'wood', '4a3028', scale=2); cl = ['c83c3c', '3a70b8', 'd89a34', '3a8a64', '8a4aa0']; go = mat('ffb84a', 'glow', glow=1.05); rg = mat('ff6a48', 'glow', glow=1.0); st2 = mat('5a5468', 'stone', '3c384c', scale=1.4)
    floor('2c2434'); slabs(-15, 15, -13, 5.4, st, 1.0, .7, .07, .05)
    for i, x in enumerate((-12.4, -7.6, -3, 2.4, 7.4, 12.6)):
        y = 7.4 + (i % 2) * 1.0; [put(CYL(), T(x + a * 1.8, y + b * .9, 1.6) @ S(.09, .09, 3.2), wd) for a in (-1, 1) for b in (-1, 1)]; box(T(x, y - .8, .6), (3.6, .7, 1.1), wd, .04); [tube(curve([(x - 2.1 + k * .47, y - 1.8, 2.75), (x - 2 + k * .45, y - .6, 3.3), (x - 1.9 + k * .43, y + 1, 3.6)], 5), .24, mat(cl[(i + (k % 2) * 2) % 5] if k % 2 else 'eee0c8', 'cloth'), 7, .3) for k in range(10)]
        [ball(T(x + R.uniform(-1.5, 1.5), y - .8 + R.uniform(-.2, .2), 1.25), R.uniform(.12, .24), P(R.choice(['e8604a', 'f0b040', '7ab04a', 'e8d8b8', 'b06ad0']))) for k in range(14)]; [put(LATHE([(.1, 0), (.2, .1), (.2, .3), (.1, .4)], 10), T(x - 1.2 + k * 1.2, y - 1.7, 2.1), rg if k % 2 else go) for k in range(3)]; lamp(x, y - 2.2, 2.2, 'ff9a40', 130, .4)
    for y, z in ((4.4, 7.4), (9.5, 7.8)): 
        c = curve([(-16, y, z + 1), (-8, y, z - .7), (0, y, z + .5), (8, y, z - .7), (16, y, z + 1)], 26); tube(c, .03, wd, 5); [put(LATHE([(.14, -.5), (.32, -.4), (.36, -.1), (.32, .2), (.14, .3)], 12), T(*p) @ T(0, 0, -.4), rg if i % 2 else go) for i, p in enumerate(c) if i % 2 == 0]
    for i, (x, y, w) in enumerate(((-9, 15, 8), (0, 17, 9), (9.5, 15.5, 8))): put(BOX(0), T(x, y, 1.6) @ S(w * .8, 3, 3.2), mat('b0a090', 'stone', '8a7a72', scale=3)); [box(T(x - w * .28 + k * w * .28, y - 1.55, 1.7), (1.1, .1, 1.5), go, 0) for k in range(3)]; roof(x, y, 3.4, w, 5, mat('6a5a40', 'wood', '4a3e30'), wd, 1.9, .2)
    [put(CYL(.8, 12), T(x, y, .45) @ S(.42, .42, .9), wd) or [put(CYL(), T(x, y, z) @ S(.44, .44, .07), P('3a3440')) for z in (.2, .7)] for x, y in ((-10, 5.6), (-9.2, 5.9), (5.2, 5.8), (10.6, 5.5))]; sun(-56, -14, 2.0, '7a8aff'); sun(46, 30, 1.4, 'ffc8a0'); ambient('4a3c6a', .85)
def s7():
    sn = mat('dce8ff', 'plain'); sn2 = mat('a8bcf0', 'plain'); bm = mat('6a9a70', 'wood', '4a7a64', top='e8f0ff', topw=.9); lf = P('6a9a88'); lfs = P('e0ecff'); rk = mat('6a7690', 'stone', '4a5470', top='eaf2ff', topw=.3, scale=1.6); st = mat('8a96b4', 'stone', '66708e', top='e6eeff', topw=.72, scale=1.8); go = mat('ffc060', 'glow', glow=1.05)
    floor('c0d0f4'); slabs(-15, 15, -13, 5, st, 1.5, .95, .1, .06, .85); [put(SPH(16), T(R.uniform(-15, 15), R.uniform(-12, 6), -.12) @ S(R.uniform(.5, 1.6), R.uniform(.4, .9), .2), sn) for i in range(70)]
    for i in range(34): bamboo(R.uniform(-15, 15), 7 + (i / 34) * 13, R.uniform(10, 14), bm, lf if i % 3 else lfs, i)
    [put(ROCK(i, .24), T(x, y, .4) @ S(s * 1.4, s, s), rk) for i, (x, y, s) in enumerate(((-9.4, 6, 1.3), (-7.4, 6.4, .8), (8.6, 6, 1.4), (10.8, 6.2, 1), (13, 6, 1.2), (-12.6, 6.4, 1.2), (2.6, 8, .7)))]; [put(SPH(16), T(x, 6.8 + (i % 3) * 1.4, -.1) @ S(2.2, 1.2, .6 + (i % 3) * .3), sn if i % 2 else sn2) for i, x in enumerate(range(-15, 16, 2))]
    stonelamp(-4.6, 5.8, st, go, 1.2); stonelamp(4.8, 6.0, st, go, 1.2); [lamp(x, 5, 1.8, 'ffa850', 90) for x in (-4.6, 4.8)]; [hill(x, y, w, h, P(c), s, 6) for x, y, w, h, c, s in ((-10, 36, 34, 10, '8a9cd0', 1), (10, 42, 40, 13, '7a8cc4', 2))]
    sun(-54, 20, 3.0, 'b8d0ff'); sun(48, -30, 1.7, 'd8e4ff'); ambient('6a80c0', .8)
def s8():
    st = mat('d8b890', 'stone', 'a88068', scale=1.5); st2 = mat('c8a07c', 'stone', '946c5c', scale=2); go = mat('f0b848', 'metal', 'b07a30'); fi = mat('ffb040', 'glow', glow=1.1); cl = [P('ffe8d0'), P('ffd0b0'), P('ffc09c')]; rd = mat('c8483a', 'cloth')
    put(CYL(1, 40), T(0, -2, -.55) @ S(17, 10.5, .8), st2); slabs(-15, 15, -12, 6.4, st, 1.6, 1, .05, .03); [put(LATHE([(r, 0), (r + .12, 0), (r + .12, .05), (r, .05)], 60, False), T(0, -1.5, .02) @ S(1, .62, 1), go) for r in (5, 7.4)]
    for x, y, h in ((-11.4, 6, 8.4), (-6.6, 7.4, 9.6), (6.6, 7.4, 9.6), (11.4, 6, 8.4)): put(CYL(.88, 16), T(x, y, h / 2) @ S(.62, .62, h), st); [put(CYL(), T(x, y, z) @ S(.74, .74, .3), go) for z in (.3, h * .5, h - .2)]; put(LATHE([(.4, 0), (.8, .3), (.85, .6), (.7, .7)], 14), T(x, y, h), go); cone(T(x, y, h + .5), .55, 1.5, fi, 0); lamp(x, y - 1, h + .5, 'ff9a40', 200); box(T(x, y - .75, h * .62), (.7, .06, 2.6), rd, .02); ball(T(x, y - .8, h * .7), (.22, .04, .22), go)
    for i in range(6): put(BOX(.05), T(0, 7.6 + i * .5, i * .28) @ S(5.4 - i * .4, .6, .32), st2)
    put(BOX(.05), T(0, 11.4, 1.9) @ S(3.4, 1.6, .8), st); [tube(curve([(s * 1.2, 11.4, 2.2), (s * 2.4, 11.4, 3.6), (s * 2.1, 11.4, 5.4), (s * .9, 11.4, 6.4)], 12), [.3, .26, .18, .04], go, 9) for s in (-1, 1)]
    for i in range(70): y = R.uniform(14, 50); put(SPH(14), T(R.uniform(-28, 28), y, R.uniform(-4, .4) + (y - 14) * .02) @ S(R.uniform(1.6, 4.4), 1.6, R.uniform(.7, 1.7)), R.choice(cl))
    [hill(x, y, w, h, P(c), s, 5) for x, y, w, h, c, s in ((-14, 44, 16, 9, 'c87a6a', 1), (15, 48, 18, 11, 'b87074', 2))]
    sun(-50, 4, 3.6, 'ffc880'); sun(46, -30, 1.8, 'ffe4c8'); ambient('b0808c', .8)
def s9():
    rk = mat('4e6a6e', 'stone', '34484e', top='4a8a4c', topw=.5, scale=1.1); rk2 = mat('5e7c80', 'stone', '42585e', top='58984e', topw=.86, scale=1.7); w = mat('2a7a8c', 'gloss', '1c5a70'); fo = P('d8fff4'); wf = mat('a8f0f0', 'plain', '5cc0d0'); lf = P('2f7a50'); bark = mat('46403c', 'wood', '2a2628', top='4a7a3a', topw=.8); lt = mat('f8a0c8', 'plain'); pd = P('3f9a5a')
    put(BOX(0), T(0, 14, -.5) @ S(120, 90, .6), w); slabs(-13, 13, -9.5, 2.4, rk2, 2.1, 1.5, .2, .06, .92); [put(ROCK(i % 7, .2), T(R.uniform(-14, 14), R.uniform(2.6, 5), -.15) @ S(R.uniform(.4, 1.1), .5, .34), rk2) for i in range(20)]
    for i in range(64): x = R.uniform(-17, 17); y = 9 + R.uniform(0, 6); h = R.uniform(2, 4) + abs(x) * .34 + (y - 9) * .7; abs(x) > 1.6 and put(ROCK(i % 7, .3), T(x, y, h * .45) @ RZ(R.uniform(0, 360)) @ S(R.uniform(1.4, 2.4), 1.6, h), rk)
    [put(ROCK(i, .3), T(x, 15, z) @ S(3, 2, 3), rk) for i, (x, z) in enumerate(((-4, 7), (4, 7), (-7, 9), (7.4, 9), (0, 5)))]
    for i in range(26): x = -1.5 + i * .12; tube(curve([(x * 1.1, 13, 10.6), (x, 11.8, 10), (x * 1.05, 11.4, 5), (x * 1.2, 11.2, .0)], 9), [.12, .14, .12, .16], wf if i % 3 else fo, 6, .6)
    [put(SPH(12), T(R.gauss(0, 1.6), 10.6 + R.uniform(-1, .3), R.uniform(-.1, .5)) @ S(R.uniform(.25, .6)), fo) for i in range(40)]; [put(LATHE([(r, 0), (r + .06, 0), (r + .06, .02), (r, .02)], 40, False), T(0, 9.6, -.18) @ S(1, .4, 1), fo) for r in (2.4, 3.4, 4.6, 6)]
    [put(CYL(), T(x, y, -.17) @ S(r, r, .03), pd) for x, y, r in [(R.uniform(3, 14) * R.choice((-1, 1)), R.uniform(3.6, 7.4), R.uniform(.25, .5)) for i in range(34)]]; [tufts(T(x, y, 0), (.14, .14, .1), 26, .34, lt, .06, (0, 0, 1), .5, i) for i, (x, y) in enumerate(((-6, 4.6), (7, 5), (-10, 5.4), (10.6, 4.4), (4.4, 6)))]
    for i, (x, y, r, h) in enumerate(((-11, 7, .7, 13), (11.4, 7.2, .75, 13))): tree(x, y, r, h, bark, lf, i, low=5.4, n=800)
    [leaves((R.uniform(4, 14) * R.choice((-1, 1)), 8.6, R.uniform(2, 6)), .9, 200, lf, .16) for i in range(22)]; sun(-56, 8, 3.0, '90fff0'); sun(48, 30, 1.7, 'a0d0ff'); ambient('3a7080', .85); lamp(0, 9, 4, 'a0fff8', 500, 2)
def s10():
    st = mat('4c4464', 'stone', '302a44', scale=1.4); pl = mat('38304c', 'stone', '221c34', scale=2.4); go = mat('e0a83c', 'metal', '8a5a28'); fi = mat('b060ff', 'glow', glow=1.1); gf = mat('60ffc0', 'glow', glow=1.05); rd = mat('8a2444', 'cloth', '5c1830'); bn = mat('d8d0c0', 'wood', 'a89c94', scale=4)
    floor('1a1428'); slabs(-15, 15, -13, 7, st, 1.8, 1.2, .06, .03); [put(BOX(.02), T(0, -12 + i * 1.02, .05) @ S(3.4, 1, .06), rd) for i in range(20)]; [put(BOX(.02), T(s * 1.76, -2, .06) @ S(.1, 20, .07), go) for s in (-1, 1)]
    for x, y in ((-11.5, 6), (11.5, 6), (-8, 10), (8, 10), (-6.2, 14), (6.2, 14)):
        put(CYL(.92, 14), T(x, y, 7) @ S(.85, .85, 14), pl); [put(CYL(), T(x, y, z) @ S(1.0, 1.0, .26), go) for z in (.4, 5.4)]; P0 = curve([(x + math.cos(a / 3.2) * 1.02, y + math.sin(a / 3.2) * 1.02, a * .42 + 1) for a in range(26)], 60); tube(P0, [.05, .2, .22, .2, .14], go, 7); put(LATHE([(.2, 0), (.55, .35), (.6, .55)], 10), T(x * .8, y - 1.6, 1.4), go); put(CYL(.6), T(x * .8, y - 1.6, .7) @ S(.16, .16, 1.4), go); [cone(T(x * .8 + k * .16, y - 1.6, 1.8), .24, 1.1 - abs(k) * .3, fi if y != 10 else gf) for k in (-1, 0, 1)]; lamp(x * .8, y - 2.4, 2.4, 'a050ff' if y != 10 else '40ffb0', 260)
    for i in range(6): put(BOX(.03), T(0, 9 + i * .6, i * .26) @ S(8 - i * .5, .7, .3), pl)
    put(BOX(.05), T(0, 13.4, 3.2) @ S(3, 1.6, 2.4), pl); put(BOX(.04), T(0, 14.2, 5.8) @ S(4.2, .5, 6), pl); [tube(curve([(s * 2, 13.8, 2), (s * 3, 13.8, 5), (s * 2.4, 13.8, 8), (s * 3.2, 13.8, 10)], 14), [.34, .28, .2, .02], bn, 9) for s in (-1, 1)]; [cone(T(k * .55, 14, 8.6), .16, 1.4 - abs(k) * .16, go) for k in range(-3, 4)]; ball(T(0, 13.7, 7), (.7, .3, .8), bn); [ball(T(s * .28, 13.4, 7.05), (.17, .1, .2), fi) for s in (-1, 1)]
    [put(ROCK(i % 7, .1, 2), T(R.uniform(6, 14) * R.choice((-1, 1)), R.uniform(6.6, 8), .2) @ S(R.uniform(.2, .34)), bn) for i in range(30)]; [box(T(s * (3.8 + k * 0), 11, 9), (1.4, .06, 5), rd, .02) for s in (-1, 1) for k in (0,)]
    sun(-54, 0, 2.6, 'c080ff'); sun(48, 30, 1.6, '9a90ff'); ambient('4a3478', .85)
if __name__ == '__main__':
    for n in ARGS: kit.reset(); R.seed(7); globals()['s' + n](); snap('ground' + n)
