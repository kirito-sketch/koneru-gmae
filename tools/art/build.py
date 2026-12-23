from sculpt import *
import fast_simplification as fs
H,W=F.shape; ys,xs=np.mgrid[0:H,0:W]; X=xs-190.
M=F|np.fliplr(B); M=ni.binary_opening(M,iterations=1)
gap=~(F|np.fliplr(B)); M&=~gap
# separate legs and arms cleanly
M[(ys>470)&(np.abs(X-1)<3+np.clip((ys-470)/60,0,1)*7)]=0
sm=cv2.GaussianBlur(M.astype(np.float32),(0,0),2.2)>.5; M=sm
# Poisson inflate: every limb gets a rounded section
idx=-np.ones(M.shape,int); p=np.flatnonzero(M.ravel()); idx.ravel()[p]=np.arange(len(p))
r,c,v=[np.arange(len(p))],[np.arange(len(p))],[np.full(len(p),4.)]
for d in(1,-1,W,-W):
    q=idx.ravel()[p+d]; k=q>=0; r.append(np.flatnonzero(k)); c.append(q[k]); v.append(np.full(k.sum(),-1.))
A=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c)))).tocsc(); u=np.zeros(M.size); u[p]=spsolve(A,np.ones(len(p))); u=u.reshape(M.shape)
T=np.array([[14,-8,20],[24,-26,40],[40,-40,50],[60,-47,55],[80,-46,56],[100,-42,58],[120,-34,57],[132,-32,44],[142,-34,30],[156,-40,30],[172,-54,38],[200,-60,52],[230,-60,60],[260,-60,62],[300,-57,62],[340,-52,64],[370,-50,60],[420,-52,58],[460,-52,54],[500,-49,50],[540,-48,44],[580,-52,34],[620,-60,24],[660,-57,17],[700,-59,16],[735,-52,14],[750,-54,26],[765,-56,58],[780,-57,80],[812,-56,86]],float)
yy=np.arange(H); zb=ni.gaussian_filter1d(np.interp(yy,T[:,0],T[:,1]),3); zf=ni.gaussian_filter1d(np.interp(yy,T[:,0],T[:,2]),3)
Hd=(zf-zb)/2; Zc=(zf+zb)/2
# arm masks from slanted lines beside the torso
def armline(y): return np.interp(y,[150,180,230,300,340,400,480],[100,92,82,76,95,122,130])
arm=(np.abs(X)>armline(ys))&(ys>165)&(ys<485)
soft=cv2.GaussianBlur(arm.astype(np.float32),(0,0),9)
h2arm=2*u
umax=np.zeros((H,2)); 
for s,sel in enumerate([X<0,X>=0]):
    for y in range(H):
        k=M[y]&sel[y]&~arm[y]; umax[y,s]=u[y][k].max() if k.any() else 1
for y in range(0,470): umax[y]=umax[y].max()
umax=ni.gaussian_filter1d(umax,4,axis=0); um=np.where(X<0,umax[:,:1],umax[:,1:])
t=np.clip(u/np.maximum(um,1),0,1.15); h2=(t**.82)*(Hd[:,None]**2)
fl=soft*soft*(3-2*soft); h2=h2*(1-fl)+h2arm*fl
z0=np.repeat(Zc[:,None],W,1)*(1-fl)+(-2)*fl
bag=((X>62)&(X<122)&(ys>352)&(ys<455)).astype(np.float32); bag=cv2.GaussianBlur(bag,(0,0),4); h2=np.where(M,h2+bag*900,h2)
h2=cv2.GaussianBlur(h2,(0,0),2.5)
# keep outline crisp: outside is negative, growing with distance
D=ni.distance_transform_edt(~M); h2=np.where(M,h2,-D*18); z0=cv2.GaussianBlur(z0.astype(np.float32),(0,0),6)
g=lambda cx,cy,sx,sy:np.exp(-((X-cx)/sx)**2-((ys-cy)/sy)**2)
fr=11*g(4,93,7,9)+5*g(4,82,5,12)+4*g(4,113,20,8)-3*g(-14,80,8,5)-3*g(22,80,8,5)          # nose, brow line, chin, eye sockets
lum=lambda t:(lambda l:np.clip(cv2.GaussianBlur(l,(0,0),1.6)-cv2.GaussianBlur(l,(0,0),9),-28,28))(cv2.cvtColor(t.astype(np.float32),cv2.COLOR_BGR2GRAY))
ff=fr+lum(ft)*.10*M; bb=lum(np.fliplr(bt))*.10*M
hair=np.clip((150-ys)/20,0,1); bb=bb*(1+hair*1.2)
st_=3; Y=np.arange(0,H,st_); XX=np.arange(0,W,st_); Z=np.arange(-84,108,st_)
h2s,z0s,ffs,bbs=[a[np.ix_(Y,XX)] for a in(h2,z0,ff,bb)]
dz=Z[None,None,:]-z0s[...,None]; h=np.sqrt(np.maximum(h2s,1))[...,None]
off=np.where(dz>0,ffs[...,None],bbs[...,None])*np.clip(np.abs(dz)/h,0,1)**2
dzz=np.sign(dz)*np.maximum(np.abs(dz)-off,0); Fv=h2s[...,None]-dzz**2
Fv=np.pad(Fv,1,constant_values=-400); V,Fc,_,_=measure.marching_cubes(Fv,0); V-=1
V=np.c_[V[:,1]*st_-190,V[:,0]*st_,V[:,2]*st_-84]                                           # px: x, y(down), z
lab,n=ni.label(np.ones(1)); 
# light smoothing, then simplify
E=np.r_[Fc[:,[0,1]],Fc[:,[1,2]],Fc[:,[2,0]]]
for w in(.5,-.52,.5,-.52): 
    s=np.zeros_like(V); k=np.zeros(len(V)); np.add.at(s,E[:,0],V[E[:,1]]); np.add.at(k,E[:,0],1); V=V+w*(s/np.maximum(k,1)[:,None]-V)
