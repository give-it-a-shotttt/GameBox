"""혼불 사냥꾼의 기술 아이콘과 날아가는 물건"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
g = lambda c, e=1.1: mat(c, 'glow', glow=e); st = lambda: mat('eaf2ff', 'metal', 'b8c8e4'); go = lambda: mat('f0c050', 'metal', 'b08030'); wd = lambda: mat('9a5a30', 'wood', '6a3a20')
def sw(m, s=1): put(POLY([(-.09, 0), (.09, 0), (.1, .9), (0, 1.16), (-.1, .9)], .06, .015), m @ S(s), st()); box(m @ S(s), (.42, .12, .09), go(), .2); box(m @ S(s) @ T(0, 0, -.18), (.09, .09, .3), wd(), .2)
C = lambda m: m @ T(0, 0, .5)
def sword(m, q): sw(C(m) @ RY(45) @ T(0, 0, -.36), .92)
def multi(m, q): [sw(C(m) @ T(x, i * .1, 0) @ RY(45) @ T(0, 0, -.3), .72) for i, x in enumerate((.24, 0, -.24))]
def brk(m, q): put(POLY([(-.36, .34), (0, .44), (.36, .34), (.3, -.16), (0, -.46), (-.3, -.16)], .12, .04), C(m), mat('6a7ab0', 'metal', '4a5688')); put(POLY([(-.08, .4), (.1, .1), (-.02, .06), (.1, -.42), (-.12, -.02), (.0, .04)], .2), C(m) @ T(0, -.06, 0), g('ffe070'))
def shield(m, q): put(POLY([(-.38, .34), (0, .46), (.38, .34), (.32, -.16), (0, -.48), (-.32, -.16)], .12, .05), C(m), mat('5a8af0', 'metal', '3a5ac0')); put(POLY([(-.05, .3), (.05, .3), (.05, -.3), (-.05, -.3)], .2), C(m) @ T(0, -.05, 0), go()); put(POLY([(-.24, .05), (.24, .05), (.24, -.05), (-.24, -.05)], .2), C(m) @ T(0, -.05, .08), go())
def charm(m, q): B = C(m) @ RY(14); box(B, (.4, .05, .82), mat('ffe9a8', 'plain'), .05); [box(B @ T(x, -.05, z) @ RY(r), (w, .03, .07), mat('d8303a', 'plain'), .1) for x, z, w, r in ((0, .26, .26, 0), (0, .1, .2, 30), (0, -.02, .24, -30), (0, -.16, .07, 90), (0, -.28, .22, 0))]
def flame(m, q): tube(curve([(0, 0, -.42), (-.1, 0, -.1), (.06, 0, .2), (-.02, 0, .52)], 10), [.12, .36, .24, .01], g('ff7a2a'), 12, .7, C(m)); tube(curve([(0, -.2, -.4), (.04, -.2, -.14), (-.02, -.2, .16)], 8), [.08, .2, .01], g('ffd84a'), 10, .7, C(m))
def heal(m, q): [box(C(m), s, mat('7af0a0', 'plain'), .2) for s in ((.26, .2, .82), (.82, .2, .26))]; ball(C(m) @ T(-.28, -.1, .3), .06, g('ffffff'))
def ward(m, q): tube([V((math.cos(a / 16 * 6.283) * .4, 0, math.sin(a / 16 * 6.283) * .4)) for a in range(17)], .055, g('7ae0ff'), 8, 1, C(m)); [tube([V((math.cos(a) * .36, 0, math.sin(a) * .36)), V((math.cos(a + 2.09) * .36, 0, math.sin(a + 2.09) * .36))], .035, g('b8f0ff'), 6, 1, C(m)) for a in (1.57, 3.66, 5.76)]
def gun(m, q): B = C(m) @ RY(-28); tube([(-.1, 0, .1), (.52, 0, .1)], .075, mat('7a849c', 'metal', '4a5064'), 10, 1, B); put(POLY([(-.5, -.2), (-.32, .12), (.2, .12), (.18, .0), (-.1, -.02), (-.32, -.32)], .14, .03), B, wd()); [put(CYL(), B @ T(x, 0, .1) @ RY(90) @ S(.1, .1, .05), go()) for x in (0, .3)]
def aim_(m, q): tube([V((math.cos(a / 16 * 6.283) * .34, 0, math.sin(a / 16 * 6.283) * .34)) for a in range(17)], .05, mat('ff6a5a', 'plain'), 8, 1, C(m)); [box(C(m) @ RY(a) @ T(0, 0, .36), (.07, .07, .22), mat('ffffff', 'plain'), .1) for a in (0, 90, 180, 270)]; ball(C(m), .08, g('ffe070'))
def scatter(m, q): [ball(C(m) @ T(x, 0, z), r, go()) for x, z, r in ((-.3, .24, .12), (.04, .34, .13), (.34, .16, .11), (-.12, .0, .14), (.2, -.12, .13), (-.32, -.24, .11), (.02, -.36, .12))]
def trap(m, q): put(LATHE([(.44, 0), (.48, .06), (.44, .12)], 20), C(m) @ T(0, 0, -.28), mat('8a94a8', 'metal', '5a6074')); [cone(C(m) @ T(math.cos(a) * .4, math.sin(a) * .3, -.18) @ RY(-math.cos(a) * 24), .08, .46, st()) for a in [k * .785 for k in range(8)]]
def star(m, q): put(POLY([(math.sin(i * .6283) * (.5 if i % 2 == 0 else .22), math.cos(i * .6283) * (.5 if i % 2 == 0 else .22)) for i in range(10)], .14, .03), C(m), mat('ffd84a', 'gloss', 'ffb020'))
def starx(m, q): put(POLY([(math.sin(i * .6283) * (.5 if i % 2 == 0 else .22), math.cos(i * .6283) * (.5 if i % 2 == 0 else .22)) for i in range(10)], .14, .03), C(m), mat('3a3654', 'plain'))
def talis(m, q): box(C(m) @ RY(90), (.28, .04, .62), mat('ffe9a8', 'plain'), .05); box(C(m) @ T(0, -.04, 0), (.4, .03, .06), mat('d8303a', 'plain'), .1); box(C(m) @ T(.02, -.04, 0), (.06, .03, .2), mat('d8303a', 'plain'), .1)
def rock(m, q): put(ROCK(3), C(m) @ S(.46), mat('8d938c', 'stone', '6d7478', scale=3))
def bolt(m, q): put(POLY([(-.06, .5), (.18, .5), (.06, .1), (.2, .1), (-.12, -.5), (-.02, -.06), (-.18, -.06)], .1), C(m), g('fff4a0'))
FN = dict(sword=sword, multi=multi, shield=shield, charm=charm, flame=flame, heal=heal, ward=ward, gun=gun, aim=aim_, scatter=scatter, trap=trap, star=star, starx=starx, talis=talis, rock=rock, bolt=bolt); FN['break'] = brk
sheet('icons', list(FN.items()), [('', {})], 30, 30, .046, 6, foot=4, pitch=4, suns='day', amb='8088b0', ambs=.9, K=4)
