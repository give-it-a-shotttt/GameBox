"""혼불 사냥꾼의 거인 열. 부위 A, B, C는 따로 찍어 부서지면 떨어져 나가게 한다."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
sn = lambda x: math.sin(x * 2 * math.pi)
def nums(q): return q.get('ph', 0), q.get('a', 0), q.get('c', 0), q.get('h', 0)
def rocks(m, lst, mt, seed=1):
    R = random.Random(seed)
    for i, (p, s) in enumerate(lst): put(ROCK((i + seed) % 7), m @ T(*p) @ RX(R.uniform(-40, 40)) @ RY(R.uniform(-40, 40)) @ RZ(R.uniform(0, 360)) @ (S(*s) if isinstance(s, tuple) else S(s, s * .95, s * .9)), mt)
def loopy(cx, cz, rx, ry, n=20, dz=.05, w=3): return [V((cx + rx * math.cos(a / n * 6.2832), ry * math.sin(a / n * 6.2832), cz + dz * math.cos(a / n * 6.2832 * w))) for a in range(n + 1)]
# 1 돌장승
def jangseung(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-36); st = mat('a2a69a', 'stone', '727a72', top='6d9440', topw=.66, scale=3.4); st2 = mat('b4b0a0', 'stone', '88867a', top='6d9440', topw=.8, scale=3); dk = mat('1c1c28', 'plain'); gl = mat('6ff0ff', 'glow', glow=1.12); red = mat('c23a30', 'wood', '8a2424', scale=2.4)
    br = sn(ph) * .025; ln = 6 + a * 13 - h * 13 + c * -4; dz = -.16 * (h > 1) + br - max(0, a) * .1; B = m @ T(0, 0, 1.0 + dz) @ F(-ln) @ T(0, 0, -1.0)
    for y in (-1, 1): rocks(m, [((.02, y * .4, .92 + dz * .7), .31), ((.12 + (y < 0) * a * .1, y * .46, .6 + dz * .4), .29), ((.06, y * .48, .3), .28), ((.2, y * .5, .13), (.38, .3, .18))], st, 3 + y)
    rocks(B, [((0, 0, 1.55), .64), ((.12, -.32, 1.92), .42), ((.1, .35, 1.92), .42), ((-.2, 0, 2.1), .5), ((.22, 0, 1.35), .42), ((0, -.42, 1.35), .36), ((0, .4, 1.35), .36), ((-.3, -.3, 1.7), .36), ((-.35, .2, 1.4), .34), ((.36, -.1, 1.75), .3)], st, 1)
    H = B @ T(.3, 0, 2.24) @ F(-ln * .1 + c * 12) @ RZ(-24)
    put(LATHE([(.01, -.1), (.4, -.08), (.46, .1), (.48, .5), (.46, .85), (.42, 1.0), (.01, 1.02)], 18), H @ S(.92, 1, 1), st2)
    for y in (-1, 1): ball(H @ T(.36, y * .2, .62), (.14, .15, .15), st2); ball(H @ T(.44, y * .205, .62), (.08, .085, .085), gl); ball(H @ T(.515, y * .2, .62), (.015, .03, .03), dk); tube(curve([(.33, y * .4, .72), (.44, y * .22, .84), (.46, y * .06, .74)], 6), [.05, .07, .05], st2, 8, 1, H)
    put(BOX(.25, .6, .55), H @ T(.46, 0, .46) @ S(.18, .2, .34), st2); box(H @ T(.38, 0, .17) , (.16, .56, .2 + .1 * (a > 0)), dk, .1)
    for i in range(6): box(H @ T(.46 - abs(i - 2.5) * .02, -.22 + i * .088, .225), (.06, .076, .09), mat('ece6d4', 'plain'), .15); box(H @ T(.46 - abs(i - 2.5) * .02, -.22 + i * .088, .105 - .06 * (a > 0)), (.06, .076, .08), mat('ddd4bc', 'plain'), .15)
    rope = mat('d8b878', 'wood', '967242', scale=5); tube(loopy(.04, 1.36, .68, .74), .095, rope, 8, 1, B)
    for an in (-70, -38, -4, 30): put(POLY([(-.08, 0), (.08, 0), (.08, -.15), (.14, -.15), (.01, -.32), (.07, -.32), (-.09, -.5), (-.02, -.3), (-.12, -.3), (-.02, -.15), (-.08, -.15)], .02), B @ RZ(an) @ T(.8, 0, 1.36) @ RZ(90) @ RY(sn(ph + an / 90) * 5), mat('f8f4ea', 'plain'))
    def arm(y, up, el, hold):
        U = B @ T(0, y * .78, 2.1) @ RX(-y * 12) @ F(up); rocks(U, [((0, 0, .04), .42), ((.04, y * .06, -.4), .33)], st, 5 + y); E = U @ T(0, y * .06, -.62) @ F(el); rocks(E, [((0, 0, -.1), .3), ((0, 0, -.42), .34)], st, 9 + y); W = E @ T(0, 0, -.78); rocks(W, [((.02, 0, 0), .3), ((.14, -.14, -.12), .15), ((.17, .02, -.15), .16), ((.14, .17, -.12), .15), ((.1, -.22, .06), .14)], st, 12)
        if hold: 
            P = W @ T(.12, 0, -.05) @ F(58 - a * 20); put(CYL(.92), P @ T(0, 0, .3) @ S(.13, .13, 2.5), red)
            for z in (-.9, 1.5): put(CYL(), P @ T(0, 0, z) @ S(.155, .155, .12), mat('2e2a34', 'metal'))
    with part('C'): arm(1, 14 + a * 46 + c * 80 + br * 80, 26 + c * 20, True)
    with part('B'): arm(-1, -10 - a * 66 * (1 if a < 0 else -1.35) * (1 if a < 0 else 1) + c * 100 - br * 60, 34 - 20 * max(0, a), False)
    with part('A'): put(LATHE([(.44, -.02), (.86, -.05), (.88, .02), (.5, .1), (.42, .16), (.38, .4), (.24, .5), (.01, .52)], 20), H @ T(-.02, 0, .93) @ F(-4), mat('6a6e70', 'stone', '4a4e54', top='7ca648', topw=.5, scale=3)); put(LATHE([(.43, .12), (.45, .15), (.44, .24), (.41, .27)], 20), H @ T(-.02, 0, .93) @ F(-4), red)
# 네발짐승 뼈대: 다리 넷과 몸통 자세
def quad(m, q, L):
    ph, a, c, h = nums(q); z = L['z'] + sn(ph) * .02 - max(0, a) * .12 - .2 * (h > 1); x = a * .28 - h * .12; return m @ T(x, 0, z) @ F(a * -8 * (1 if a > 0 else 1.6) + c * 16 - h * 6)
def leg(B, x, y, l, r1, r2, mt, bend, foot, ft, up=0, sw=0):
    A = B @ T(x, y, 0) @ RX(-(1 if y > 0 else -1) * 4) @ F(up + sw); limb(A, l * .5, r1, (r1 + r2) / 2, mt); K = A @ T(0, 0, -l * .5) @ F(bend); limb(K, l * .46, (r1 + r2) / 2, r2, mt); Z = K @ T(0, 0, -l * .47) @ F(-bend - up * .5); put(SPH(), Z @ T(foot * .25, 0, -.02) @ S(foot, foot * .8, foot * .55), ft); return Z
# 2 불가사리
def bulgasari(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-34); ir = mat('6e7688', 'metal', '8a4a2a', scale=2.2); ir2 = mat('4a5064', 'metal', '7a3c24', scale=2.6); hid = mat('3c3440', 'stone', '2a2230', scale=5); lava = mat('ff8a2a', 'glow', glow=1.12); gold = mat('d8a040', 'metal', '8a5a24'); bone = mat('e8dcc0', 'wood', 'b8a480', scale=3)
    B = quad(m, q, dict(z=1.42))
    for x, y, up in ((.75, .46, 8), (-.75, .46, -6), (-.75, -.46, 4), (.75, -.46, -4 - a * 30)): Z = leg(B, x, y, 1.42 - .1, .36, .27, hid, -12 if x < 0 else 6, .3, ir2, up); put(CYL(.85), B @ T(x, y * 1.04, -.35) @ RX(-(1 if y > 0 else -1) * 4) @ F(up) @ S(.37, .37, .34), ir)
    ball(B, (1.25, .72, .74), hid); ball(B @ T(.1, 0, -.06), (1.2, .74, .62), lava)
    with part('B'):
        for i in range(5):
            X = -1.0 + i * .46; s = 1 - abs(i - 2.2) * .1
            for k in range(-2, 3): put(BOX(.2, .86, .9), B @ T(X, 0, .02) @ RX(k * 34) @ RY(-10) @ T(0, 0, .74 * s) @ S(.5, .46, .12), ir if (i + k) % 2 else ir2)
            if i < 5: cone(B @ T(X, 0, .76 * s) @ RY(-16), (.13, .1), .42 + .12 * (i in (1, 2, 3)), gold)
            for y in (-1, 1): cone(B @ T(X, y * .4, .64 * s) @ RX(-y * 36) @ RY(-16), .08, .28, gold)
    with part('C'):
        t = [(-1.1, 0, .1), (-1.6, 0, .35 + sn(ph) * .08), (-2.0, .05, .95 + a * .2), (-1.8, .0, 1.5 + sn(ph + .2) * .1)]; tube(curve(t, 14), [.24, .17, .12, .08], ir2, 10, 1, B)
        for i, p in enumerate(curve(t, 7)[1:]): put(CYL(.9), B @ T(*p) @ F(-60 + i * 22) @ S(.24 - i * .02, .24 - i * .02, .1), ir)
        put(ROCK(2, .2, 2, True), B @ T(*t[-1]) @ S(.28), ir); [cone(B @ T(*t[-1]) @ RY(k * 60), .07, .46, gold) for k in range(6)]
    H = B @ T(1.2, 0, .34) @ F(c * 26 - max(0, a) * 6 + sn(ph) * 2); ball(H, (.52, .5, .5), hid); put(LATHE([(.56, -.1), (.55, .12), (.4, .36), (.01, .48)], 16), H @ T(.02, 0, .06) @ F(-14), ir)
    for y in (-1, 1):
        ball(H @ T(.43, y * .26, .1), (.09, .08, .075), mat('ffe060', 'glow', glow=1.12)); ball(H @ T(.51, y * .27, .1), (.02, .025, .06), mat('201010', 'plain')); put(BOX(.2), H @ T(.4, y * .26, .24) @ RX(-y * 18) @ F(-16) @ S(.26, .28, .09), ir2)
        put(SPH(), H @ T(-.1, y * .5, .1) @ RZ(y * 24) @ S(.22, .06, .3), hid); tube(curve([(.3, y * .28, -.24), (.62, y * .34, -.36), (.9, y * .32, -.1), (.98, y * .28, .16)], 10), [.1, .085, .05, .01], bone, 10, 1, H)
    cone(H @ T(.2, 0, .42) @ F(-20), .13, .5, gold)
    with part('A'):
        u = max(0, a); w = max(0, -a); t = [(.42, 0, -.05), (.82, 0, -.2 + c * .4), (.98 + u * .4 - w * .2, 0, -.7 + c * 1.3 + u * .4 + w * .7), (1.1 + u * .9 - w * .5, 0, -1.02 + c * 2.0 + u * .3 + w * 1.5 + sn(ph) * .04), (1.34 + u * 1.0 - w * .7, 0, -.96 + c * 2.1 + u * .1 + w * 1.7)]; P = curve(t, 22); tube(P, [.25, .22, .18, .15, .13], ir2, 12, 1, H)
        for i in range(1, 22, 2): d = (P[i + 1] - P[i - 1]).normalized(); put(CYL(.96, 14), H @ M.Translation(P[i]) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ S(.285 - i * .006, .285 - i * .006, .09), ir)
        ball(H @ M.Translation(P[-1]), .1, lava)
# 3 어둑시니
def eoduk(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-30); sh = mat('3a2a5c', 'fur', '221838', scale=5); dk = mat('1a1230', 'plain'); ew = mat('fff2c0', 'glow', glow=1.12); pu = mat('b060ff', 'glow', glow=1.12)
    g = 1 + c * .1 - .1 * (h > 1); B = m @ T(a * .25 - h * .1, 0, 0) @ F(-4 - a * 9 + h * 7) @ S(1, 1, g + sn(ph) * .015)
    put(LATHE([(1.3, -.05), (1.12, .16), (.86, .5), (.8, 1.0), (.9, 1.6), (.94, 2.1), (.8, 2.6), (.52, 2.95), (.2, 3.12), (.01, 3.15)], 24), B @ S(.86, 1, 1), sh); tufts(B @ T(0, 0, 1.6), (.84, 1.0, 1.5), 420, .5, sh, .07, (-.2, 0, -1), .6, 3)
    for i in range(12): an = i * 30; tube(curve([(math.cos(an / 57.3) * .8, math.sin(an / 57.3) * .9, .4), (math.cos(an / 57.3) * 1.2, math.sin(an / 57.3) * 1.3, .14), (math.cos(an / 57.3) * 1.6 + sn(ph + i * .3) * .08, math.sin(an / 57.3) * 1.5, .06)], 7), [.3, .2, .02], sh, 8, .6, B)
    M0 = B @ T(.66, 0, 1.26); o = .24 + .2 * (a > 0) + .16 * c; ball(M0, (.28, .6, o), dk); ball(M0 @ T(.12, 0, -.05), (.14, .4, o * .6), pu)
    for i in range(9): y = -.48 + i * .12; k = math.sqrt(max(0, 1 - (y / .6) ** 2)); cone(M0 @ T(.27 * k, y, o * k) @ RX(180), .052, .2, mat('f4ecd8', 'plain')); cone(M0 @ T(.27 * k, y, -o * k), .052, .18, mat('e0d6be', 'plain'))
    R = random.Random(5)
    for y, z, r in ((-.62, 2.3, .11), (.6, 2.36, .1), (-.42, 2.72, .08), (.36, 2.78, .09), (-.74, 1.75, .08), (.76, 1.8, .08), (0, 2.92, .07)): x = .84 * math.sqrt(max(.05, 1 - y * y)) * (1 if z < 2.4 else .72); ball(B @ T(x, y, z), (r * .6, r * 1.15, r), ew); ball(B @ T(x + r * .55, y, z), (.02, r * .24, r * .8), dk)
    with part('A'): E = B @ T(.78, 0, 2.14); ball(E, (.2, .38, .34), mat('fff8e0', 'plain')); ball(E @ T(.13, 0, 0), (.1, .19, .2), mat('ff3a5a', 'glow', glow=1.12)); ball(E @ T(.22, 0, 0), (.02, .05, .17), dk); put(SPH(), E @ T(-.02, 0, .13 - (h > 0) * .1) @ F(18) @ S(.23, .42, .26), sh)
    def arm(y, f, z):
        S0 = V((.1, y * .8, 2.2)); E = S0 + V((.3 + f * .4, y * .75, -.35 + z * .7)); W = E + V((.7 + f * .75, -y * .18, -.7 + z * 1.0)); tube(curve([S0, E, W], 14), [.26, .19, .15], sh, 10, 1, B); d = V((.5 + f * .4, 0, -.8 + z * .8)).normalized(); ball(B @ M.Translation(W), .21, sh)
        for k in range(4): s = (k - 1.5) * .15; p = W + V((.05, s, 0)); tube(curve([p, p + d * .34 + V((.12, s * .8, .06)), p + d * .8 + V((.02, s * .9, -.12))], 7), [.075, .06, .005], dk if 0 else mat('5a3f8c', 'fur', '2c1e4c'), 8, 1, B)
    with part('C'): arm(1, sn(ph + .3) * .06 + max(0, a) * .5 + c * .3, sn(ph) * .05 + c * 1.5 - a * .3)
    with part('B'): arm(-1, sn(ph) * .06 + a * .8 + c * .3, sn(ph + .2) * .05 + c * 1.5 + max(0, -a) * 1.4 + max(0, a) * .1)
# 여우와 호랑이, 해태가 함께 쓰는 머리
def beasthead(H, fur, wh, dk, eye, muz=.34, w=.34, ear=.4, jaw=0, earc=None, r=1):
    ball(H, (.36 * r, w * r, .32 * r), fur); put(CYL(.52, 16), H @ T(.42 * r, 0, -.07) @ RY(90) @ S(.17 * r, .2 * r, muz), fur); ball(H @ T(.36 * r + muz * .62, 0, -.07), (.12 * r, .12 * r, .1 * r), wh); ball(H @ T(.4 * r + muz * .8, 0, -.015), (.05, .06, .045), dk)
    J = H @ T(.24 * r, 0, -.14 * r) @ F(-jaw); put(CYL(.5, 14), J @ T(muz * .55, 0, -.04) @ RY(90) @ S(.09 * r, .15 * r, muz * 1.05), wh)
    if jaw > 5: ball(J @ T(muz * .5, 0, .04), (muz * .6, .11 * r, .04), mat('b83a48', 'plain')); [cone(H @ T(.36 * r + muz * k, y * .1 * r, -.12) @ RX(180), .025, .12, mat('fff8e8', 'plain')) for y in (-1, 1) for k in (.35, .62)]
    for y in (-1, 1):
        ball(H @ T(.27 * r, y * .2 * r, .07) @ RZ(y * 30) @ RX(-y * 22), (.055, .085, .042), eye); ball(H @ T(.32 * r, y * .205 * r, .07), (.018, .018, .038), dk); ball(H @ T(.12 * r, y * .26 * r, -.1), (.2, .14, .17), wh)
        if ear: E = H @ T(-.04, y * .2 * r, .22 * r) @ RX(-y * 16) @ F(-8); put(CYL(0, 4), E @ T(0, 0, ear / 2) @ S(.08, .15, ear), fur); put(CYL(0, 4), E @ T(.035, 0, ear * .42) @ S(.06, .09, ear * .75), earc or dk)
# 4 구미호
def gumiho(m, q):
    ph, a, c, h = nums(q); m = m @ S(.88) @ RZ(-32) @ T(.35, 0, 0); f = mat('f6ece4', 'fur', 'd8b8b4', scale=9); wh = mat('ffffff', 'fur', 'ece0e4', scale=9); rd = mat('e2503a', 'fur', 'b03030', scale=7); dk = mat('2a1a2c', 'plain'); fire = mat('6fe0ff', 'glow', glow=1.12); eye = mat('ffc020', 'glow', glow=1.12)
    B = quad(m, q, dict(z=1.28))
    def tails(ks):
        for k in ks:
            an = (-66 + k * 25) + sn(ph + k * .11) * 5 - a * 10 + c * (k - 4) * 2; L = 2.5 + (k % 2) * .15; b = math.radians(90 + an); y = (k % 3 - 1) * .26; pt = [(-.85, y * .3, .1)] + [(-.95 + math.cos(b + s * .5 * (1 if k < 4 else -1)) * L * t, y, .25 + math.sin(b + s * .5 * (1 if k < 4 else -1)) * L * t) for t, s in ((.3, -.35), (.62, 0), (.86, .34), (1.04, .8))]; P = curve(pt, 18); tube(P[:13], [.1, .2, .3, .33], f, 12, .8, B); tube(P[11:], [.335, .3, .17, .01], rd if k % 2 else mat('ff8a4a', 'fur', 'd85030', scale=7), 12, .8, B)
    with part('B'): tails((0, 1, 2, 3))
    with part('A'): tails((5, 6, 7, 8, 4))
    ball(B @ T(-.55, 0, .02), (.62, .42, .46), f); ball(B @ T(.35, 0, .06), (.62, .38, .48), f); tufts(B, (1.05, .4, .42), 260, .26, f, .05, (-1, 0, -.4), .8, 2)
    for x, y, up, bd in ((.6, .24, 10 + c * 8, 6), (-.7, .3, -16, 34), (-.7, -.3, -10, 30), (.6, -.24, -6 + max(0, a) * 50 - min(0, a) * 30, 6 + max(0, -a) * 40)): ball(B @ T(x, y, -.1), (.26 if x < 0 else .2, .18, .32), f); leg(B, x, y, 1.24, .17, .085, f, bd if x < 0 else -bd * .4, .13, rd, up)
    N = B @ T(.72, 0, .3); tube(curve([(-.1, 0, 0), (.2, 0, .36), (.36, 0, .72 + c * .1)], 8), [.38, .27, .22], f, 12, .9, N); tufts(N @ T(.22, 0, .18), (.3, .3, .42), 150, .34, wh, .06, (.3, 0, -1), .7, 5)
    H = N @ T(.46, 0, .92 + c * .1 - .2 * (h > 1)) @ F(-6 + c * 22 - max(0, a) * 10 + sn(ph) * 2); beasthead(H, f, wh, dk, eye, .36, .32, .56, 4 + max(0, a) * 26 + c * 16, rd); ball(H @ T(.26, 0, .22), (.05, .05, .09), rd)
    for y in (-1, 1): tube(curve([(.3, y * .26, .0), (.1, y * .34, .02), (-.1, y * .36, .1)], 5), [.03, .03, .005], rd, 6, 1, H)
    with part('C'): O = H @ T(1.0 + c * .1, 0, -.02 + c * .5 + sn(ph) * .06); ball(O, .22 + c * .05, mat('b8f4ff', 'glow', glow=1.12)); [tube(curve([(math.cos(t) * .2, math.sin(t) * .1, math.sin(t) * .2), (math.cos(t + .5) * .36, 0, math.sin(t + .5) * .36), (math.cos(t + 1.2) * .5, 0, math.sin(t + 1.2) * .5)], 6), [.07, .05, .004], fire, 7, .6, O) for t in [k * 1.05 + ph * 6.28 for k in range(6)]]
# 5 해태
def haetae(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-34); bl = mat('2f8f88', 'stone', '1d6470', scale=7); gd = mat('f0b83a', 'wood', 'c07a22', scale=4); cr = mat('f2ead0', 'plain'); dk = mat('241a24', 'plain'); rd = mat('d8433a', 'cloth'); eye = mat('ffffff', 'plain'); fl = mat('ff9a30', 'glow', glow=1.12)
    B = quad(m, q, dict(z=1.3)); ball(B @ T(-.5, 0, 0), (.78, .56, .58), bl); ball(B @ T(.4, 0, .1), (.76, .6, .66), bl)
    for i in range(9):
        for k in range(-3, 4): X = -1.05 + i * .24; r = .6 * math.sqrt(max(.1, 1 - ((X + .1) / 1.35) ** 2)); put(SPH(10), B @ T(X, 0, .04) @ RX(k * 25 + (i % 2) * 12) @ T(0, 0, r) @ RY(-28) @ S(.16, .13, .05), mat('48b8a4', 'plain') if (i + k) % 3 else mat('2f9c94', 'plain'))
    for x, y, up in ((.62, .42, 6), (-.75, .4, -8), (-.75, -.4, 2)): Z = leg(B, x, y, 1.26, .27, .18, bl, 16 if x < 0 else -6, .26, gd, up); [ball(Z @ T(.24, d, -.04), (.07, .06, .07), cr) for d in (-.12, 0, .12)]
    P = B @ T(-1.1, 0, .3); [tube(curve([(0, d * .1, 0), (-.4, d * .3, .5 + sn(ph + d * .2) * .05), (-.25 - abs(d) * .2, d * .5, 1.05), (.05, d * .55, 1.25 - abs(d) * .15)], 10), [.12, .2, .15, .01], gd, 10, .7, P) for d in (-1, -.35, .35, 1)]
    H = B @ T(1.05, 0, .72 + sn(ph) * .02 - .2 * (h > 1)) @ F(c * 24 - max(0, a) * 10); ball(H, (.56, .58, .54), bl)
    for i in range(22): an = i * 2.4; r = .3 + (i % 4) * .13; p = V((-.22 - (i % 3) * .1, math.sin(an) * r * 1.5, .1 + math.cos(an) * r * 1.4)); ball(H @ M.Translation(p), .2, gd); ball(H @ M.Translation(p + V((.13, 0, .02))), .1, mat('ffd970', 'plain'))
    put(BOX(.3, .8, .8), H @ T(.42, 0, -.02) @ S(.5, .66, .3), bl); ball(H @ T(.68, 0, .1), (.14, .22, .12), gd); jw = 8 + max(0, a) * 24 + c * 24; J = H @ T(.24, 0, -.18) @ F(-jw); put(BOX(.3), J @ T(.2, 0, -.08) @ S(.52, .58, .18), bl); ball(J @ T(.24, 0, .03), (.25, .2, .06), rd)
    for i in range(6): box(H @ T(.64, -.23 + i * .092, -.17), (.06, .08, .1), cr, .2); box(J @ T(.42, -.23 + i * .092, .04), (.05, .08, .08), cr, .2)
    for y in (-1, 1): cone(H @ T(.6, y * .27, -.16) @ RX(180), .05, .22, cr); ball(H @ T(.44, y * .3, .26), (.15, .17, .16), eye); ball(H @ T(.56, y * .31, .26), (.05, .07, .075), dk); tube(curve([(.3, y * .52, .42), (.5, y * .34, .52), (.6, y * .1, .4)], 6), [.05, .1, .04], gd, 8, 1, H); ball(H @ T(-.1, y * .58, .2) @ RX(-y * 30), (.12, .08, .22), bl)
    if c: [cone(J @ T(.6 + k * .1, (k % 3 - 1) * .12, .1) @ F(-70 + k * 9), .1, .5 + (k % 2) * .2, fl) for k in range(5)]
    with part('A'): tube(curve([(.26, 0, .46), (.42, 0, .8), (.3, 0, 1.14), (.1, 0, 1.4)], 10), [.14, .11, .08, .005], cr, 12, 1, H); [put(CYL(.95), H @ T(.3 + .06 * (k < 2), 0, .56 + k * .16) @ S(.135 - k * .02, .135 - k * .02, .05), gd) for k in range(3)]
    with part('C'): tube(loopy(.86, .32, .3, .56, 14, .1, 1), .08, rd, 8, 1, B @ F(-12)); G = B @ T(1.2, -.1, -.16) @ F(sn(ph) * 14 + a * 20); put(LATHE([(.26, -.22), (.25, -.1), (.2, .1), (.08, .2), (.05, .26)], 16), G, mat('ffcf4a', 'metal', 'd89a30')); ball(G @ T(0, 0, -.24), .07, dk); box(G @ T(.2, 0, -.12), (.12, .2, .04), dk)
    with part('B'): Z = leg(B, .62, -.44, 1.26, .29, .2, bl, -6 + max(0, -a) * 60, .3, gd, -4 + max(0, a) * 44 + max(0, -a) * 60); [cone(Z @ T(.3, d, -.04) @ F(-96), .065, .24, cr) for d in (-.16, -.03, .1)]
# 6 두억시니
def duok(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-34); sk = mat('c84a3c', 'skin', 'a03434'); tg = mat('f0a838', 'fur', 'c87820', scale=5); dk = mat('2a1c20', 'plain'); cr = mat('f4e8cc', 'plain'); wd = mat('7a4a2c', 'wood', '4c2c1c', scale=3); ir = mat('a8b0c0', 'metal', '6c5040'); hr = mat('2c2434', 'fur', '18141f', scale=8)
    w = max(0, -a); u = max(0, a); p = Person(m, dict(leg=1.25, arm=1.7, tor=1.15, w=.52, fat=1.75, th=2.7, hs=.01, hd=1.1, skin=sk, top=sk, pants=tg, shin=sk, fore=sk, hand=sk, shoe=sk, sleeve=sk, foot=2.2), dict(lean=12 + a * 14 - h * 16 - c * 10, z=-.1 - u * .14 - .22 * (h > 1) + sn(ph) * .02, hn=22, kn=30, hf=-14, kf=26, hbn=10, hbf=10, tn=8, tf=-12))
    C = p.J['chest0']; [box(p.J['pelvis'] @ RZ(k * 40) @ T(.4, 0, -.16) @ RX(R0 * 6), (.08, .34, .44), tg, .1) for k, R0 in zip(range(-4, 5), (1, -1, 1, 0, -1, 1, 0, -1, 1))]; tube(loopy(0, .1, .36, .84, 16, .02), .09, hr, 8, 1, p.J['pelvis'])
    for y in (-1, 1): ball(C @ T(.3, y * .28, .72), (.2, .34, .24), sk)
    ball(C @ T(.26, 0, .28), (.24, .42, .3), sk); tube(curve([(.2, -.72, 1.0), (.5, -.3, .74), (.55, 0, .62), (.5, .3, .74), (.2, .7, 1.0)], 12), .05, wd, 7, 1, C); [ball(C @ T(.55 - abs(k) * .05, k * .2, .64 + abs(k) * .07), (.09, .1, .12), cr) for k in (-2, -1, 0, 1, 2)]
    H = p.J['chest'] @ T(.24, 0, .26) @ F(4 + a * 6 + c * 20 - 14 * (h > 0)) @ S(1.22); ball(H, (.44, .44, .46), sk); ball(H @ T(.2, 0, -.2), (.34, .4, .28), sk); ball(H @ T(.44, 0, .0), (.14, .16, .12), sk); ball(H @ T(.36, 0, -.2), (.2, .3, .08 + .06 * u + .08 * c), dk); tufts(H @ T(-.1, 0, .12), (.44, .46, .44), 300, .42, hr, .08, (-.8, 0, -.5), .6, 4, lambda d: d.x < .45 and d.z > -.5)
    for y in (-1, 1): ball(H @ T(.36, y * .18, .14), (.08, .1, .09), mat('ffe45a', 'glow', glow=1.12)); ball(H @ T(.44, y * .17, .13), (.02, .03, .04), dk); tube(curve([(.3, y * .4, .36), (.46, y * .22, .27), (.5, y * .04, .13)], 5), [.05, .1, .07], hr, 7, 1, H); cone(H @ T(.5, y * .17, -.24) , .055, .26, cr); [cone(H @ T(.5, d * y, -.14) @ RX(180), .035, .08, cr) for d in (.05, .11)]; ball(H @ T(0, y * .46, .02), (.1, .07, .18), sk)
    with part('A'): [tube(curve([(.16, y * .22, .36), (.24, y * .36, .66), (.12, y * .4, .98), (-.04, y * .3, 1.2)], 9), [.12, .1, .06, .005], cr, 10, 1, H) for y in (-1, 1)]; [put(CYL(.95), H @ T(.2, y * .3, .5) @ RX(-y * 20) @ S(.125, .125, .07), ir) for y in (-1, 1)]
    def arm(y, f, e, club):
        U = C @ T(-.02, y * .86, .98) @ RX(-y * 16) @ F(f); ball(U, (.32, .3, .32), sk); limb(U, .74, .25, .19, sk, .2); E = U @ T(0, 0, -.74) @ F(e); limb(E, .66, .2, .14, sk, .3); put(CYL(.86), E @ T(0, 0, -.46) @ S(.2, .2, .28), ir); W = E @ T(0, 0, -.78); ball(W, (.19, .18, .2), sk); [ball(W @ T(.12, d, -.1), (.08, .06, .09), sk) for d in (-.12, 0, .12)]
        if club:
            P = W @ T(.06, 0, -.04) @ F(72 + w * 30); put(CYL(.6), P @ T(0, 0, .9) @ RX(180) @ S(.3, .3, 1.6), wd); put(CYL(), P @ T(0, 0, -.12) @ S(.1, .1, .6), wd); put(CYL(), P @ T(0, 0, 1.62) @ S(.31, .31, .12), ir); put(CYL(), P @ T(0, 0, .9) @ S(.26, .26, .1), ir)
            for z in (.62, 1.14, 1.42): [cone(P @ T(0, 0, z) @ RZ(k * 60 + z * 70) @ T(.24, 0, 0) @ RY(90), .07, .2, ir) for k in range(6)]
    with part('C'): arm(1, 20 + sn(ph) * 4 + c * 110 - a * 20, 50 + c * 20, False)
    with part('B'): arm(-1, 26 - sn(ph) * 4 + w * 150 + u * 42 + c * 100, 44 - u * 30 + w * 10, True)
# 7 장산범
def jangsan(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-32); f = mat('eef2fa', 'fur', 'b8c4dc', scale=6); f2 = mat('d2dcf0', 'fur', '94a4c8', scale=6); sk = mat('5a5a78', 'skin', '40405c'); dk = mat('18141f', 'plain'); eye = mat('ff4a5a', 'glow', glow=1.12); cl = mat('d8e8ff', 'metal', 'a0b4d8')
    B = quad(m, q, dict(z=1.3)); B = B @ F(6)
    ball(B @ T(-.6, 0, -.02), (.7, .5, .5), f); ball(B @ T(.4, 0, .1), (.8, .54, .6), f)
    for x, y, up, bd in ((.66, .4, 8, 0), (-.8, .4, -14, 30), (-.8, -.4, -4, 30)): Z = leg(B, x, y, 1.2, .24, .14, f2, bd, .2, sk, up); [cone(Z @ T(.16, d, -.06) @ F(-100), .035, .2, cl) for d in (-.1, 0, .1)]
    tufts(B @ T(-.1, 0, .05), (1.25, .56, .56), 900, .85, f, .07, (-.45, 0, -1), .75, 2, lambda d: d.z > -.35, .2); tufts(B @ T(-.1, 0, .1), (1.2, .5, .56), 260, .7, f2, .06, (-.5, 0, -1), .72, 9, lambda d: d.z > -.3, .2)
    with part('C'): t = curve([(-1.2, 0, .1), (-1.8, 0, .5 + sn(ph) * .1), (-2.1, 0, 1.2 + a * .1), (-1.75, 0, 1.75 + sn(ph + .25) * .12), (-1.3, 0, 1.9)], 14); tube(t, [.16, .22, .26, .2, .02], f, 10, .8, B); [tufts(B @ M.Translation(p), (.2, .2, .2), 40, .4, f if i % 2 else f2, .06, (-.6, 0, -.6), .6, i) for i, p in enumerate(t[1:-1])]; [put(CYL(), B @ M.Translation(t[i]) @ RY(-50 + i * 14) @ S(.245, .22, .08), mat('6a7090', 'fur')) for i in (3, 5, 7, 9)]
    H = B @ T(1.16, 0, .52 - .2 * (h > 1)) @ F(-2 + c * 28 - max(0, a) * 8 + sn(ph) * 2); jw = 14 + max(0, a) * 24 + c * 28
    with part('A'): tufts(H @ T(-.2, 0, .0), (.36, .56, .56), 420, .8, f, .08, (-.5, 0, -.35), .5, 6, lambda d: d.x < .5); tufts(H @ T(-.05, 0, .1), (.36, .4, .4), 160, .5, f2, .06, (-.7, 0, .2), .5, 7, lambda d: d.z > .1)
    ball(H, (.42, .42, .4), sk); put(BOX(.3, .8, .8), H @ T(.38, 0, -.04) @ S(.4, .44, .28), sk); ball(H @ T(.58, 0, .06), (.07, .1, .06), dk); J = H @ T(.2, 0, -.18) @ F(-jw); put(BOX(.3), J @ T(.2, 0, -.06) @ S(.46, .4, .13), sk); ball(J @ T(.2, 0, .02), (.2, .14, .04), mat('c03a50', 'plain')); ball(H @ T(.26, 0, -.2), (.26, .2, .08), dk)
    for y in (-1, 1): ball(H @ T(.36, y * .22, .14) @ RX(-y * 24), (.07, .1, .055), eye); ball(H @ T(.42, y * .22, .14), (.02, .02, .045), dk); cone(H @ T(.52, y * .15, -.14) @ RX(180), .045, .3, cl); cone(J @ T(.4, y * .14, .0), .035, .2, cl); [tube(curve([(.5, y * .16, .0 - k * .05), (.7, y * .4, .06 - k * .1), (.78, y * .66, -.02 - k * .14)], 5), [.012, .01, .003], f, 5, 1, H) for k in (0, 1)]; put(CYL(0, 4), H @ T(-.06, y * .3, .36) @ RX(-y * 24) @ T(0, 0, .12) @ S(.08, .14, .34), sk)
    [box(H @ T(.36 - k * .1, 0, .28 + k * .05) @ F(-26), (.03, .24 - k * .04, .035), dk, .1) for k in range(3)]
    with part('B'): Z = leg(B, .66, -.44, 1.2, .27, .17, f2, max(0, -a) * 40, .27, sk, -4 + max(0, a) * 58 + max(0, -a) * 66); [tube(curve([(.18, d, -.02), (.44, d * 1.1, .02), (.62, d * 1.15, -.16)], 5), [.055, .045, .004], cl, 7, 1, Z) for d in (-.17, -.06, .06, .17)]; tufts(B @ T(.62, -.46, -.1), (.26, .2, .4), 120, .5, f, .06, (-.2, 0, -1), .8, 8)
# 8 삼족오
def samjoko(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-40) @ T(0, 0, .55 + sn(ph) * .1 - .4 * (h > 1) + max(0, -a) * .3); bk = mat('342c4c', 'fur', '1c1830', scale=7); f1 = mat('4c3a70', 'fur', '2c2248', scale=8); rd = mat('ff5a32', 'glow', glow=1.1); gd = mat('ffb42e', 'glow', glow=1.12); go = mat('f0b040', 'metal', 'b07028'); dk = mat('141020', 'plain'); eye = mat('fff080', 'glow', glow=1.12)
    B = m @ T(a * .3 - h * .1, 0, 1.25) @ F(24 - a * 22 + c * 14 - h * 10); ball(B, (.56, .42, .46), bk); tufts(B, (.58, .44, .48), 260, .3, f1, .07, (-1, 0, -.2), .8, 2)
    [put(POLY([(0, -.06), (.5, -.15), (1.25 - abs(k) * .1, -.05), (1.35 - abs(k) * .1, .03), (1.2 - abs(k) * .1, .1), (.5, .14), (0, .06)], .04), B @ T(-.42, 0, .0) @ RZ(180 + k * 13) @ F(-14 + sn(ph) * 5) @ RX(80), rd if abs(k) == 2 else (gd if k == 0 else f1)) for k in (-3, -2, -1, 0, 1, 2, 3)]
    def lg(y, f, x=0):
        A = B @ T(-.05 + x, y, -.36) @ F(-24 + f); limb(A, .36, .15, .07, f1); K = A @ T(0, 0, -.36) @ F(-30); limb(K, .46, .055, .045, go, .02); Z = K @ T(0, 0, -.48) @ F(20); [tube(curve([(0, 0, 0), (math.cos(t) * .2, math.sin(t) * .2, .02), (math.cos(t) * .36, math.sin(t) * .36, -.14)], 5), [.05, .045, .005], go, 7, 1, Z) for t in (-.6, 0, .6, 3.14)]
    lg(.22, 6); lg(-.22, -4)
    with part('C'): lg(-.0, 34 + max(0, a) * 40 + sn(ph) * 4, .16)
    N = B @ T(.4, 0, .24); tube(curve([(-.1, 0, 0), (.16, 0, .3), (.3, 0, .62)], 7), [.34, .25, .2], bk, 12, 1, N); tufts(N @ T(.14, 0, .28), (.28, .26, .36), 120, .26, f1, .06, (-.4, 0, -1), .8, 4); H = N @ T(.38, 0, .8 - .2 * (h > 0)) @ F(-18 + c * 20 + a * 8); ball(H, (.31, .26, .27), bk); jw = 6 + 24 * c + 18 * max(0, a)
    tube(curve([(.2, 0, .05), (.55, 0, .06), (.8, 0, -.12)], 7), [.15, .11, .01], go, 10, .8, H); tube(curve([(.18, 0, -.08), (.42, 0, -.1), (.62, 0, -.16)], 6), [.1, .07, .01], go, 10, .8, H @ F(-jw))
    for y in (-1, 1): ball(H @ T(.17, y * .19, .08), (.075, .06, .06), eye); ball(H @ T(.2, y * .235, .08), (.03, .02, .04), dk); tube(curve([(.2, y * .2, .17), (.05, y * .27, .2), (-.24, y * .3, .34)], 5), [.03, .05, .005], rd, 6, 1, H)
    [tube(curve([(-.02 - k * .06, 0, .22), (-.1 - k * .12, 0, .54 + (1 - abs(k - 1)) * .12), (-.3 - k * .14, 0, .74 + (1 - abs(k - 1)) * .16)], 6), [.05, .045, .005], gd if k == 1 else rd, 7, .6, H) for k in range(3)]
    def wing(y, fl):
        for r, (n, L, c1) in enumerate(((9, 2.3, f1), (8, 1.6, rd), (7, 1.05, gd), (6, .62, bk))):
            for k in range(n):
                t = k / (n - 1); an = 28 + t * 86 if fl > -.2 else 10 + t * 80; ln = L * (.72 + .4 * math.sin(t * 2.2 + .5)); X = B @ T(.12 - t * .34, y * (.34 + t * .1), .22) @ RX(-y * (14 - r * 2)) @ F(4 + t * 96 + fl * 22 - r * 2); put(POLY([(-.05, 0), (-.12, ln * .5), (-.09, ln * .85), (0, ln), (.09, ln * .82), (.11, ln * .45), (.05, 0)], .03), X @ T(0, -y * r * .05, 0), c1)
        tube(curve([(.2, y * .3, .2), (.35, y * .5, .9), (.05, y * .6, 1.4)], 8), [.17, .13, .05], bk, 8, 1, B @ F(-max(0, a) * 30))
    fl = sn(ph) * .35 + c * .8 - a * .5
    with part('B'): wing(1, fl)
    with part('A'): wing(-1, fl)
# 9 이무기
def imugi(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-28); g = mat('3c8a6a', 'stone', '215a56', scale=6); bl = mat('f0dc9c', 'wood', 'd0a860', scale=4); fin = mat('4fd8c8', 'fur', '2a90a0', scale=6); dk = mat('10201f', 'plain'); eye = mat('ffd23a', 'glow', glow=1.12); go = mat('f4c860', 'metal', 'b88030')
    X = max(0, a) * .8 - max(0, -a) * .4 - h * .2; Z = c * .3 - (h > 1) * .5
    lo = [V((-1.7 + .35 * k + math.cos(k * 1.3) * .2, math.cos(k * 1.45) * .7, .34 + .0 * k)) for k in range(0)]; body = [(-2.0, .5, .1), (-1.5, .75, .28), (-.4, .72, .32), (.7, .6, .32), (1.05, -.05, .34), (.5, -.72, .34), (-.6, -.76, .36), (-1.25, -.3, .5), (-1.0, .3, .95), (-.2, .3, 1.15), (.1, -.05, 1.6 + Z * .5), (-.1 + X * .3, -.05, 2.2 + Z * .8 + sn(ph) * .04), (.25 + X * .7, 0, 2.75 + Z + sn(ph) * .05), (.75 + X, 0, 2.86 + Z + sn(ph) * .05)]
    P = curve(body, 70); n = len(P); rad = lambda i: (.06 + .36 * min(1, i / 16)) * (1 - .32 * max(0, (i - 45) / 25)); tube(P, [rad(i) for i in range(n)], g, 14, 1, m)
    for i in range(6, n - 2):
        d = (P[i + 1] - P[i - 1]).normalized(); r = rad(i); up = V((0, -.35, -1)) if i < 40 else V((1, -.1, -.4)); b = (up - d * up.dot(d)).normalized(); rot = M.LocRotScale(P[i] + b * r * .42, d.to_track_quat('X', 'Z'), None)
        if i > 38: put(SPH(12), rot @ S(.12, r * .74, r * .74), bl)
        if i % 2 == 0: t = (V((-.3, .05, 1)) - d * V((-.3, .05, 1)).dot(d)).normalized(); tube(curve([P[i] + t * r * .85, P[i] + t * (r + .16) - d * .06, P[i] + t * (r + .32) - d * .22], 4), [.09, .06, .004], fin, 6, .4, m)
        if i % 2: s = d.cross(V((0, 0, 1))).normalized(); [put(SPH(8), M.Translation((m @ (P[i] + (s * math.cos(k) + s.cross(d) * math.sin(k)) * r * .97))) @ S(.075, .075, .05), mat('62b890', 'plain')) for k in (2.2, 2.8, 3.5, .3, .9)]
    H = m @ T(*P[-1]) @ F(-14 + c * 26 - max(0, a) * 6); jw = 10 + max(0, a) * 30 + c * 26; ball(H @ T(.1, 0, 0), (.44, .36, .32), g); put(BOX(.3, .7, .75), H @ T(.56, 0, .0) @ S(.62, .44, .26), g); ball(H @ T(.84, 0, .1), (.1, .2, .08), g); J = H @ T(.2, 0, -.16) @ F(-jw); put(BOX(.3), J @ T(.32, 0, -.03) @ S(.68, .38, .14), bl); ball(J @ T(.34, 0, .06), (.3, .12, .04), mat('d8485a', 'plain'))
    for y in (-1, 1):
        ball(H @ T(.3, y * .28, .14) @ RX(-y * 20), (.1, .07, .08), eye); ball(H @ T(.33, y * .34, .14), (.025, .02, .07), dk); [cone(H @ T(.44 + k * .13, y * .17, -.1) @ RX(180), .032, .13 + .08 * (k == 3), mat('fffbe8', 'plain')) for k in range(4)]; [cone(J @ T(.34 + k * .14, y * .15, .02), .03, .13, mat('fffbe8', 'plain')) for k in range(3)]
        tube(curve([(.82, y * .18, .04), (1.05, y * .4, .22 + sn(ph) * .08), (.8, y * .7, .5), (.4, y * .85, .4 + sn(ph + .3) * .1)], 9), [.035, .03, .02, .004], go, 6, 1, H); [tube(curve([(-.1, y * .28, .05 - k * .14), (-.36, y * .5, .14 - k * .2), (-.7, y * .62, .16 - k * .26)], 5), [.09, .07, .005], fin, 7, .5, H) for k in range(3)]
    with part('A'): [tube(curve([(.05, y * .18, .26), (-.15, y * .32, .62), (-.05, y * .4, .92), (-.4, y * .5, 1.24)], 9), [.085, .07, .05, .005], go, 8, 1, H) or tube(curve([(-.12, y * .33, .66), (-.4, y * .42, .78), (-.56, y * .46, .98)], 5), [.055, .04, .005], go, 7, 1, H) for y in (-1, 1)]
    with part('C'): O = H @ T(1.35, -.1, -.35 + sn(ph + .2) * .06 + c * .5); ball(O, .27, mat('ffd0f0', 'glow', glow=1.12)); ball(O @ T(.08, -.12, .08), .1, mat('ffffff', 'glow', glow=1.12)); tube([V((math.cos(t / 10 * 6.283) * .36, math.sin(t / 10 * 6.283) * .36, 0)) for t in range(11)], .03, go, 6, 1, O @ RX(30) @ RZ(ph * 360))
    with part('B'):
        t = [(-1.7, -.6, .2), (-2.2, -.7, .7 + sn(ph) * .1), (-2.05, -.6, 1.5 + max(0, -a) * .5), (-1.5 + max(0, a) * 1.6, -.5, 2.0 + max(0, -a) * .5 - max(0, a) * .8)]; tube(curve(t, 14), [.3, .24, .16, .08], g, 10, 1, m); E = curve(t, 14)[-1]; [put(POLY([(0, -.04), (.4, -.2), (.95 - abs(k) * .1, 0), (.4, .16), (0, .04)], .04), m @ M.Translation(E) @ F(36 + k * 24 - max(0, a) * 40), fin) for k in (-2, -1, 0, 1, 2)]
# 10 그믐대왕
def geumeum(m, q):
    ph, a, c, h = nums(q); m = m @ RZ(-24) @ T(-.15, 0, 0); rb = mat('6a2038', 'cloth', '4a1430'); rb2 = mat('2c2440', 'cloth', '1e1830'); go = mat('ffc64a', 'metal', 'b87a28'); bn = mat('efe6d2', 'wood', 'c8b896', scale=3); dk = mat('140f1c', 'plain'); fi = mat('c070ff', 'glow', glow=1.12); jd = mat('58e0b0', 'gloss', '2ca080'); be = mat('d8d8ea', 'fur', 'a0a0c4', scale=8)
    B = m @ T(a * .2 - h * .12, 0, sn(ph) * .03 - .25 * (h > 1)) @ F(-6 - a * 10 + h * 8 + c * 6)
    put(LATHE([(1.35, -.1), (1.2, .1), (.95, .6), (.8, 1.2), (.82, 1.6), (.96, 2.0), (.8, 2.34), (.34, 2.5), (.01, 2.52)], 26), B @ S(.72, 1, 1), rb)
    for i in range(14): an = i * 25.7; tube([(math.cos(an / 57.3) * 1.0 * .72, math.sin(an / 57.3) * 1.36 * .98, .0), (math.cos(an / 57.3) * .82 * .72, math.sin(an / 57.3) * .86, 1.1)], [.12, .03], rb2, 7, 1, B)
    put(BOX(.1), B @ T(.62, 0, .8) @ F(8) @ S(.1, .42, 1.3), rb2); [ball(B @ T(.69, 0, .3 + k * .26) @ F(8), (.05, .13, .09), go) for k in range(4)]; tube(loopy(0, 1.42, .64, .88, 20, .02), .1, dk, 8, 1, B); [box(B @ RZ(k) @ T(.7, 0, 1.42) @ (T(0, 0, 0)), (.1, .2, .19), jd, .2) for k in (-50, -25, 0, 25)]
    [ball(B @ T(.52 - abs(k) * .06, k * .22, 2.06 - .05 * (2 - abs(k))), (.05, .1, .1), go) for k in (-3, -2, -1, 1, 2, 3)]
    for y in (-1, 1): put(LATHE([(.62, -.2), (.6, .0), (.42, .22), (.01, .34)], 16), B @ T(-.02, y * .88, 2.16) @ RX(-y * 22), go); [cone(B @ T(-.02 + k * .22, y * 1.06, 2.36) @ RX(-y * 34), .09, .42, dk) for k in (-1, 0, 1)]; put(LATHE([(.66, -.24), (.66, -.18)], 16), B @ T(-.02, y * .88, 2.16) @ RX(-y * 22), dk)
    H = B @ T(.24, 0, 2.86) @ F(-6 + c * 12 - max(0, a) * 8 + sn(ph) * 1.5); ball(H, (.4, .38, .42), bn); put(BOX(.3, 1.1, 1), H @ T(.17, 0, -.3) @ S(.4, .48, .28), bn)
    for y in (-1, 1): ball(H @ T(.31, y * .16, .03) @ RX(-y * 14), (.12, .12, .11), dk); ball(H @ T(.38, y * .155, .03), .062 + .02 * c, fi); ball(H @ T(.26, y * .29, -.13), (.13, .08, .07), bn); tube(curve([(.36, y * .32, .2), (.42, y * .16, .15), (.42, y * .04, .1)], 5), [.03, .06, .03], bn, 7, 1, H)
    ball(H @ T(.4, 0, -.11), (.04, .06, .07), dk); box(H @ T(.36, 0, -.3), (.1, .36, .1 + .08 * max(0, a) + .08 * c), dk, .1); [box(H @ T(.4, -.15 + i * .06, z), (.05, .05, .07), bn, .2) for i in range(6) for z in (-.25, -.37 - .06 * max(0, a) - .06 * c)]
    tufts(H @ T(.14, 0, -.34), (.26, .3, .2), 150, .95, be, .06, (.12, 0, -1), .85, 4, lambda d: d.z < .3 and d.x > -.2, .1)
    with part('A'):
        put(LATHE([(.4, 0), (.44, .06), (.43, .3), (.4, .5), (.01, .52)], 18), H @ T(-.03, 0, .22), dk); tube(loopy(-.03, .3, .44, .44, 18, 0), .05, go, 7, 1, H); box(H @ T(.02, 0, .8) @ F(-4), (1.25, .72, .07), dk, .1); box(H @ T(.02, 0, .8) @ F(-4), (1.28, .75, .03), go, .1)
        for x in (.62, -.6): [ball(H @ T(x, -.3 + i * .12, .7 - k * .1 + (x > 0) * .05 * 1) , .036, (jd, go, mat('e8485a', 'plain'))[(i + k) % 3]) for i in range(6) for k in range(4)]
        [ball(H @ T(-.05, y * .46, .36), (.05, .05, .05), go) for y in (-1, 1)]
    def hnd(y, X, Zz, rot, mace):
        W = B @ T(1.0 + X, y * 1.25, 1.1 + Zz) @ F(rot); put(CYL(.6), W @ T(-.32, 0, .05) @ RY(-90) @ T(0, 0, .16) @ RX(180) @ S(.42, .42, .5), rb); put(CYL(), W @ T(-.06, 0, .05) @ RY(90) @ S(.27, .27, .1), go); put(BOX(.3), W @ T(.12, 0, .02) @ S(.34, .4, .2), bn)
        for k in range(4): d = -.16 + k * .11; e = 30 if mace else 6 + c * 6; A = W @ T(.28, d, .04) @ F(-e); put(BOX(.3), A @ T(.12, 0, 0) @ S(.24, .085, .1), bn); A = A @ T(.24, 0, 0) @ F(-e * 1.6); put(BOX(.3), A @ T(.1, 0, 0) @ S(.22, .075, .085), bn); cone(A @ T(.2, 0, 0) @ F(-90 + 0), .035, .14, dk)
        tube([(.05, -y * .22 * -1, 0), (.2, y * .32 * -1, -.02), (.38, y * .3 * -1, -.06)], [.06, .055, .03], bn, 8, 1, W)
        if mace: P = W @ T(.36, 0, -.1) @ F(-8) @ RX(4); put(CYL(), P @ T(0, 0, .35) @ S(.05, .05, 2.3), go); put(LATHE([(.01, -.2), (.2, -.16), (.3, 0), (.2, .16), (.01, .2)], 6, False), P @ T(0, 0, 1.6) @ S(1.2, 1.2, 1.6), rb2); ball(P @ T(0, 0, 1.6), (.2, .2, .3), fi); [cone(P @ T(0, 0, 1.6) @ RZ(k * 60) @ T(.3, 0, 0) @ RY(70), .07, .3, go) for k in range(6)]
    f = sn(ph) * .06; w = max(0, -a); u = max(0, a)
    with part('C'): hnd(1, -.1 + u * .2 + c * .1, .2 - f + c * 1.2 + a * .1, 10 + c * 40, False)
    with part('B'): hnd(-1, .1 - w * .6 + u * .8, f + w * 1.1 - u * .35 + c * .9, 6 + w * 60 - u * 46 + c * 30, True)
ALL = [jangseung, bulgasari, eoduk, gumiho, haetae, duok, jangsan, samjoko, imugi, geumeum]
POSES = [(f'i{k}', dict(ph=k / 6)) for k in range(6)] + [('w0', dict(a=-.5)), ('w1', dict(a=-1)), ('w2', dict(a=-1, ph=.25)), ('s0', dict(a=1)), ('s1', dict(a=.85)), ('s2', dict(a=.35)), ('c0', dict(c=.5)), ('c1', dict(c=1)), ('c2', dict(c=1, ph=.25)), ('h', dict(h=1)), ('d', dict(h=2))]
if __name__ == '__main__':
    if ARGS[0] == 'look': sheet('blook', [(f.__name__, f) for f in ALL], [('i0', dict(ph=0))], 344, 264, .02, 4, suns='moon', K=2); sys.exit()
    if ARGS[0] == 'look2': n = int(ARGS[1]); sheet(f'blook{n}', [('b', ALL[n])], [POSES[0], POSES[7], POSES[9], POSES[13], POSES[16]], 344, 264, .02, 5, ('base', 'A', 'B', 'C'), K=2); sys.exit()
    for n in map(int, ARGS): sheet(f'boss{n + 1}', [('', ALL[n])], POSES, 352, 280, .02, 8, foot=36, layers=('base', 'A', 'B', 'C'), suns='fire' if n in (4, 5, 7) else 'moon')
