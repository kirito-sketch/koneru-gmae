import cv2,numpy as np
from scipy import ndimage as ni
from numba import njit,prange
A='../../assets/'; rng=np.random.default_rng(4); N=1024
props,plants,ruins=[cv2.imread('sheets/'+f+'.png',-1) for f in('props','plants','ruins')]
rgb=lambda i:i[...,:3].astype(np.float32)
@njit(parallel=True)
def worley(N,P,jx,jy,warpx,warpy):
    d1=np.zeros((N,N),np.float32); d2=np.zeros((N,N),np.float32); id=np.zeros((N,N),np.int32)
    for y in prange(N):
        for x in range(N):
            fx=x/N*P+warpx[y,x]; fy=y/N*P+warpy[y,x]; ix=int(np.floor(fx)); iy=int(np.floor(fy)); a=9.;b=9.;k=0
            for j in range(-1,2):
                for i in range(-1,2):
                    cx=(ix+i)%P; cy=(iy+j)%P; dx=ix+i+jx[cy,cx]-fx; dy=iy+j+jy[cy,cx]-fy; d=np.sqrt(dx*dx+dy*dy)
                    if d<a: b=a;a=d;k=cy*P+cx
                    elif d<b: b=d
            d1[y,x]=a;d2[y,x]=b;id[y,x]=k
    return d1,d2,id
def per(P,seed):                       # tileable smooth noise
    P=2**int(round(np.log2(P)))
    g=np.random.default_rng(seed).random((P,P)).astype(np.float32); g=np.pad(g,3,mode='wrap'); s=N//P
    r=cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); return r[3*s:3*s+N,3*s:3*s+N]
def fbm(P,o,seed,g=.5): 
    s=0;a=1;t=0
    for i in range(o):
        if P<<i>256: break
        s=s+a*per(P<<i,seed+i);t+=a;a*=g
    s=s/t; return (s-s.mean())/s.std()
