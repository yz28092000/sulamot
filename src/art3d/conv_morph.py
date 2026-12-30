import glob,os
from PIL import Image
A='/home/claude/sulamot/art/'
for f in glob.glob('/home/claude/studio/gm/mo/*.png'):
    n=os.path.basename(f)[:-4];a=Image.open(f)
    if n[:2]=='c_':a=a.convert('RGB')
    else:
        a=a.convert('RGBA')
        if not n.startswith('msh'):a=a.crop(a.getbbox())
    a.save(A+n+'.webp',quality=86,method=6);print(n,a.size,os.path.getsize(A+n+'.webp')//1024)
