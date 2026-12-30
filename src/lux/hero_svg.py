"""The hero picture (steps, letters, book, ladder, star) as a drawing in code. Writes heroSvg() into new.html (block HEROSVG). Run: python3 lux/hero_svg.py (needs fonttools and rubik7.ttf for the letters)"""
import math,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F=TTFont(sys.argv[1] if len(sys.argv)>1 else '/home/claude/studio/fonts/rubik7.ttf');GS=F.getGlyphSet();CM=F.getBestCmap()
def glyph(ch,x0,y0,x1,y1):
    g=GS[CM[ord(ch)]];b=BoundsPen(GS);g.draw(b);a,c,d,e=b.bounds;sx=(x1-x0)/(d-a);sy=(y1-y0)/(e-c)
    p=SVGPathPen(GS,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'));g.draw(TransformPen(p,(sx,0,0,-sy,x0-a*sx,y1+c*sy)));return p.getCommands()
D=[];O=[]
def lg(i,stops,x2=1,y2=0,x1=0,y1=0,extra=''):D.append(f'<linearGradient id="hs{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"{extra}>'+''.join(f'<stop offset="{o}" stop-color="{c}"'+(f' stop-opacity="{a[0]}"' if a else '')+'/>' for o,c,*a in stops)+'</linearGradient>')
def rg(i,stops,cx=.5,cy=.5,r=.5,extra=''):D.append(f'<radialGradient id="hs{i}" cx="{cx}" cy="{cy}" r="{r}"{extra}>'+''.join(f'<stop offset="{o}" stop-color="{c}"'+(f' stop-opacity="{a[0]}"' if a else '')+'/>' for o,c,*a in stops)+'</radialGradient>')
blur=lambda i,s:D.append(f'<filter id="hs{i}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{s}"/></filter>')
blur('b1',18);blur('b2',7);blur('b3',3)
rg('fl',[(0,'#B9C6E4',.55),(.6,'#C6D1EA',.28),(1,'#D6DEF1',0)])
lg('cy',[(0,'#E3DFD8'),(.08,'#F3EFE8'),(.3,'#FEFCF7'),(.62,'#FBF7EF'),(.9,'#F0EAE0'),(1,'#DDD7CE')])
lg('cs',[(0,'#fff',0),(.55,'#E9DFD0',.0),(1,'#CFC7C0',.55)],0,1)
lg('ct',[(0,'#FFFFFF'),(1,'#F3EEE6')],.6,1)
rg('nv',[(0,'#6E7DB8'),(.16,'#35457F'),(.55,'#25336B'),(1,'#131C45')],.36,.34,.72)
rg('sk',[(0,'#E6EFFF'),(.25,'#B5CCF5'),(.7,'#8FB0EC'),(1,'#6C8FD2')],.36,.34,.75)
rg('gd',[(0,'#FFE6A6'),(.25,'#EDB64B'),(.7,'#D69A2B'),(1,'#A46C14')],.36,.34,.75)
# floor
O.append('<ellipse cx="780" cy="690" rx="740" ry="135" fill="url(#hsfl)"/>')
S=[(242,476,262,604,36),(472,703,344,606,33),(688,924,430,640,33),(922,1152,506,622,33),(1142,1382,598,636,38)]
O.append('<g filter="url(#hsb1)" fill="#8E9CC4" opacity=".42">'+''.join(f'<ellipse cx="{(a+b)/2+26}" cy="{bt+22}" rx="{(b-a)/2+18}" ry="38"/>' for a,b,t,bt,r in S)+'</g>')
O.append('<ellipse cx="135" cy="604" rx="85" ry="9" fill="#8E9CC4" opacity=".4" filter="url(#hsb2)"/>')
def cylr(a,b,t,bt,r):
    w=(b-a)/2;k=20;c=(a+b)/2;rb=r+4
    side=f'M{a} {t+k} Q{a} {t} {a+16} {t-r*.45:.0f} L{b-16} {t-r*.45:.0f} Q{b} {t} {b} {t+k} V{bt} A{w} {rb} 0 0 1 {a} {bt}Z'
    O.append(f'<ellipse cx="{c}" cy="{bt+3}" rx="{w}" ry="{rb}" fill="#59648C" opacity=".55" filter="url(#hsb3)"/><path d="{side}" fill="url(#hscy)"/><path d="{side}" fill="url(#hscs)"/><ellipse cx="{c}" cy="{t}" rx="{w-3}" ry="{r}" fill="#FAF6EF"/><ellipse cx="{c}" cy="{t-2}" rx="{w-14}" ry="{r-6}" fill="url(#hsct)"/>')
O.append('')
for k,s in enumerate(S):
    cylr(*s)
    if k<4:
        n=S[k+1];O.append(f'<rect x="{s[1]-26}" y="{n[2]-6}" width="24" height="{min(s[3],n[3])-n[2]+24}" fill="#8C84A0" opacity=".2" filter="url(#hsb2)"/>')
# warm light under the star, the ball
O.append('<ellipse cx="352" cy="256" rx="62" ry="14" fill="#F3D9B4" opacity=".55" filter="url(#hsb2)"/>')
def ball(x,y,r,g,sh=1):
    if sh:O.append(f'<ellipse cx="{x+r*.55:.0f}" cy="{y+r*.86:.0f}" rx="{r*1.25:.0f}" ry="{r*.34:.0f}" fill="#7686B4" opacity=".45" filter="url(#hsb2)"/>')
    O.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#hs{g})"/><ellipse cx="{x-r*.32:.1f}" cy="{y-r*.28:.1f}" rx="{r*.15:.1f}" ry="{r*.13:.1f}" fill="#fff" opacity=".8" filter="url(#hsb3)"/>')
O.append('<ellipse cx="592" cy="326" rx="46" ry="9" fill="#4A4660" opacity=".5" filter="url(#hsb3)"/>')
O.append('<g class="hs-m" style="--d:.75s">');ball(585,255,72,'nv',0);O.append('<path d="M618 200 Q640 212 644 238" fill="none" stroke="#E8EEFF" stroke-width="7" stroke-linecap="round" opacity=".75" filter="url(#hsb3)"/></g>')
# star
def star(cx,cy,R,q=.56,rot=0):return 'M'+'L'.join(f'{cx+(R if i%2==0 else R*q)*math.sin(math.pi*i/5+rot):.1f} {cy-(R if i%2==0 else R*q)*math.cos(math.pi*i/5+rot):.1f}' for i in range(10))+'Z'
s0=star(354,118,92);s1=star(354,118,80)
O.append(f'<g class="hs-s"><g stroke-linejoin="round"><path d="{s0}" fill="#A86F16" stroke="#A86F16" stroke-width="42" transform="translate(4 5)"/><path d="{s0}" fill="#E3A93C" stroke="#E3A93C" stroke-width="40"/><path d="{s0}" fill="none" stroke="#FFE3A0" stroke-width="30" transform="translate(-2 -3)"/><path d="{s0}" fill="none" stroke="#D99C2E" stroke-width="26" transform="translate(1 2)"/><path d="{s1}" fill="#DFAA42" stroke="#DFAA42" stroke-width="30"/></g><ellipse cx="335" cy="92" rx="62" ry="46" fill="#F3CB74" opacity=".4" filter="url(#hsb1)"/></g>')
# letters: a stack of copies from the back to the front
def let(ch,box,dx,dy,front,side0,side1,hi,dl,rd=12):
    p=glyph(ch,*[v+o for v,o in zip(box,(rd/2,rd/2,-rd/2,-rd/2))]);n=12;x0,y0,x1,y1=box
    O.append(f'<ellipse cx="{(x0+x1)/2+12:.0f}" cy="{y1-1}" rx="{(x1-x0)*.56:.0f}" ry="8" fill="#6A6480" opacity=".5" filter="url(#hsb3)"/>')
    D.append(f'<path id="hsg{ord(ch)}" d="{p}" stroke-width="{rd}" stroke-linejoin="round"/>');u=f'<use href="#hsg{ord(ch)}"'
    mix=lambda a,b,t:'#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in(1,3,5))
    O.append(f'<g class="hs-m" style="--d:{dl}s">'+''.join(u+f' x="{dx*(1-i/n):.1f}" y="{dy*(1-i/n):.1f}" fill="{(c:=mix(side0,side1,i/n))}" stroke="{c}"/>' for i in range(n))+u+f' fill="{hi}" stroke="{hi}"/>'+u+f' x="1.500" y="2" fill="{front}" stroke="{front}"/></g>')
let('ג',(752,292,836,428),20,-15,'#DDA63C','#B97E1F','#EBC06A','#FBDB95',.5)
let('ב',(972,382,1092,509),2,-21,'#A5C1F2','#B9D0F8','#C9DBFB','#DCE8FF',.25)
let('א',(1196,474,1322,606),8,-22,'#2A3871','#4A5A98','#55659F','#7383BD',0)
# ladder
def rail(x0,y0,x1,y1):O.append(f'<path d="M{x0} {y0}L{x1} {y1}" stroke="#B07214" stroke-width="16"/><path d="M{x0-1} {y0}L{x1-1} {y1}" stroke="#E9AC3C" stroke-width="12"/><path d="M{x0-3} {y0}L{x1-3} {y1}" stroke="#FFD98F" stroke-width="4"/>')
O.append('<g fill="none" stroke-linecap="round">')
for i in range(8):
    y=130+i*61.5;xl=157-(y-92)*93/502;xr=262-(y+22-118)*94/490;O.append(f'<path d="M{xl:.0f} {y:.0f}L{xr:.0f} {y+22:.0f}" stroke="#B87A18" stroke-width="13"/><path d="M{xl:.0f} {y-1:.0f}L{xr:.0f} {y+21:.0f}" stroke="#E6A93A" stroke-width="9"/><path d="M{xl+16:.0f} {y+1:.0f}L{xr-14:.0f} {y+16:.0f}" stroke="#FFE0A0" stroke-width="3"/>')
rail(157,93,64,592);rail(262,120,168,607);O.append('</g>')
# book
O.append('<path d="M650 772 L1040 762 L1010 700 L640 700Z" fill="#6F7DAA" opacity=".5" filter="url(#hsb2)"/>')
O.append('<path d="M642 684 Q641 677 649 677 L984 677 Q990 677 992 683 L1010 744 L1010 753 Q1010 756 1004 756 L660 766 Q654 766 653 760Z" fill="#18224F"/><path d="M642 684 Q641 677 649 677 L984 677 Q990 677 992 683 L1009 740 Q1010 746 1003 746 L660 755 Q654 755 653 750Z" fill="#2A3871"/>')
lg('pl',[(0,'#EFEAE1'),(.45,'#FFFEFA'),(.85,'#F6F1E8'),(1,'#CFC7BC')]);lg('pr',[(0,'#D3CBC0'),(.14,'#FBF8F1'),(.6,'#FFFEFA'),(1,'#EDE7DD')])
N=8
def edge(side,i):
    y=i*7.2
    return (f'M{672+i*1.2:.1f} {697+y*.92:.1f} C712 {668+y:.1f} 800 {640+y*1.05:.1f} 833 {690+y:.1f}' if side=='l' else f'M838 {690+y:.1f} C872 {640+y*1.05:.1f} 940 {662+y:.1f} {992-i*1.1:.1f} {698+y*.88:.1f}')
O.append(f'<path d="{edge("l",0)} L833 744 C800 726 720 732 681 748Z" fill="#F4EFE6"/><path d="{edge("r",0)} L984 742 C940 728 872 728 838 744Z" fill="#F4EFE6"/>')
O.append('<g fill="none" stroke="#B9B2A8" stroke-width="2">'+''.join(f'<path d="{edge(s,i)}"/>' for s in 'lr' for i in range(1,N))+'</g><g fill="none" stroke="#fff" stroke-width="2.500">'+''.join(f'<path d="{edge(s,i)}" transform="translate(0 2.500)"/>' for s in 'lr' for i in range(0,N))+'</g>')
O.append('<path d="M657 640 C700 610 752 582 794 585 C812 588 819 602 822 626 L833 690 C800 640 712 668 672 697Z" fill="url(#hspl)"/><path d="M818 606 C824 586 846 578 868 583 C915 594 965 646 993 690 L992 698 C940 662 872 640 838 690 L822 626Z" fill="url(#hspr)"/><path d="M820 604 L835 692 L835 744" fill="none" stroke="#5D5566" stroke-width="3.500" opacity=".75"/>')
O.append('<path d="M832 603 C862 582 912 602 950 636" fill="none" stroke="#DDA63C" stroke-width="8" stroke-linecap="round"/><g fill="none" stroke="#B4C3E8" stroke-width="3" stroke-linecap="round">'+''.join(f'<path d="M{834+i*2.3:.0f} {612+i*9.5:.0f} C{868+i*3} {592+i*9.3:.0f} {915+i*3} {612+i*9.5:.0f} {950+i*5} {642+i*7.5:.0f}"/>' for i in range(6))+'</g>')
ball(461,648,41,'sk');ball(1152,690,30,'gd')
svg='<svg class="herosvg" viewBox="0 0 1500 845" aria-hidden="true" focusable="false"><defs>'+''.join(D)+'</defs>'+''.join(O)+'</svg>'
if __name__=='__main__':
    open('/tmp/hs/h.html','w',encoding='utf8').write('<meta charset=utf8><body style="margin:0;background:#EEF2FB">'+svg);print(len(svg))
    if '--write' in sys.argv:
        import re
        s=open('new.html',encoding='utf8').read();new="/* HEROSVG-BEGIN: made by lux/hero_svg.py */\nvar HEROSVG = '"+svg.replace("'","\\'")+"';\n/* HEROSVG-END */"
        assert s.count('/* HEROSVG-BEGIN')==1;s=re.sub(r'/\* HEROSVG-BEGIN.*?/\* HEROSVG-END \*/',lambda m:new,s,flags=re.S);open('new.html','w',encoding='utf8').write(s)