print('raw',len(V),len(Fc)); V,Fc=fs.simplify(V.astype(np.float32),Fc.astype(np.int64),target_count=12500)
S0=1.80/(812-14); P=np.c_[V[:,0]*S0,(812-V[:,1])*S0,V[:,2]*S0]
fn=np.cross(P[Fc[:,1]]-P[Fc[:,0]],P[Fc[:,2]]-P[Fc[:,0]]); 
vol=(P[Fc[:,0]]*np.cross(P[Fc[:,1]],P[Fc[:,2]])).sum()
if vol<0: Fc=Fc[:,::-1]; fn=-fn
N=np.zeros_like(P); [np.add.at(N,Fc[:,i],fn) for i in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
# skeleton, in the same pixel space
J={'hips':(0,395,0),'spine':(0,345,2),'chest':(0,255,0),'neck':(2,150,-4),'uaL':(92,190,0),'faL':(128,322,0),'haL':(152,425,0),'uaR':(-90,190,0),'faR':(-124,322,0),'haR':(-150,425,0),'thL':(44,420,0),'shL':(56,600,-14),'ftL':(68,762,-16),'thR':(-44,420,0),'shR':(-56,600,-14),'ftR':(-68,762,-16),'bag':(70,352,-4)}
par={'spine':'hips','chest':'spine','neck':'chest','uaL':'chest','faL':'uaL','haL':'faL','uaR':'chest','faR':'uaR','haR':'faR','thL':'hips','shL':'thL','ftL':'shL','thR':'hips','shR':'thR','ftR':'shR','bag':'hips'}
names=list(J); W8=np.zeros((len(V),len(names))); x,y=V[:,0],V[:,1]; I=names.index
S_=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
isarm=np.zeros(len(V))
for s,(sx) in(('L',1),('R',-1)):
    ax=x*sx; a=S_(-13,13,ax-np.interp(y,[150,180,230,300,340,400,480],[98,86,78,76,95,124,132]))*S_(158,186,y+np.clip(ax-85,0,30)*.6)*(y<490)
    f=S_(300,338,y); hnd=S_(410,436,y); W8[:,I('ua'+s)]+=a*(1-f); W8[:,I('fa'+s)]+=a*f*(1-hnd); W8[:,I('ha'+s)]+=a*hnd; isarm+=a
rest=1-np.clip(isarm,0,1)
hd=S_(166,142,y) if False else 1-S_(140,166,y)
ch=(1-S_(285,325,y))*(1-hd); hp=S_(350,392,y); sp=1-hd-ch-hp; sp=np.clip(sp,0,1)
bagv=(x>60)*(y>345)*(y<462)*(x>np.interp(y,[345,462],[62,82]))
leg=S_(405,470,y)*(1-bagv); 
W8[:,I('neck')]+=rest*hd; W8[:,I('chest')]+=rest*ch; W8[:,I('spine')]+=rest*sp; W8[:,I('hips')]+=rest*hp*(1-leg)
side=S_(-10,10,x)*(y<480)+(x>0)*(y>=480)
for s,k in(('L',side),('R',1-side)):
    sh=S_(575,628,y); ft_=S_(742,768,y); W8[:,I('th'+s)]+=rest*hp*leg*k*(1-sh); W8[:,I('sh'+s)]+=rest*hp*leg*k*sh*(1-ft_); W8[:,I('ft'+s)]+=rest*hp*leg*k*ft_
bw=S_(58,74,x)*S_(352,384,y)*(1-S_(448,474,y))*(x>np.interp(y,[345,470],[60,76]))*(1-np.clip(isarm,0,1)); W8*=(1-bw)[:,None]; W8[:,I('bag')]+=bw
W8/=W8.sum(1,keepdims=True); o=np.argsort(-W8,1)[:,:4]; w4=np.take_along_axis(W8,o,1); w4/=w4.sum(1,keepdims=True)
print('mesh',len(P),len(Fc))
b64=lambda a:base64.b64encode(a.tobytes()).decode()
out=dict(n=len(P),pos=b64(np.round(P*16000).astype('<i2')),nor=b64(np.round(N*127).astype('i1')),idx=b64(Fc.astype('<u2')),si=b64(o.astype('u1')),sw=b64(np.round(w4*255).astype('u1')),
 bones=[dict(n=k,p=par.get(k),x=round(J[k][0]*S0,4),y=round((812-J[k][1])*S0,4),z=round(J[k][2]*S0,4)) for k in names],s=S0)
open('../../src/hero-mesh.js','w').write('// Generated by tools/hero: sculpted from the turnaround sheet. Quantised positions, normals and skin weights.\nexport default '+json.dumps(out)+';\n')
tex=np.zeros((820,980,3),np.float32); tex[:,:380]=ft; tex[:,380:760]=bt; tex[:,760:]=st
cv2.imwrite('../../assets/hero.webp',cv2.resize(np.clip(tex,0,255).astype(np.uint8),(1960,1640),interpolation=cv2.INTER_LANCZOS4),[cv2.IMWRITE_WEBP_QUALITY,88])