gb=lambda a,s:cv2.GaussianBlur(np.pad(a,64,mode='wrap'),(0,0),s)[64:-64,64:-64]
# palette taken from the prop sheet's stone
st=np.concatenate([rgb(props)[395:430,120:330].reshape(-1,3),rgb(ruins)[720:860,500:680].reshape(-1,3),rgb(props)[740:800,120:200].reshape(-1,3)]); st=st[(st.sum(1)>150)]
_,lb,ce=cv2.kmeans(st,7,None,(3,40,.5),4,cv2.KMEANS_PP_CENTERS); cnt=np.bincount(lb.ravel()); o=np.argsort(ce.sum(1)); print('stone palette rgb',ce[o][:,::-1].round(),cnt[o]); 
ce=ce[o]; pal=ce[(ce[:,2]-ce[:,0])>15].astype(np.float32)
def stone():
    w1,w2=fbm(8,5,1)*.10,fbm(8,5,20)*.10
    j=lambda P,s:np.random.default_rng(s).random((P,P)).astype(np.float32)
    _,_,i1=worley(N,18,j(18,1),j(18,2),w1,w2); a,b,i2=worley(N,44,j(44,3),j(44,4),w1*2.5,w2*2.5); e1,e2,_=worley(N,7,j(7,5),j(7,6),w1*1.6,w2*1.6)
    r=np.random.default_rng(9); c1=pal[r.integers(1,len(pal),18*18)][i1]; c2=pal[r.integers(0,len(pal),44*44)][i2]
    f=1/(1+np.exp(-fbm(6,6,40)*2))[...,None]; lt=pal[len(pal)//2:]; c1=lt[r.integers(0,len(lt),18*18)][i1]; mc=lt.mean(0); c1=mc+(c1-mc)*.55; c2=mc+(c2-mc)*.34; col=c1*(.5-.2*f)+c2*(.5+.2*f); col=np.dstack([gb(col[...,q].astype(np.float32),.9) for q in range(3)]); warm=fbm(4,4,77)[...,None]; col=col*(1+warm*np.array([-.035,-.005,.025]))
    tx=r.uniform(-1,1,(44*44,2)).astype(np.float32)[i2]; yy,xx=np.mgrid[0:N,0:N]/N
    fac=(tx[...,0]*np.sin((xx*44-np.floor(xx*44)-.5)*2)+tx[...,1]*np.sin((yy*44-np.floor(yy*44)-.5)*2))
    grain=fbm(128,2,60); h=.42*fbm(5,6,50)*.5+.10*gb(r.normal(size=44*44).astype(np.float32)[i2],1.6)+.22*gb(r.normal(size=18*18).astype(np.float32)[i1],3)+.05*grain
    pits=np.clip(fbm(64,3,70)-1.75,0,1); pits=gb(pits.astype(np.float32),.8); crack=np.exp(-((e2-e1)/.018)**2)*(fbm(4,4,80)>.55); crack=gb(crack.astype(np.float32),.9)
    h=h-pits*1.3-crack*.9; hp=h-gb(h.astype(np.float32),7)
    col=col*(1+.20*np.clip(hp,-1.2,1.2)+.05*grain)[...,None]; col=col*(1-.55*np.clip(pits*1.4,0,1)-.45*crack)[...,None]
    edge=np.clip(gb(np.clip(-pits*2-crack,-1,0).astype(np.float32),4)*-1,0,1)[...,None]; col=col+edge*18
    return col,h
def save(name,col,h,strength,rough,target=None):
    if target is not None: col=col*(np.array(target[::-1])/col.reshape(-1,3).mean(0))
    h=h.astype(np.float32); gx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength; hn=np.clip((h-h.min())/(h.max()-h.min()),0,1)
    lo,hi=np.percentile(h,[1,99]); hn=np.clip((h-lo)/(hi-lo),0,1); k=1/np.sqrt(1+gx*gx+gy*gy)
    n=np.dstack([hn*255,(gy*k*.5+.5)*255,(-gx*k*.5+.5)*255])     # b=height g=ny r=nx
    q=[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]
    cv2.imwrite(A+name+'.jpg',np.clip(col,0,255).astype(np.uint8),q); cv2.imwrite(A+name+'_n.jpg',np.clip(n,0,255).astype(np.uint8),q)
c,h=stone(); save('stone',c,h,1.5,.8,(186,150,122))
# grass and leaf litter, painted blade by blade so it tiles
def grass():
    c=np.zeros((N,N,3),np.float32); h=np.zeros((N,N),np.float32); d=fbm(4,5,90); base=np.array([38,74,72],np.float32)
    c[:]=base; r=np.random.default_rng(3); P=[(52,128,112),(44,112,92),(70,150,140),(40,96,74),(84,160,164),(60,120,130)]
    for i in range(15000):
        x,y=r.integers(0,N,2); L=r.integers(14,38); a=r.uniform(0,6.28) if r.random()<.5 else -1.57+r.normal()*.6; k=np.array(P[r.integers(0,6)])*r.uniform(.72,1.14)*(1+.10*d[y,x]); z=i/15000
        p=[np.array([x+np.cos(a)*L*t+np.cos(a+1.57)*np.sin(t*2)*L*.14,y+np.sin(a)*L*t+np.sin(a+1.57)*np.sin(t*2)*L*.14]) for t in(0,.35,.7,1)]
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                q=[u+(ox,oy) for u in p]
                if all((u<-4).any() or (u>N+4).any() for u in q): continue
                for s,w in zip(range(3),(4,3,2)):
                    A0,B0=tuple(int(v*8) for v in q[s]),tuple(int(v*8) for v in q[s+1]); cv2.line(c,A0,B0,tuple(map(float,k*(.8+.13*s))),w,cv2.LINE_AA,3); cv2.line(h,A0,B0,float(z+.12*s),w,cv2.LINE_AA,3)
    return c,gb(h,.8)
c,h=grass(); save('grass',c,h,2.0,.9)
def earth():
    j=lambda P,s:np.random.default_rng(s).random((P,P)).astype(np.float32); w=fbm(8,5,5)*.12; a,b,i=worley(N,26,j(26,1),j(26,2),w,-w); r=np.random.default_rng(1); ps=r.random(26*26)[i]; peb=np.clip((.40*ps-a)*7,0,1)*(ps>.62)
    m=fbm(5,6,31); g=fbm(100,2,33); col=np.array([74,112,152],np.float32)*(1+.13*m+.07*g)[...,None]; pc=pal[r.integers(2,len(pal),26*26)][i]; col=col*(1-peb[...,None])+pc*(peb[...,None])*(.8+.3*np.clip(1-a*2,0,1))[...,None]; return col,.25*m+.1*g+gb(peb.astype(np.float32),1.5)*1.2
c,h=earth(); save('earth',c,h,1.6,.9)
def wood():
    y,x=np.mgrid[0:N,0:N]/N; w=fbm(4,4,11)*.012; P=6; k=np.floor(x*P).astype(int); fx=x*P-k; r=np.random.default_rng(2); off=r.random(P)[k]; v=(y+off)%1
    st=per(256,12)[:, :]; g=cv2.resize(np.random.default_rng(6).random((8,512)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC); g=gb(g,1.0); rings=np.sin((x*P*9+w*90+np.sin(v*6.28+off*9)*.8+fbm(3,3,14)*.6)*3.1)
    h=.5*rings*.5+1.6*(g-.5)+.1*st; gap=np.exp(-(np.minimum(fx,1-fx)/.018)**2); col=np.array([52,84,122],np.float32)*(1+.10*rings+.55*(g-.5)+.10*(r.random(P)[k]-.5))[...,None]*(1-.8*gap)[...,None]; return col,h-gap*3
c,h=wood(); save('wood',c,h,1.2,.8)
def bark():
    y,x=np.mgrid[0:N,0:N]/N; w=fbm(4,5,21)*.05; g=cv2.resize(np.random.default_rng(8).random((16,128)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC); g=gb(g,2); r1=np.abs(np.sin((x+w)*np.pi*14)); r2=np.abs(np.sin((x-w*.8+y*.0)*np.pi*30+3*g)); f=fbm(16,4,23)
    h=.8*r1**.7+.35*r2+.35*f+1.1*(g-.5); hn=gb(h.astype(np.float32),1.2); m=(hn-hn.mean())/hn.std(); col=np.array([72,108,146],np.float32)*(1+.20*np.clip(m,-2.2,1.6)+.05*fbm(4,3,25))[...,None]; return col,hn
c,h=bark(); save('bark',c,h,1.5,.8)

# ---- carvings lifted from the sheets ----
T=512; tiles=[]; hs=[]
def lift(img,quad,flat=False,sym=False,rad=2.2):
    H=cv2.getPerspectiveTransform(np.float32(quad),np.float32([[0,0],[T,0],[T,T],[0,T]])); c=cv2.warpPerspective(rgb(img),H,(T,T),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); c=np.clip(c,0,255)
    l=cv2.cvtColor(c/255,cv2.COLOR_BGR2GRAY); l=cv2.bilateralFilter(l,9,.08,6)
    if sym:
        z=cv2.GaussianBlur(l,(0,0),2.4); t,_=cv2.threshold((z*255).astype(np.uint8),0,255,cv2.THRESH_OTSU); m=z>t/255; m=ni.binary_opening(m,iterations=5); lb,n=ni.label(m); s=ni.sum(m,lb,range(1,n+1)); ok=np.zeros(n+1,bool); ok[1:]=s>1100
        for i in range(1,n+1):                                    # drop anything touching the frame
            yy,xx=np.nonzero(lb==i); 
            if yy.min()<4 or yy.max()>T-3 or xx.min()<3 or xx.max()>T-3: ok[i]=False
        m=ok[lb]; m[:int(T*.21),int(T*.80):]=0; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),3.5); h=np.clip((m-.28)/.5,0,1); h=h*h*(3-2*h); h=h*.86+.14*np.clip((l-cv2.GaussianBlur(l,(0,0),12))*5+.5,0,1)*h
        core=(m>.5).astype(np.float32); bg=c.copy(); 
        idx=ni.distance_transform_edt(m>.02,return_distances=False,return_indices=True); bg=cv2.GaussianBlur(c[idx[0],idx[1]],(0,0),2); k=np.clip(m*1.3,0,1)[...,None]; fr=cv2.GaussianBlur(c,(0,0),1.2); c=bg*(1-k)+np.maximum(fr,118*np.array([.62,.82,1.15]))*k
    else:
        z=l-cv2.GaussianBlur(l,(0,0),60); h=np.clip(z/.36+.5,0,1); h=cv2.GaussianBlur(h,(0,0),rad); h=(h-h.min())/(h.max()-h.min())
    return c,h
for i,x0 in enumerate((66,487,901)):
    c,h=lift(props,[(x0+88,168),(x0+232,168),(x0+232,286),(x0+88,286)],sym=True); tiles.append(c); hs.append(h)
# sun, drawn to sit with the other three
m=np.zeros((T*2,T*2),np.uint8); C=T
cv2.circle(m,(C,C),150,255,-1)
for i in range(12):
    a=i*np.pi/6; L=400 if i%2==0 else 330; p=[(C+np.cos(a+d)*rr,C+np.sin(a+d)*rr) for d,rr in((-.17,185),(0,L),(.17,185))]; cv2.fillPoly(m,[np.int32(p)],255,cv2.LINE_AA)
cv2.circle(m,(C,C),104,0,16,cv2.LINE_AA); m=cv2.resize(m,(T,T),interpolation=cv2.INTER_AREA)/255.; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),3); h=np.clip((m-.2)/.6,0,1); h=h*h*(3-2*h); lig=tiles[0][hs[0]>.7].mean(0); idx=np.random.default_rng(1)
c=cv2.resize(cv2.imread(A+'stone.jpg')[:512,:512],(T,T)).astype(np.float32); c=c/c.mean((0,1)); c=c*(tiles[2][hs[2]<.05].mean(0)*(1-h[...,None])+lig*h[...,None]); tiles.append(c); hs.append(h)
R=lambda *q:[(1290+a/3,320+(b-420)/3) for a,b in q]
c,h=lift(ruins,R((106,574),(418,500),(418,706),(106,800))); tiles.append(c); hs.append(h)                              # elephant panel
R2=lambda *q:[(120+(a-540)/3,310+(b-420)/3) for a,b in q]
c,h=lift(ruins,R2((712,428),(846,418),(848,560),(712,600))); tiles.append(c); hs.append(h)                              # rosette
c,h=lift(ruins,R2((708,645),(846,620),(850,808),(708,842))); tiles.append(c); hs.append(h)                              # beast panel
a=[np.hstack(tiles[:4]),np.hstack(tiles[4:7]+[tiles[5]])]; b=[np.hstack(hs[:4]),np.hstack(hs[4:7]+[hs[5]])]
col=np.vstack(a); hh=np.vstack(b); cv2.imwrite(A+'carvings.webp',np.clip(col,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(A+'carvings_h.webp',np.clip(hh*255,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])


# ---- plants, cut out cleanly ----
def cut(img,box,scale,keep=None):
    x0,y0,x1,y1=box; p=img[y0:y1,x0:x1]; a=(p[...,3]>200); a=ni.binary_opening(a); c=rgb(p)
    if keep is not None: a&=keep(c)
    l,n=ni.label(a); s=ni.sum(a,l,range(1,n+1)); a=np.isin(l,1+np.flatnonzero(s>60)); core=ni.binary_erosion(a,iterations=2); idx=ni.distance_transform_edt(~core,return_distances=False,return_indices=True); c=c[idx[0],idx[1]]
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.8); a=np.clip((a-.45)/.4,0,1); f=lambda i,k:cv2.resize(i,None,fx=scale,fy=scale,interpolation=k); return np.dstack([np.clip(f(c,cv2.INTER_LANCZOS4),0,255),np.clip(f(a,cv2.INTER_CUBIC),0,1)*255])
AT=np.zeros((1024,2048,4),np.float32); AT[...,:3]=(40,90,70); boxes={}
def put(n,im,x,y): h,w=im.shape[:2]; print(n,w,h); AT[y:y+h,x:x+w]=im; boxes[n]=[x,y,w,h]
put('bush',cut(plants,(947,184,1378,461),1.6),4,4); put('palm',cut(plants,(583,41,921,474),1.45),704,4); put('reeds',cut(plants,(908,520,1180,832),1.5),1204,4)
green=lambda c:(c[...,1]>c[...,2]*1.02)&(c[...,1]>c[...,0]*1.1)
put('canopy',cut(plants,(13,9,262,190),1.6,green),1620,4); put('canopy2',cut(plants,(262,9,538,170),1.5,green),1620,310); put('sprig',cut(plants,(1000,360,1130,445),2.2,green),1620,570)
put('vine',cut(plants,(1545,140,1625,484),1.45),1450,480); put('fern',cut(plants,(1050,184,1180,320),2.0,green),4,470)
put('tuft',cut(plants,(255,455,325,499),3,green),300,480)
# one good leaf, turned upright
Q=np.float32([(55,110),(75,165),(110,210),(165,262),(230,305),(300,345),(365,365),(385,300),(385,235),(372,170),(340,115),(290,75),(235,52),(185,48),(165,75),(160,100),(172,132),(130,100),(90,92),(60,95)])/4+(1180,290)
big=cv2.resize(rgb(plants)[280:400,1170:1310],None,fx=6,fy=6,interpolation=cv2.INTER_LANCZOS4); q=(Q-(1170,280))*6; m=np.zeros(big.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(q)],255,cv2.LINE_AA); n0=q[16]; t0=q[6]; ang=np.degrees(np.arctan2(t0[1]-n0[1],t0[0]-n0[0])); s=300/np.hypot(*(t0-n0)); Mx=cv2.getRotationMatrix2D(tuple(map(float,n0)),ang-90,s); Mx[:,2]+=np.array([192,70])-n0
core=ni.binary_erosion(m>128,iterations=6); idx=ni.distance_transform_edt(~core,return_distances=False,return_indices=True); big=big[idx[0],idx[1]]; lf=np.dstack([cv2.warpAffine(np.clip(big,0,255).astype(np.uint8),Mx,(384,384),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),cv2.warpAffine(m,Mx,(384,384))]).astype(np.float32); put('leaf',lf,560,630)
# fill transparent areas with nearest leaf colour so distant mip levels stay green
al=AT[...,3]>128; idx=ni.distance_transform_edt(~al,return_distances=False,return_indices=True); AT[...,:3]=AT[...,:3][idx[0],idx[1]]
cv2.imwrite(A+'plants.webp',np.clip(AT,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); k=AT[...,3:]/255; 
print(boxes)
# journal and page for the interface
for n,bx in(('journal',(1304,505,1600,844)),('page',(1520,650,1757,844))):
    im=cut(props,bx,1.2); 
    cv2.imwrite(A+n+'.webp',np.clip(im,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])

