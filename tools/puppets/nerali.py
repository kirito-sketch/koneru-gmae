"""Nerali's puppet, cut from the painted sheet. Every number is a place on that sheet."""
from leather import *
fig = figure([(20, 20), (212, 262), (300, 60), (20, 700), (340, 760), (180, 800), (60, 640), (110, 560), (200, 270)])
SKIN = texture((258, 127, 292, 147)); GREEN = texture((172, 215, 198, 238)); TEAL = texture((176, 392, 205, 440)); POT = texture((330, 316, 372, 332))
SH, EL, WR = (193, 203), (146, 326), (86, 425)          # near shoulder, elbow, wrist
FS, FE = (314, 214), (288, 326)                          # far shoulder and elbow, behind her
NECK, WAIST = (250, 184), (252, 322)

# her arm down the hair and the body
arm_u = area([(172, 188), (186, 183), (200, 186), (209, 197), (212, 214), (209, 232), (202, 250), (194, 270), (190, 288), (184, 290), (178, 306), (168, 322), (160, 336), (146, 342), (133, 332), (131, 316), (137, 296), (143, 272), (150, 250), (156, 228), (162, 204)])
arm_f = area([(146, 311), (158, 316), (161, 330), (156, 348), (147, 368), (136, 390), (122, 410), (111, 422), (100, 440), (92, 452), (74, 476), (62, 482), (48, 492), (38, 506), (26, 506), (16, 494), (14, 478), (24, 462), (44, 444), (62, 434), (78, 424), (86, 404), (100, 380), (116, 356), (130, 334), (136, 317)])
P = []
def piece(n, pin): p = Piece(n, pin); P.append(p); return p

