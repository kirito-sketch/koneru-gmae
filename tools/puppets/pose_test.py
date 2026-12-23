"""Poses the pieces about their pins, to see that no joint opens:  python3 pose_test.py boy poses.jpg"""
import sys, importlib; from leather import *
def draw(pieces, rig, pose, root, scale=1., size=(700, 820), bg=(120, 190, 235)):
    P = {p.name: p for p in pieces}; world = {}; out = np.full((size[1], size[0], 3), bg, np.float32)
    def M(n): # sheet coordinates of this piece -> picture
        if n in world: return world[n]
        parent, art, at, z, k = rig[n]; a = np.deg2rad(pose.get(n, 0)); pin = np.array(P[art].pin if art else at, float); at = pin if at is None else np.array(at, float); R = k * np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
        L = np.eye(3); L[:2, :2] = R; L[:2, 2] = at - R @ pin; world[n] = (M(parent) if parent else np.array([[scale, 0, root[0]], [0, scale, root[1]], [0, 0, 1.]])) @ L; return world[n]
    for n in sorted(rig, key=lambda n: rig[n][3]):
        if pose.get(n) == 'off' or not rig[n][1]: continue
        p = P[rig[n][1]]; m = M(n)[:2]; a = cv2.warpAffine(p.a, m, size, flags=cv2.INTER_LINEAR)[..., None]; c = cv2.warpAffine(p.c * p.a[..., None], m, size, flags=cv2.INTER_LINEAR); out = c + out * (1 - a)
    return out
if __name__ == '__main__':
    m = importlib.import_module(sys.argv[1]); cv2.imwrite(sys.argv[2], np.hstack([draw(m.P, m.RIG, q, m.ROOT) for q in m.POSES]), [1, 90])
