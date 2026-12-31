from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve
A=np.asarray(Image.open('s88.0.png').convert('RGB')).astype(float).copy(); C=Image.open('s92.0.png').convert('RGB'); Bi=Image.open('s112.0.png').convert('RGB')
def fill(a,x0,y0,x1,y1,vert=0):
    x1=min(x1,1280);y1=min(y1,720); reg=a[y0:y1,x0:x1].copy(); h,w=reg.shape[:2]
    L=a[y0:y1,x0-1] if x0>0 else None; R=a[y0:y1,x1] if x1<1280 else None; T=a[y0-1,x0:x1] if y0>0 else None; Bt=a[y1,x0:x1] if y1<720 else None
    u=np.linspace(0,1,w)[None,:,None]; v=np.linspace(0,1,h)[:,None,None]
    H=None if L is None and R is None else (L[:,None]*(1-u)+R[:,None]*u if L is not None and R is not None else np.repeat((L if L is not None else R)[:,None],w,1))
    Vv=None if T is None and Bt is None else (T[None]*(1-v)+Bt[None]*v if T is not None and Bt is not None else np.repeat((T if T is not None else Bt)[None],h,0))
    if vert or H is None: a[y0:y1,x0:x1]=Vv; return
    reg=H if Vv is None else (H+Vv)/2
    for _ in range(6000):
        p=np.pad(reg,((1,1),(1,1),(0,0)),'edge')
        # neighbours from the real picture outside the hole
        if y0>0: p[0,1:-1]=a[y0-1,x0:x1]
        if y1<720: p[-1,1:-1]=a[y1,x0:x1]
        if x0>0: p[1:-1,0]=a[y0:y1,x0-1]
        if x1<1280: p[1:-1,-1]=a[y0:y1,x1]
        reg=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4
    a[y0:y1,x0:x1]=reg
sm=np.asarray(Image.fromarray(A.astype('uint8')).filter(ImageFilter.GaussianBlur(1))).astype(float)
fill(A,1215,0,1280,75); fill(A,0,600,68,705); fill(A,1098,662,1162,720); fill(A,1176,98,1220,284,1)
Image.fromarray(A.round().astype('uint8')).save('site/plate.png')
def spr(im,cx,cy,r,n):
    s=4; R=r+1; box=(cx-R-1,cy-R-1,cx+R+1,cy+R+1); d=int(2*(R+1)); c=im.crop([int(round(v)) for v in box]).convert('RGBA'); m=Image.new('L',(c.width*s,c.height*s),0); ImageDraw.Draw(m).ellipse([(c.width/2-r)*s,(c.height/2-r)*s,(c.width/2+r)*s,(c.height/2+r)*s],fill=255); c.putalpha(m.resize(c.size,Image.LANCZOS)); c.save('site/'+n); print(n,c.size)
spr(Bi,1252,34,18.6,'navy.png'); spr(Bi,1133.5,696.5,15,'gold.png')
a=np.asarray(C).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; m=(b-r>60); m[:,64:]=0; m[:600]=0; ys,xs=np.where(m); print('blue92',xs.min(),xs.max(),ys.min(),ys.max()); spr(C,29.5,657.5,29,'blue.png')
