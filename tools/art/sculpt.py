import numpy as np, cv2, json, base64
from scipy import ndimage as ni
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage import measure
im=cv2.imread('sheets/hero.png',cv2.IMREAD_UNCHANGED)
def panel(x0,x1):
    p=im[20:840,x0:x1].astype(np.float32); a=p[...,3]; b,g,r=p[...,0],p[...,1],p[...,2]
    m=(a>235); m=ni.binary_opening(m,iterations=2)
    l,n=ni.label(m); s=ni.sum(m,l,range(1,n+1)); m=l==(1+int(np.argmax(s))); m=ni.binary_fill_holes(m) if False else m
    m=ni.binary_closing(m,iterations=2)
    core=ni.binary_erosion(m,iterations=3)
    # push clean interior colour outward past the outline so nothing white or dark bleeds in
    idx=ni.distance_transform_edt(~core,return_distances=False,return_indices=True)
    rgb=p[...,:3][idx[0],idx[1]]; far=cv2.GaussianBlur(rgb,(0,0),3); k=np.clip(ni.distance_transform_edt(~core)/14,0,1)[...,None]
    return m,(rgb*(1-k)+far*k)
CX=275; F,ft=panel(CX-190,CX+190); B,bt=panel(1073-190,1073+190); S,st=panel(668-110,668+110)
if __name__=='__main__':
    print(F.shape,F.sum(),B.sum(),S.sum())
    for y in range(20,820,40):
        seg=lambda M:[(int(a),int(b)) for a,b in zip(*[np.flatnonzero(np.diff(np.r_[0,M[y].astype(int),0])==v) for v in(1,-1)])]
        print(y,'F',[(a-190,b-190) for a,b in seg(F)],'B',[(190-b,190-a) for a,b in seg(B)],'S',[(a-110,b-110) for a,b in seg(S)])
    cv2.imwrite('chk.jpg',np.hstack([ft*(.4+.6*F[...,None]),bt*(.4+.6*B[...,None]),st*(.4+.6*S[...,None])]))