# ---------- hair: two layers of wet strands, one behind the other ----------
def strands(p, S, w0=11, w1=4.5):
    rng = np.random.default_rng(5)
    def ribbon(q, half): # a tapering strand as one smooth outline
        t = np.gradient(q, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-6; nr = np.c_[-t[:, 1], t[:, 0]]; h = half[:, None]; return area([tuple(v) for v in np.r_[q + nr * h, (q - nr * h)[::-1]]], False)
    for pts in S:
        q = curve(pts, False, 16); n = len(q); u = np.linspace(0, 1, n); w = (w0 + (w1 - w0) * u ** 1.2) / 2 * np.clip((1 - u) * 9, .12, 1)
        p.paint(np.array([12, 15, 20], np.float32), ribbon(q, w + 1.0)); p.paint(np.array([24, 31, 42], np.float32), ribbon(q, w - .9))
        for off in (-.42, .30): # the painter's broken highlights
            k = int(rng.integers(4, 12))
            while k < n - 10:
                L = int(rng.integers(3, 8)); a = q[k:k + L]; t = np.gradient(a, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-6; p.line([tuple(v) for v in a + np.c_[-t[:, 1], t[:, 0]] * (w[k:k + L] * off)[:, None]], 1.25, (188, 216, 230), smooth=False, alpha=.8); k += L + int(rng.integers(7, 17))
def drop(p, x, y, s=1.0): p.line([(x + 6 * s, y - 40 * s), (x + 2 * s, y - 22 * s), (x, y - 14 * s)], 2.0); o = [(x, y - 16 * s), (x + 7 * s, y), (x, y + 8 * s), (x - 7 * s, y)]; p.paint((208, 226, 214), area(o)); p.line(o, 2.4, closed=True)
hb = piece('hairBack', (196, 150))
strands(hb, [[(210, 140), (206, 182), (212, 222), (202, 262), (208, 300), (198, 340), (202, 374)], [(200, 138), (192, 186), (198, 232), (184, 280), (190, 326), (176, 368), (182, 404), (174, 430)], [(192, 140), (180, 190), (186, 240), (170, 290), (176, 338), (160, 380), (166, 422), (154, 452)],
    [(182, 140), (170, 192), (174, 244), (156, 294), (160, 344), (144, 388), (148, 430), (134, 466)], [(172, 142), (158, 196), (160, 250), (142, 300), (144, 350), (128, 394), (130, 436), (116, 470)], [(162, 146), (146, 200), (146, 254), (130, 306), (130, 354), (114, 398), (114, 438), (102, 462)]], 13, 4.5); drop(hb, 201, 414, .9); drop(hb, 152, 492); drop(hb, 116, 510, 1.1)
hf = piece('hair', (178, 142)); hair = area([(150, 118), (180, 110), (214, 112), (226, 150), (224, 178), (204, 186), (186, 184), (170, 200), (158, 240), (148, 276), (138, 312), (130, 340), (112, 372), (96, 402), (84, 420), (70, 424), (54, 414), (44, 396), (38, 350), (28, 322), (44, 284), (54, 262), (74, 220), (84, 180), (100, 128), (130, 108)])
near = np.clip(cv2.dilate(np.maximum(arm_u, arm_f), np.ones((7, 7))) , 0, 1); hf.paint(im, fig * hair * (1 - near) * (1 - area([(196, 184, 1), (260, 184, 1), (260, 260, 1), (196, 260, 1)])))
hf.cut(((im[..., 2] > 150) & (im[..., 0] < 120) & (yy > 175)).astype(np.float32))

# ---------- head, on a neck that goes down behind the necklace ----------
hd = piece('head', NECK); hd.paint(SKIN, area([(228, 150), (276, 150), (274, 182), (272, 206), (250, 214), (226, 206), (222, 180)])); hd.line([(274, 150), (273, 170), (275, 184)], 3)
hd.paint(im, fig * area([(128, 60), (160, 48), (184, 30), (226, 22), (276, 34), (300, 60), (316, 100), (324, 112), (312, 124), (314, 134), (306, 156), (276, 158), (274, 178), (268, 184), (250, 189), (230, 184), (222, 178), (206, 180), (186, 176), (170, 168), (160, 150), (138, 140), (136, 110), (140, 86)]))
hd.cut(area([(100, 60), (142, 66), (150, 84), (136, 100), (142, 112), (134, 122), (126, 146), (100, 170)]) * 1.0)
# closed eyelid, shown for a blink
lid = piece('lid', (280, 98)); lid.paint(SKIN, area([(250, 104), (262, 94), (280, 87), (292, 90), (301, 98), (292, 106), (276, 109), (260, 108)])); lid.line([(253, 105), (268, 108), (284, 107), (300, 98)], 3.4)

# ---------- body ----------
tr = piece('torso', WAIST); body = area([(204, 183), (222, 180), (240, 190), (258, 190), (276, 178), (290, 184), (322, 196), (324, 214), (322, 240), (316, 262), (304, 286), (292, 306), (290, 326), (286, 344), (264, 344), (236, 334), (210, 322), (212, 308), (222, 300), (220, 284), (212, 262), (204, 246), (210, 228), (212, 210)])
tr.paint(GREEN, disc(193, 205, 21)); tr.paint(GREEN, area([(190, 190), (212, 184), (216, 216), (208, 244), (196, 236)])); tr.paint(im, fig * body * (1 - arm_u * (xx < 211)))
sk = piece('skirt', WAIST); skirt = area([(206, 330), (240, 338), (264, 346), (284, 344), (300, 380), (312, 430), (316, 486), (306, 520), (302, 560), (310, 606), (302, 640), (316, 690), (334, 742), (300, 756), (270, 762), (240, 764), (206, 758), (166, 750), (124, 730), (90, 700), (76, 690), (92, 668), (108, 646), (96, 628), (98, 614), (112, 604), (120, 580), (152, 546), (134, 520), (134, 496), (150, 470), (158, 440), (156, 410), (166, 376), (184, 350)])
rod = area([(195, 744, 1), (208, 744, 1), (208, 766, 1), (195, 766, 1)]); sk.paint(TEAL, area([(206, 336), (214, 312), (252, 300), (288, 316), (290, 350), (250, 360)])); sk.paint(np.where(rod[..., None] > .05, erase(rod), im), np.maximum(fig, rod) * skirt * (1 - area([(192, 762, 1), (212, 762, 1), (212, 815, 1), (192, 815, 1)])) * (1 - arm_f)); belt = 1 - np.clip((yy - (318 + (xx - 212) * .33)) / 1.5, 0, 1); sk.cut(belt * (xx > 208) * 0)

# ---------- arms ----------
SLEEVE = arm_u * np.clip((yy - 0) * 0 + 1, 0, 1)
up = piece('armUpper', SH); up.paint(SKIN, capsule((160, 292), EL, 17, 15.5)); up.paint(im, arm_u * (1 - disc(EL[0], EL[1], 17.5))); up.edge(2.8)
fo = piece('armLower', EL); fo.paint(SKIN, disc(EL[0], EL[1], 15.5)); fo.paint(im, arm_f * np.maximum(fig, disc(EL[0], EL[1], 15))); 
# the hand under the rod, painted back in: index finger, thumb with its nail, and the gap between them
fo.paint(SKIN, area([(41, 456), (49, 453), (53, 458), (50, 462), (44, 466), (40, 472), (37, 470), (38, 462)])); fo.paint(SKIN, area([(51, 470), (58, 470), (57, 482), (48, 487), (42, 484), (42, 477)])); fo.cut(area([(46.5, 464, 1), (59, 460.5, 1), (50, 471, 1), (44, 474, 1), (41, 480, 1), (40, 476, 1)])); fo.cut(area([(38, 487.5, 1), (58, 487.5, 1), (58, 520, 1), (38, 520, 1)]) * (xx > 36.5)); fo.cut(area([(33.5, 500, 1), (40.5, 478, 1), (43, 489, 1), (40, 512, 1)], False) * (xx > 37))
fo.paint((38, 60, 206), disc(48.3, 479.6, 4.4)); fo.line([(61, 459.5), (52, 460.5), (45, 464), (40, 470), (37, 478)], 1.9); fo.line([(59, 463), (50, 471), (44, 474), (41.5, 480), (44, 486), (50, 485.5), (56, 480)], 1.9)
fo.edge(2.6); fo.pinhead(*EL)

# far arm: painted sleeve and skin, then the painted forearm and palm. The pot is its own piece, held between palm and fingers
fu = piece('farUpper', FS); d = np.array(FE, float) - FS; n = np.array([-d[1], d[0]]) / np.hypot(*d); mid = np.array(FS) + d * .52
fu.paint(SKIN, capsule(FS, FE, 16, 14)); fu.paint(GREEN, capsule(FS, tuple(mid), 18, 18)); bnd = capsule(tuple(mid - n * 15), tuple(mid + n * 15), 7, 7); fu.paint((44, 52, 190), bnd); fu.edge(3); fu.line([tuple(mid - n * 17 - d * .055), tuple(mid + n * 17 - d * .055)], 2.4, smooth=False); fu.dots([tuple(mid + n * k) for k in (-12, -4, 4, 12)], 2.5)
FW = (311, 334); fl = piece('farLower', FE); fl.paint(SKIN, capsule(FE, FW, 14, 11)); fl.edge(2.8); fl.paint(im, fig * area([(297, 322), (306, 318), (318, 332), (322, 346), (318, 352), (302, 348), (296, 336)]))
# palm, pot and fingers are one piece on the wrist, so the pot can never leave her hand
palm = area([(312, 336), (326, 338), (344, 338), (362, 330), (380, 330), (390, 310), (398, 304), (405, 312), (403, 328), (394, 344), (380, 353), (354, 359), (328, 356), (312, 350)])
pot = area([(316, 246), (322, 238), (352, 235), (382, 240), (388, 250), (378, 262), (384, 270), (400, 286), (403, 304), (404, 316), (394, 340), (374, 345), (344, 343), (318, 334), (300, 316), (296, 292), (306, 274), (324, 262)]); hp = piece('handPot', FW); hp.paint(SKIN, disc(FW[0] + 6, FW[1] + 8, 9)); hp.paint(POT, pot * (xx < 380) * (yy > 300)); 
hp.paint(im, np.maximum(palm, pot) * fig); hp.paint(SKIN, area([(358, 341, 1), (369, 341, 1), (369, 354.5, 1), (358, 356, 1)])); hp.cut(area([(352, 358.2, 1), (366, 356, 1), (374, 355.4, 1), (374, 372, 1), (352, 372, 1)])); hp.line([(350, 357.2), (358, 356.4), (366, 354.6), (374, 352)], 2.2); hp.edge(2.6)

# ---------- feet: a painted shin runs up under the skirt, hinged at the ankle ----------
AN, KN = (102, 734), (134, 622); sh = piece('shin', KN); sh.paint(SKIN, capsule(KN, AN, 21, 15)); sh.edge(3)
ft = piece('foot', AN); ft.paint(SKIN, disc(AN[0] + 2, AN[1] - 4, 15.5)); ft.paint(im, fig * area([(76, 714), (92, 708), (112, 716), (122, 730), (128, 746), (134, 756), (150, 766), (166, 780), (160, 794), (140, 796), (112, 784), (80, 774), (64, 764), (68, 744), (74, 730)])); ft.edge(2.6)

# bone: parent, piece, where it is pinned on the parent, drawing order, size
RIG = dict(skirt=(None, 'skirt', None, 5, 1), shin=('skirt', 'shin', KN, 2, 1), foot=('shin', 'foot', AN, 3, 1), shinFar=('skirt', 'shin', (262, 622), .2, 1), footFar=('shinFar', 'foot', AN, .4, 1), torso=('skirt', 'torso', WAIST, 8, 1), hairBack=('head', 'hairBack', (196, 150), 1, 1), hair=('head', 'hair', (178, 142), 4, 1), head=('torso', 'head', NECK, 7, 1), lid=('head', 'lid', (280, 98), 7.5, 1),
    farUpper=('torso', 'farUpper', FS, 6, 1), farLower=('farUpper', 'farLower', FE, 6.5, 1), handPot=('farLower', 'handPot', FW, 9, 1), armUpper=('torso', 'armUpper', SH, 10, 1), armLower=('armUpper', 'armLower', EL, 11, 1))
ROOT = (90, 10)
POSES = [dict(lid='off'), dict(lid='off', armUpper=-55, armLower=-70, torso=3, head=-4, hair=4, hairBack=7, farUpper=4, farLower=-6, handPot=2, shin=-14, foot=8), dict(armUpper=-20, armLower=-95, torso=6, head=8, hair=-6, hairBack=-10, shin=10, foot=-6, farUpper=-6, handPot=0)]
