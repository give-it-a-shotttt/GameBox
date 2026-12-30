"""펭귄 폭탄단의 다섯 세계. 앞에 블록이 놓이므로 멀고 옅게"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from scene import *
import kit, scene
P = lambda c: mat(c, 'plain')
def floor(c): put(BOX(0), T(0, 30, -.7) @ S(200, 130, 1), P(c))
def g1():
    ic = mat('a8dcf4', 'stone', '78b4e0', top='ffffff', topw=.5, scale=.5); sw = mat('f4faff', 'cloth', 'c8dcf4', scale=.5); put(BOX(0), T(0, 40, -.8) @ S(200, 150, 1), mat('4a9ad0', 'gloss', '3a80bc'))
    [put(ROCK(i, .4, 3, True), T(x, y, h * .2) @ RZ(i * 50) @ S(w, w * .8, h), ic) for i, (x, y, w, h) in enumerate(((-10, 16, 4, 8), (9, 20, 5, 11), (-3, 30, 6, 14), (17, 32, 6, 10), (-20, 30, 7, 12), (4, 44, 9, 18)))]; [put(BOX(.3), T(R.uniform(-16, 16), R.uniform(-4, 14), -.25) @ RZ(R.uniform(0, 90)) @ S(R.uniform(1, 3), R.uniform(1, 2), .3), sw) for _ in range(18)]
    for x in (-6, 5.5): put(LATHE([(2, 0), (1.9, .8), (1.3, 1.6), (.5, 2), (.01, 2.05)], 18), T(x, 8, -.2), sw); put(CYL(1, 16), T(x - .6, 6.3, .35) @ RX(90) @ RZ(0) @ S(.62, .62, 1.4), sw); put(CYL(1, 16), T(x - .6, 5.58, .35) @ RX(90) @ S(.4, .4, .06), P('3a6aa0')); [box(T(x + math.sin(a) * 1.7 * k, 8 - math.cos(a) * 1.7 * k, h) @ RZ(math.degrees(a)), (.5, .06, .05), P('a8c8e8')) for h, k in ((.5, 1.1), (1.0, 1.0), (1.45, .82)) for a in (-.9, -.2, .5, 1.1)]
    sun(48, 30, 3, 'fff8ec'); sun(-55, -20, 1.6, 'a0e0ff'); ambient('90b8e0', .9)
def g2():
    cs = [mat(c, 'cloth') for c in ('f07a8a', 'ffb060', 'b07ae0', '5ac8a8', 'f0e07a')]; rk = mat('5a6a9a', 'stone', '3e4c7a', scale=.8); put(BOX(0), T(0, 30, -.8) @ S(200, 130, 1), mat('d8c8a0', 'cloth', 'b8a884', scale=1)); [put(ROCK(i % 7, .4, 3), T(R.uniform(-22, 22), R.uniform(8, 36), 1) @ S(R.uniform(2, 5), 2, R.uniform(3, 10)), rk) for i in range(20)]
    for i in range(46):
        x, y = R.uniform(-13, 13), R.uniform(0, 16); k = i % 3; c = cs[i % 5]
        if k == 0: [tube(curve([(x, y, -.3), (x + math.cos(a) * .4, y, .8), (x + math.cos(a) * R.uniform(.7, 1.2), y, R.uniform(1.4, 2.6))], 6), [.16, .14, .1], c, 8) for a in (0, 1, 2, 3)]
        elif k == 1: put(SPH(16), T(x, y, .1) @ S(R.uniform(.6, 1.2), .7, .8), c)
        else: s_ = R.random(); tube(curve([(x, y, -.3), (x + .3, y, 1.4), (x - .3, y, 3), (x + .2, y, R.uniform(4, 7))], 12), [.12, .2, .16, .03], cs[3], 6, .4)
    [put(CYL(.4, 12), T(x, 12, 9) @ RY(12) @ S(.9, .9, 22), GL_('d8ffff', .16)) for x in ()]; sun(30, 20, 2.6, 'c8f4ff'); sun(-50, 0, 2, '60d8ff'); ambient('4a90c0', .95)
GL_ = lambda c, g=1: mat(c, 'glow', glow=g)
def g3():
    A = [P(c) for c in ('e8582a', 'f08a34', 'f8b84a', 'd0403a')]; bark = mat('6a4434', 'wood', '442c26'); gr = mat('c89a4a', 'cloth', 'a87a38', scale=1); put(BOX(0), T(0, 30, -.8) @ S(200, 130, 1), gr); [hill(x, y, w, h, P(c), i, 6) for i, (x, y, w, h, c) in enumerate(((-10, 30, 34, 8, 'c8683a'), (14, 36, 38, 10, 'b8583c'), (0, 50, 60, 15, '9a5a5a')))]
    for i in range(9): x = (-1) ** i * (4 + i * 1.5); y = 6 + i * 2.2; tree(x, y, .45, 9, bark, A[i % 4], i, lean=(-1) ** i * .5, low=3.6, n=700, sz=.22)
    [put(BOX(0), T(R.uniform(-14, 14), R.uniform(-8, 12), -.15) @ RZ(R.uniform(0, 90)) @ S(.16, .12, .02), R.choice(A)) for _ in range(300)]; grass(-15, 15, 0, 12, 1500, P('b88a3a'), .5); st = mat('9a9088', 'stone', '706660'); [stonelamp(x, 4, st, GL_('ffc860', 1.05), 1.3) for x in (-5, 5.4)]; sun(46, -34, 2.8, 'ffe0b8'); sun(-52, 24, 2.6, 'ffb070'); ambient('a87a70', .85)
def g4():
    rk = mat('5a464e', 'stone', '3a2e38', scale=.7); hot = GL_('ff7a24', 1.1); h2 = GL_('ffd050', 1.1); floor('241820'); put(BOX(0), T(0, 9, -.15) @ S(60, 5, .1), hot); [put(ROCK(i % 7, .4, 2), T(R.uniform(-14, 14), R.uniform(7, 11), -.1) @ S(R.uniform(.4, 1.2), .5, .2), rk) for i in range(26)]
    put(LATHE([(16, 0), (11, 5), (6, 12), (3.4, 16), (2.6, 16.4), (.01, 15.4)], 14, False), T(2, 46, 0), rk); put(CYL(), T(2, 46, 16.2) @ S(2.8, 2.8, .4), h2); [tube(curve([(2 + math.cos(a) * 2.6, 46 - abs(math.sin(a)) * 2.6, 16.4), (2 + math.cos(a) * 5, 46 - 5, 12.4), (2 + math.cos(a + .2) * 9, 46 - 8.6, 6.4), (2 + math.cos(a) * 12, 34, 1)], 10), [.6, .5, .7, 1], hot, 8) for a in (.4, 1.4, 2.5)]
    [put(ROCK(i % 7, .4), T((-1) ** i * R.uniform(5, 18), R.uniform(6, 26), 1) @ S(R.uniform(1.4, 3), 1.6, R.uniform(3, 9)), rk) for i in range(24)]; [lamp(x, 8, 1.4, 'ff7a30', 500, 1) for x in (-8, 0, 8)]; lamp(2, 40, 20, 'ff8a40', 6000, 3); sun(-55, 10, 2, 'ff8a58'); sun(48, 30, 1.6, 'b8a8ff'); ambient('604860', .85)
def g5():
    ic = mat('8a9af0', 'stone', '6a70d0', top='f0f4ff', topw=.6, scale=.8); sw = mat('d8e0ff', 'cloth', 'a8b4f0', scale=.6); wn = GL_('ffe0a0', 1); put(BOX(0), T(0, 30, -.8) @ S(200, 130, 1), sw); w = mat('7a80d8', 'stone', '5a5cb0', scale=1.4)
    for x, y, r, h in ((-6, 26, 2, 12), (6, 26, 2, 12), (0, 30, 3, 17), (-11, 30, 1.6, 9), (11, 30, 1.6, 9)): put(CYL(.94, 14), T(x, y, h / 2) @ S(r, r, h), w); put(CYL(0, 14), T(x, y, h + r * 1.2) @ S(r * 1.25, r * 1.25, r * 2.6), mat('b0e8ff', 'gloss')); [put(BOX(.3), T(x + math.sin(a) * r * .9, y - r * .98, z) @ S(.5, .3, .9), wn) for a in (-.35, .35) for z in (h * .4, h * .7)]
    put(BOX(.02), T(0, 27, 3) @ S(22, 3, 6), w); [put(BOX(.02), T(-10 + i * 1.6, 25.6, 6.5) @ S(.8, .6, 1), w) for i in range(13)]; put(CYL(), T(0, 25.4, 2) @ RX(90) @ S(1.6, 1.6, .3), wn); [put(CYL(0, 6), T(R.uniform(-15, 15), R.uniform(5, 18), .4) @ RY(R.uniform(-20, 20)) @ S(R.uniform(.4, .8), R.uniform(.4, .8), R.uniform(2, 5)), mat('a0d8ff', 'gloss')) for _ in range(26)]
    [pine((-1) ** i * R.uniform(6, 15), R.uniform(8, 20), R.uniform(4, 7), P('4a4a80'), P(('5a8ac0', 'c8dcff')[i % 2]), i, 1.5, 200, .2) for i in range(14)]; [lamp(x, 22, 3, 'ffd090', 900, 1) for x in (-5, 5)]; sun(-50, 14, 2.4, '80ffd8'); sun(48, 28, 1.8, 'c8b8ff'); ambient('5a58a8', .9)
for n in ARGS: kit.reset(); scene.R.seed(int(n) * 5); globals()['g' + n](); snap('pb_g' + n, 640, 700, 26, 3.8, 5.4, 46)
