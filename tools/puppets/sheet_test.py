"""Every cut piece on one page:  python3 sheet_test.py nerali pieces.jpg"""
import sys, importlib; from leather import *
m = importlib.import_module(sys.argv[1]); A, at = pack(m.P); print(A.shape, at); bg = np.full(A.shape[:2] + (3,), (120, 190, 235), np.float32); a = A[..., 3:] / 255.; cv2.imwrite(sys.argv[2], A[..., :3] * a + bg * (1 - a), [1, 92])
