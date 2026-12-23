import sys, importlib; from leather import *
m = importlib.import_module(sys.argv[1]); A, at = pack(m.P); print(A.shape, at); bg = np.full(A.shape[:2] + (3,), (120, 190, 235), np.float32); a = A[..., 3:] / 255.; cv2.imwrite('/home/claude/work/out/pieces.jpg', A[..., :3] * a + bg * (1 - a), [1, 92])
