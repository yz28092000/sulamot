import glob,os,sys
from PIL import Image
A='/home/claude/sulamot/art/';keep={'cloud'}
D=sys.argv[1]
def sv(a,n,q):a.save(A+n+'.webp',quality=q,method=6)
G=[Image.open(f'{D}/gt{k}.png') for k in(0,1,2,3,4,5)]+[Image.open(f'{D}/gts.png'),Image.open(f'{D}/gta.png')]
bb=[f(b.getbbox()[i] for b in G) for i,f in enumerate((min,min,max,max))]
for f in glob.glob(D+'/*.png'):
    n=os.path.basename(f)[:-4];a=Image.open(f).convert('RGBA')
    if n=='htop' or n.startswith('car_y') and 0:continue
    if n.startswith('gt'):a=a.crop(bb)
    elif n.startswith(('er_',)) or n=='bgcave':a=a.convert('RGB')
    elif n.startswith(('bg','eo','erd','ba','fl0','fl1','fl2','fl3','fl4','fl5','fsd','fsp','planet','sn','lk')):pass
    else:a=a.crop(a.getbbox())
    sv(a,n,80 if a.width>900 else 86)
for f in glob.glob('/home/claude/studio/gm/out/c_*.png'):
    n=os.path.basename(f)[:-4];a=Image.open(f).convert('RGB');sv(a,n,84)
print(sum(os.path.getsize(f) for f in glob.glob(A+'*'))//1024,'KB',len(glob.glob(A+'*')))
