"""One-off: applies the clean "LUX" look to new.html (visual layer only). Safe to run again: it replaces the LUX block."""
import re, base64, colorsys, io, sys
from PIL import Image
O='lux/'
s=open('new.html',encoding='utf8').read()
# 1. purple left over from older designs -> the navy family (CSS blocks only)
def shift(m):
    h=m.group(1); full=h if len(h)==6 else ''.join(c*2 for c in h)
    r,g,b=[int(full[i:i+2],16)/255 for i in (0,2,4)]; H,L,S=colorsys.rgb_to_hls(r,g,b); d=H*360
    if 236<=d<=290 and S>.12:
        r,g,b=colorsys.hls_to_rgb(226/360,L,min(S,.62)); return '#'+''.join('%02x'%round(x*255) for x in (r,g,b))
    return m.group(0)
HEX=re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])')
def css(t): return HEX.sub(shift,t)
if '/* LUXCSS-BEGIN' not in s:
    cut=s.index('<header class="app-header">'); head=s[:cut]
    head=re.sub(r'(<style>)(.*?)(</style>)',lambda m:m.group(1)+css(m.group(2))+m.group(3),head,flags=re.S); s=head+s[cut:]
    b=open('supabase/build_sb.py',encoding='utf8').read(); i=b.index("css='''"); j=b.index("'''",i+8); b=b[:i]+css(b[i:j])+b[j:]; open('supabase/build_sb.py','w',encoding='utf8').write(b)
# 2. pictures, cropped to their content
def pic(n,w,q=82):
    a=Image.open(O+n+'.webp').convert('RGBA'); bb=a.getchannel('A').point(lambda v:255*(v>2)).getbbox(); a=a.crop(bb); a=a.resize((w,round(a.height*w/a.width)),Image.LANCZOS)
    f=io.BytesIO(); a.save(f,'WEBP',quality=q,method=6); print(n,a.size,len(f.getvalue())); open('../art/im_'+n+'.webp','wb').write(f.getvalue()); return 'url(art/im_'+n+'.webp)' # a file, not base64: NetFree sends embedded pictures for checking only if the user ticked it in his settings
V=''.join(f'  --im-{k}: {pic(k,w)};\n' for k,w in (('hero',1000),('reading',520),('writing',480),('games',440),('path',480)))
body=open('lux.css',encoding='utf8').read().replace('/*PICS*/',V)
new='/* LUXCSS-BEGIN: the clean look - white, one deep navy, a touch of gold, 3D objects (visual layer only). Edit src/lux.css and run lux_apply.py */\n'+body+'\n/* LUXCSS-END */\n'
if '/* LUXCSS-BEGIN' in s: s=re.sub(r'/\* LUXCSS-BEGIN.*?/\* LUXCSS-END \*/\n',lambda m:new,s,flags=re.S)
else:
    k=s.rindex('</style>',0,s.index('<header class="app-header">')); s=s[:k]+new+s[k:]
# 3. fonts
s=s.replace('family=Fredoka:wght@500;600;700&','family=Fredoka:wght@400;500;600;700&family=Assistant:wght@400;600;700&',1) if 'family=Assistant' not in s else s
open('new.html','w',encoding='utf8').write(s)
