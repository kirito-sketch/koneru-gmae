"""The boy king's puppet. He is painted standing, so his legs are cut at hip, knee and ankle: the same painted legs sit and stand."""
from leather import *
fig = figure([(480, 20), (540, 310), (600, 330), (860, 300), (900, 700), (600, 760), (560, 320), (740, 700), (540, 150)])
SKIN = texture((657, 115, 688, 146)); ORANGE = texture((556, 412, 604, 452)); CREAM = texture((684, 480, 716, 548))
NECK, SH, EL, EL2, WAIST = (650, 182), (589, 205), (489, 293), (767, 327), (656, 344)
P = []
def piece(n, pin): p = Piece(n, pin); P.append(p); return p

hd = piece('head', NECK); hd.paint(SKIN, area([(632, 150), (674, 150), (673, 176), (676, 200), (650, 210), (626, 200), (630, 172)]))
hd.paint(im, fig * area([(554, 62), (564, 57), (578, 64), (586, 62), (585, 50), (590, 32), (586, 24), (594, 17), (604, 22), (608, 27), (622, 27), (632, 34), (637, 28), (639, 12), (646, 6), (654, 12), (662, 36), (670, 42), (674, 54), (686, 62), (698, 70), (698, 80), (706, 94), (718, 104), (712, 114), (710, 122), (712, 134), (710, 148), (698, 154), (675, 154), (674, 172), (676, 180), (662, 190), (640, 190), (626, 178), (630, 164), (612, 174), (594, 169), (578, 168), (570, 152), (558, 146), (558, 132), (558, 116), (566, 104), (574, 102), (572, 92), (560, 78)]))
lid = piece('lid', (678, 98)); lid.paint(SKIN, area([(648, 106), (662, 93), (680, 85), (692, 90), (696, 96), (686, 104), (672, 108), (656, 110)])); lid.line([(650, 107), (666, 109), (682, 106), (695, 95)], 3.4)

arm = area([(585, 187), (600, 193), (607, 212), (603, 236), (590, 250), (566, 262), (566, 268), (552, 276), (545, 269), (520, 288), (503, 303), (489, 312), (474, 302), (472, 284), (484, 274), (502, 258), (522, 240), (523, 232), (526, 220), (534, 214), (548, 216), (566, 197)])
tr = piece('torso', WAIST); tr.paint(SKIN, disc(590, 208, 21)); tr.paint(SKIN, area([(588, 188), (616, 184), (640, 230), (624, 280), (604, 256), (592, 232)]))
tr.paint(im, fig * area([(604, 184), (624, 178), (650, 194), (676, 179), (684, 175), (712, 189), (745, 201), (746, 224), (748, 242), (738, 256), (728, 278), (718, 306), (706, 328), (701, 334), (699, 361), (676, 362), (650, 358), (614, 347), (612, 332), (618, 317), (626, 312), (611, 304), (610, 288), (621, 282), (610, 262), (598, 243), (606, 226)]) * (1 - arm)); tr.line([(596, 238), (606, 256), (621, 282)], 3); tr.edge(2.6)

hand = area([(556, 366), (568, 360), (584, 352), (600, 340), (618, 340), (638, 350), (644, 372), (636, 386), (616, 388), (596, 384), (576, 392), (556, 390)]); rod = area([(612, 516, 1), (636, 510, 1), (636, 770, 1), (612, 770, 1)])
hp = piece('hips', WAIST); hw = area([(612, 334), (656, 336), (698, 340), (690, 372), (678, 404), (676, 450), (676, 536), (648, 541), (616, 526), (610, 514), (590, 522), (560, 536), (519, 547), (517, 540), (533, 500), (537, 470), (542, 440), (556, 408), (580, 374)]); hp.paint(ORANGE, hw); hp.paint(im, fig * hw * (1 - hand) * (1 - rod)); hp.line([(612, 346), (596, 356), (578, 376)], 3)
fix = rod * area([(608, 504), (640, 500), (640, 545), (608, 535)]); hp.paint(np.where(rod[..., None] > .02, erase(rod, 6), im), fix * hw); hp.edge(2.8)

