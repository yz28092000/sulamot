"""The two small pictures on the entrance cards (learners, teachers), drawn in code. Writes DOORART into new.html (block DOORART). Run: python3 lux/door_svg.py [--write]"""
import sys,re
AV=sys.argv;sys.argv=AV[:1]
from hero_svg import glyph
sys.argv=AV
def grad(i,c,x2=0,y2=1):return f'<linearGradient id="da{i}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{k}"/>' for o,k in c)+'</linearGradient>'
BL='<filter id="da{0}" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>'
def wrap(d,o):return '<svg viewBox="0 0 220 170" aria-hidden="true" focusable="false"><defs>'+d+'</defs>'+o+'</svg>'
def cube(x,y,s,ch,f0,f1,top,side,lc):
    k=s*.2;g=glyph(ch,x+s*.27,y+s*.24,x+s*.73,y+s*.77)
    return f'<path d="M{x+6} {y+4} L{x+k} {y-k+2} Q{x+k+3} {y-k} {x+k+8} {y-k} H{x+s+k-6} Q{x+s+k} {y-k} {x+s+k} {y-k+7} V{y+s-k-6} Q{x+s+k} {y+s-k-2} {x+s+k-3} {y+s-k+1} L{x+s-4} {y+s-5} Z" fill="{side}"/><path d="M{x+6} {y+5} L{x+k} {y-k+2} Q{x+k+3} {y-k} {x+k+8} {y-k} H{x+s+k-6} L{x+s-3} {y+5}Z" fill="{top}"/><rect x="{x}" y="{y}" width="{s}" height="{s}" rx="{s*.17:.1f}" fill="url(#da{f0})"/><path d="{g}" fill="{lc}" stroke="{lc}" stroke-width="3" stroke-linejoin="round"/>'
# learners: a book, two letter cubes and a pencil
stu=wrap(BL.format('sb')+grad('s1',[(0,'#3C4F94'),(1,'#22306A')])+grad('s2',[(0,'#C5DAFF'),(1,'#93B4EF')])+grad('s3',[(0,'#F07B5E'),(1,'#D9503A')]),
 '<ellipse cx="116" cy="152" rx="92" ry="9" fill="#8A5A10" opacity=".28" filter="url(#dasb)"/>'
 '<g><path d="M28 124 Q28 118 34 118 H186 Q192 118 192 124 V144 Q192 150 186 150 H34 Q28 150 28 144Z" fill="#B93A24"/><path d="M36 124 H188 V144 H36 Q31 144 31 134 Q31 124 36 124Z" fill="#FFFDF6"/><path d="M40 129 H186 M40 134 H186 M40 139 H186" stroke="#D8D2C6" stroke-width="1.6"/><path d="M28 124 Q28 116 36 116 H188 Q192 116 192 119 Q192 122 188 122 H38 Q33 122 33 134 Q33 146 38 146 H188 Q192 146 192 148 Q192 151 188 151 H38 Q28 151 28 134Z" fill="url(#das3)"/></g>'
 +cube(56,54,60,'א','s1','s1','#5A6DB2','#18224F','#FFFFFF')+cube(130,66,48,'ב','s2','s2','#E1ECFF','#7C9FE0','#1B2A63')
 +'<g transform="rotate(24 34 80)"><rect x="26" y="34" width="16" height="70" fill="#F2BC58"/><rect x="26" y="34" width="5.500" height="70" fill="#FFD98F"/><rect x="36.500" y="34" width="5.500" height="70" fill="#D9982B"/><path d="M26 104 H42 L34 121Z" fill="#F7DDB5"/><path d="M31 114.500 H37 L34 121Z" fill="#22306A"/><rect x="26" y="28" width="16" height="7" fill="#D9DEE8"/><rect x="26" y="18" width="16" height="12" rx="5" fill="#F29AAE"/></g>')
# teachers: a clipboard with rising bars, and a tick
tea=wrap(BL.format('tb')+grad('t1',[(0,'#3C4F94'),(1,'#1F2C62')])+grad('t2',[(0,'#FFFFFF'),(1,'#F1F4FC')])+grad('t3',[(0,'#4CC79B'),(1,'#22906A')])+grad('t4',[(0,'#FFDB92'),(1,'#DB9A2C')]),
 '<ellipse cx="112" cy="154" rx="84" ry="8" fill="#27408F" opacity=".3" filter="url(#datb)"/>'
 '<g transform="rotate(-5 110 90)"><rect x="54" y="20" width="112" height="132" rx="16" fill="#131C45"/><rect x="50" y="17" width="112" height="132" rx="16" fill="url(#dat1)"/><rect x="61" y="33" width="90" height="105" rx="8" fill="url(#dat2)"/><rect x="82" y="8" width="48" height="20" rx="8" fill="#B77A1C"/><rect x="82" y="6" width="48" height="19" rx="8" fill="url(#dat4)"/><circle cx="106" cy="15" r="4" fill="#8A5A10"/>'
 '<path d="M72 48 H118 M72 58 H104" stroke="#B9C6E8" stroke-width="5" stroke-linecap="round"/><rect x="72" y="104" width="14" height="22" rx="4" fill="#A9C3F2"/><rect x="92" y="90" width="14" height="36" rx="4" fill="#5E86DB"/><rect x="112" y="74" width="14" height="52" rx="4" fill="#2F57B4"/><rect x="132" y="60" width="12" height="66" rx="4" fill="url(#dat4)"/></g>'
 '<circle cx="168" cy="120" r="27" fill="#17694D"/><circle cx="166" cy="117" r="27" fill="url(#dat3)"/><path d="M153 118 L163 128 L180 107" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
if __name__=='__main__':
    open('/tmp/hs/d.html','w',encoding='utf8').write('<meta charset=utf8><body style="margin:20px;background:#fff"><div style="width:440px;display:inline-block;background:#FFE9B8">'+stu+'</div><div style="width:440px;display:inline-block;background:#CFDEFB">'+tea+'</div>');print(len(stu),len(tea))
    if '--write' in sys.argv:
        q=lambda s:s.replace("'","\\'");s=open('new.html',encoding='utf8').read();assert s.count('/* DOORART-BEGIN')==1
        s=re.sub(r'/\* DOORART-BEGIN.*?/\* DOORART-END \*/',lambda m:"/* DOORART-BEGIN: made by lux/door_svg.py */\nvar DOORART = { stu: '"+q(stu)+"', tea: '"+q(tea)+"' };\n/* DOORART-END */",s,flags=re.S);open('new.html','w',encoding='utf8').write(s)