# legs: thigh and calf are the painted dhoti, split along one of its own folds
clean = erase(rod, 9)
HN, KNn, ANn = (622, 446), (574, 632), (551, 730); HF, KNf, ANf = (694, 455), (692, 640), (687, 730)
upN = area([(560, 520), (590, 512), (611, 516), (612, 560), (610, 590), (604, 618), (590, 640), (566, 652), (527, 658), (521, 640), (520, 612), (514, 592), (518, 574), (532, 556), (530, 540)])
loN = area([(527, 652), (560, 646), (584, 630), (604, 612), (612, 624), (611, 648), (600, 678), (580, 704), (556, 720), (540, 725), (524, 724), (531, 692)])
th = piece('thighNear', HN); th.paint(CREAM, capsule(HN, (578, 560), 33, 38)); th.paint(im, upN * fig); th.paint(CREAM, disc(KNn[0], KNn[1], 25) * (1 - upN)); th.edge(2.8);
sn = piece('calfNear', KNn); sn.paint(SKIN, capsule((562, 690), ANn, 19, 16.5)); sn.edge(3); sn.paint(CREAM, disc(KNn[0], KNn[1], 34)); sn.paint(CREAM, area([(542, 616), (600, 604), (612, 640), (570, 668), (534, 662)])); sn.paint(im, loN * fig); sn.edge(2.8)
upF = area([(672, 462), (694, 440), (716, 462), (719, 490), (722, 540), (724, 600), (722, 628), (728, 640), (728, 655), (718, 668), (700, 656), (676, 634), (662, 604), (654, 560), (660, 510)])
loF = area([(662, 600), (678, 636), (700, 656), (718, 667), (714, 696), (714, 723), (690, 722), (668, 712), (654, 700), (640, 690), (634, 664), (636, 630), (648, 600)])
tf = piece('thighFar', HF); tf.paint(CREAM, capsule(HF, (690, 560), 40, 38)); tf.paint(im, upF * fig); tf.paint(CREAM, disc(KNf[0], KNf[1], 25) * (1 - upF)); tf.edge(2.8)
sf = piece('calfFar', KNf); sf.paint(SKIN, capsule((688, 690), ANf, 19, 16.5)); sf.edge(3); sf.paint(CREAM, disc(KNf[0], KNf[1], 32)); sf.paint(clean, loF * np.maximum(fig, rod)); sf.edge(2.8)
ft = piece('foot', ANf); ft.paint(SKIN, disc(ANf[0], ANf[1] - 2, 16.5)); ft.paint(im, fig * area([(666, 722, 1), (706, 722, 1), (712, 738), (710, 748), (716, 752), (734, 767), (752, 768), (758, 760), (755, 750), (764, 747), (776, 760), (775, 776), (760, 791), (735, 794), (700, 791), (660, 792), (656, 782), (662, 764), (668, 752), (663, 742)])); ft.edge(2.6)

au = piece('armUpper', SH); au.paint(SKIN, disc(EL[0], EL[1], 16)); au.paint(im, arm * fig * (1 - disc(EL[0], EL[1], 16.5))); au.edge(2.8)
fo = area([(768, 311), (780, 315), (785, 328), (793, 345), (803, 368), (812, 394), (817, 398), (818, 410), (823, 420), (828, 429), (847, 440), (859, 455), (862, 472), (861, 494), (854, 498), (846, 490), (843, 476), (838, 466), (839, 478), (832, 482), (824, 474), (812, 462), (805, 448), (801, 434), (795, 430), (787, 412), (786, 404), (775, 375), (764, 350), (756, 338), (752, 326), (758, 315)])
al = piece('armLower', EL2); al.paint(SKIN, disc(EL2[0], EL2[1], 15.5)); al.paint(im, fo * np.maximum(fig, disc(EL2[0], EL2[1], 15))); al.edge(2.6); al.pinhead(*EL2)
dr = piece('shawl', (736, 224)); dr.paint(ORANGE, area([(720, 205), (744, 203), (745, 330), (714, 330)])); dr.paint(im, fig * area([(728, 200), (744, 203), (744, 262), (742, 300), (746, 330), (760, 380), (776, 430), (791, 480), (804, 520), (813, 548), (800, 560), (790, 568), (772, 575), (780, 606), (768, 613), (740, 618), (724, 612), (726, 560), (722, 480), (714, 400), (714, 330), (720, 300), (728, 276)])); dr.edge(2.8)

# bone: parent, piece, where it is pinned on the parent, drawing order, size
RIG = dict(hips=(None, None, WAIST, 0, 1), wrap=('hips', 'hips', WAIST, 8, 1), thighFar=('hips', 'thighFar', HF, 4, 1), calfFar=('thighFar', 'calfFar', KNf, 3, 1), footFar=('calfFar', 'foot', ANf, 2, 1), thighNear=('hips', 'thighNear', HN, 7, 1), calfNear=('thighNear', 'calfNear', KNn, 6, 1), footNear=('calfNear', 'foot', ANn, 5, 1),
    torso=('hips', 'torso', WAIST, 10, 1), shawl=('torso', 'shawl', (736, 224), 1, .86), head=('torso', 'head', NECK, 9, 1.3), lid=('head', 'lid', (678, 98), 9.5, 1), armUpperFar=('torso', 'armUpper', (738, 214), 0, .92), armLowerFar=('armUpperFar', 'armLower', EL, .5, 1), armUpper=('torso', 'armUpper', SH, 12, .92), armLower=('armUpper', 'armLower', EL, 13, 1))
ROOT = (-330, 20)
HANG = -47.0   # turns the painted, bent upper arm so that it hangs straight down
SIT = dict(wrap=-30, thighNear=-80, thighFar=-74, calfNear=82, calfFar=72, footNear=6, footFar=4, armUpper=HANG - 16, armLower=22, armUpperFar=HANG - 30, armLowerFar=20, torso=3, shawl=6, lid='off')
POSES = [dict(armUpper=HANG + 8, armLower=30, armUpperFar=HANG - 10, armLowerFar=14, lid='off'), SIT, dict(SIT, head=16, calfNear=60, calfFar=100, footNear=14, torso=8), dict(thighNear=-22, calfNear=26, thighFar=16, calfFar=10, footFar=14, armUpper=HANG - 62, armLower=-30, armUpperFar=HANG + 10, armLowerFar=8, torso=4, head=-6, shawl=4, lid='off')]
