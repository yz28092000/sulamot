exec(open('/home/claude/studio/gm/sc.py').read().split("if __name__=='__main__':")[0])
_G=globals()
def prop(f,loc=(0,0,0),rot=(0,0,0),sc=1):
    keep={k:_G[k] for k in('L','ortho','cam','stage')}
    for k in keep:_G[k]=lambda*a,**kw:None
    a=set(bpy.data.objects);f()
    for k,v in keep.items():_G[k]=v
    return group([o for o in bpy.data.objects if o not in a and o.parent is None],loc,rot,sc)
C=dict(red='#E4573D',blue='#3E6BD0',sky='#A9C3EE',green='#35A37E',lime='#7CCB8E',gold=GOLD,navy=NAVY,iv=IV,pur='#8E78D6',pink='#F29AAE',org='#F2884B',brown='#A8703F',wood='#D8A266',teal='#3FA7B5',grey='#A8B2CC')
c_=lambda k,r=.4:M(C.get(k,k),r)
def qm(m,s):
    c=bpy.data.curves.new('q','CURVE');c.dimensions='3D';q=c.splines.new('NURBS');P=[(-.21,.52),(-.2,.7),(0,.79),(.22,.68),(.2,.48),(0,.4),(0,.24)];q.points.add(len(P)-1)
    for a,(x,z) in zip(q.points,P):a.co=(x*s,0,z*s,1)
    q.use_endpoint_u=True;c.bevel_depth=.075*s;c.bevel_resolution=8;c.use_fill_caps=True;o=bpy.data.objects.new('q',c);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    b=ball(.088*s,m,(0,0,.075*s));return group([o,b])
def word(w,m,size,loc,rot=(0,0,0),gap=.12,depth=.3):
    os=[];x=0
    for ch in w:
        if ch==' ':x-=size*.4;continue
        o=qm(m,size) if ch=='?' else letter(ch,m,size,(0,0,0),(0,0,0),depth);bpy.context.view_layer.update();ww=size*.5 if ch=='?' else max(v.co.x for v in o.data.vertices)*2
        if ch in 'קךןףץל': pass
        o.location=(x-ww/2,0,0);x-=ww+gap*size;os.append(o)
    for o in os:o.location.x-=(x+gap*size)/2
    return group(os,loc,rot)
def tile(ch,c,loc,rot=(0,0,0),s=1,lc='iv'):
    def f():
        box(1.4,1.4,1.4,c_(c),(0,0,0),r=.2)
        if ch:word(ch,c_(lc),.86,(0,-.68,.38),depth=.22)
    return prop(f,loc,rot,s)
def flatl(ch,m,size,loc,rot):return word(ch,m,size,loc,rot)
def lines(n,w,c,x=0,y=0,z=0,dz=.3,h=.09):
    random.seed(3)
    for i in range(n):
        ww=w*(1 if i%3!=2 else .65);box(ww,.05,h,c_(c),(x+(w-ww)/2,y,z-i*dz),r=.03)
def paper(w,h,n,c='sky',top=None,loc=(0,0,0),rot=(0,0,0),s=1,pc='#FFFDF6'):
    def f():
        box(w,.12,h,M(pc,.6),(0,0,0),r=.07)
        if top:box(w*.7,.06,.2,c_(top),(0,-.08,h-.5),r=.05)
        lines(n,w*.76,c,0,-.08,h-(.95 if top else .5))
    return prop(f,loc,rot,s)
def magn(loc,rot=(0,0,0),s=1,c='navy'):
    def f():
        torus(1,.16,c_(c,.25),(0,0,0),(90,0,0));cyl(.95,.05,mat('#CFE3FF',.05,0,1),(0,.02,0),(90,0,0),bev=.01);cyl(.17,1.5,c_('gold',.3),(.75,0,-.75),(0,135,0),bev=.08)
    return prop(f,loc,rot,s)
def cloud3(x,y,z,s=1):
    m=M('#FFFFFF',.7,.2,0)
    for a,b,r in((-1.1,0,.55),(-.35,.28,.75),(.5,.2,.66),(1.15,0,.48)):ell(m,(x+a*s,y,z+b*s),(r*s,r*.7*s,r*s))
def sun3(x,y,z,r=.8):
    ball(r,c_('gold'),(x,y,z))
    for i in range(10):
        a=i*math.pi/5;ball(r*.2,c_('#F7D58A'),(x+math.cos(a)*r*1.45,y,z+math.sin(a)*r*1.45))
def hills(c='#8FD3B0',c2='#6FC49B'):
    ell(M(c2,.8),(-5,9,-1.4),(9,4,3.6));ell(M(c2,.8),(7,10,-1.6),(9,4,4.2));grid(2,2,lambda u,v:((u-.5)*80,v*30-14,.01),M(c,.85,0,0))
def balloon(c,loc,s=1,rot=(0,0,0)):
    def f():
        ell(M(c if c[0]=='#' else C[c],.2,.1,.9),(0,0,0),(.95,.9,1.15));cyl(.16,.2,c_(c),(0,0,-1.3),bev=.03,r2=.05);cyl(.02,2.4,c_('iv'),(0,0,-3.7),bev=0)
    return prop(f,loc,rot,s)
def cube_arrow(c,loc,rot=(0,0,0),s=1):return prop(lambda:poly([(-1,0),(-.1,.8),(-.1,.32),(1,.32),(1,-.32),(-.1,-.32),(-.1,-.8)],.25,c_(c),(0,0,0),bev=.09,h='VECTOR'),loc,rot,s)
def check(loc,s=1,c='green'):return prop(lambda:poly([(-.9,.05),(-.55,.4),(-.2,.02),(.65,.95),(1,.6),(-.18,-.7)],.25,c_(c),(0,0,0),bev=.08,h='VECTOR'),loc,(0,0,0),s)
def cross(loc,s=1,c='red'):
    def f():
        for a in(45,-45):box(1.9,.4,.46,c_(c),(0,0,0),(0,a,0),r=.14,base=False)
    return prop(f,loc,(0,0,0),s)
def bulb(loc,s=1):
    def f():
        ball(.8,M('#FFD766',.15,.2,1),(0,0,1.1));cyl(.4,.5,c_('grey',.25),(0,0,.0),bev=.1)
        for i in range(3):torus(.38,.06,c_('navy'),(0,0,.1+i*.15))
        for i in range(7):
            a=math.radians(-20+i*36.6);box(.1,.1,.4,c_('gold'),(1.25*math.cos(a),0,1.1+1.25*math.sin(a)),(0,90-math.degrees(a),0),r=.04)
    return prop(f,loc,(0,0,0),s)
def coin(loc,rot=(80,0,0),s=1):
    def f():cyl(.5,.16,gold(),(0,0,-.08),bev=.05);torus(.38,.04,gold(),(0,0,.08))
    return prop(f,loc,rot,s)
def flower(c,loc,h=1.8,s=1,stage_=3):
    def f():
        g=c_('green')
        if stage_>=1:
            cyl(.07,h,g,(0,0,0),bev=0)
            for q in(-1,1):ell(g,(q*.32,0,h*.38),(.34,.09,.15),(0,q*-30,0))
        if stage_>=2:
            for i in range(7):
                a=i*2*math.pi/7;ell(c_(c),(math.cos(a)*.42,-.02,h+.1+math.sin(a)*.42),(.27,.14,.27))
            ell(c_('gold'),(0,-.12,h+.1),(.27,.16,.27))
    return prop(f,loc,(0,0,0),s)
def fig(k,c,loc,rot=(0,0,0),s=1,mood='happy',hat=None,back=False):
    def f():
        b=c_(c,.5);H=mat(AN[k][0],.6,.15,.05)
        ell(b,(0,0,.95),(.62,.5,.72));ell(c_('navy',.5),(0,0,.52),(.58,.48,.34))
        for q in(-1,1):
            ell(b,(q*.62,-.05,1.12),(.2,.2,.36),(0,q*-32,0));ball(.17,H,(q*.8,-.08,.84));ell(H,(q*.27,0,.22),(.19,.2,.3));ell(c_('navy'),(q*.28,-.1,.09),(.23,.32,.13))
        prop(animal(k,mood),(0,0,2.25),(0,0,0),.72)
        if hat=='helmet':ell(c_('#6E8B4E'),(0,.0,2.68),(1.0,.92,.62));cyl(1.04,.12,c_('#5C773F'),(0,0,2.6),bev=.05)
        if hat=='cap':ell(c_('navy'),(0,0,2.9),(.72,.7,.42));ell(c_('navy'),(0,-.62,2.86),(.5,.42,.07));ell(gold(),(0,-.68,3.05),(.14,.05,.14))
        if hat=='det':ell(c_('brown'),(0,0,2.92),(.74,.72,.42));cyl(.95,.1,c_('brown'),(0,0,2.8),bev=.04);cyl(.76,.14,c_('navy'),(0,0,2.86),bev=.03)
        if hat=='hard':ell(c_('gold',.25),(0,0,2.82),(.78,.76,.5));cyl(.9,.09,c_('gold',.25),(0,-.08,2.76),bev=.04)
    return prop(f,loc,rot,s)
def loco(c='red',c2='navy'):
    b=c_(c,.25);n=c_(c2);w=c_('iv')
    box(3.0,1.3,.35,n,(0,0,.45),r=.1);cyl(.62,1.8,b,(-1.45,0,1.4),(0,90,0),bev=.12);box(1.2,1.4,1.7,b,(.85,0,.75),r=.14);box(1.5,1.6,.18,n,(.85,0,2.42),r=.08);[box(.62,.06,.6,M('#CFE3FF',.1,0,1),(.85,q*.7,1.55),r=.08) for q in(-1,1)]
    cyl(.2,.6,n,(-.95,0,1.9),bev=.05);cyl(.32,.2,gold(),(-.95,0,2.45),bev=.06);cyl(.3,.12,gold(),(-1.52,0,1.4),(0,90,0),bev=.03);ball(.16,gold(),(-.1,0,2.1))
    for x in(-1,-.05,.95):
        r=.42 if x<.5 else .52
        for y in(-.72,.72):cyl(r,.2,n,(x,y+.1,r),(90,0,0),bev=.06);cyl(r*.5,.24,gold(),(x,y+.12,r),(90,0,0),bev=.03)
def wagon(c,load=None):
    n=c_('navy');box(2.5,1.4,1.15,c_(c,.3),(0,0,.6),r=.14);box(2.62,1.5,.16,c_('iv'),(0,0,1.62),r=.06)
    for x in(-.75,.75):
        for y in(-.72,.72):cyl(.42,.2,n,(x,y+.1,.42),(90,0,0),bev=.06);cyl(.2,.24,gold(),(x,y+.12,.42),(90,0,0),bev=.03)
    box(.6,.2,.14,n,(-1.5,0,.6),r=.05)
def mailbox(c='red'):
    b=c_(c,.25);cyl(.14,1.7,c_('navy'),(0,0,0),bev=0);box(1.5,1.3,.9,b,(0,0,1.6),r=.12);cyl(.75,1.3,b,(0,.65,2.45),(90,0,0),bev=.1);box(.95,.08,.14,c_('navy'),(0,-.66,2.35),r=.03);box(.1,.06,.7,gold(),(.86,-.2,2.4),r=.03);box(.42,.07,.26,gold(),(1.05,-.2,2.95),r=.04)
def envel(c='iv',seal='red'):
    box(1.7,.14,1.1,c_(c,.55),(0,0,0),r=.06,base=False);poly([(-.8,.5),(.8,.5),(0,-.1)],.05,c_('#EADFC6'),(0,-.09,0),bev=.03,h='VECTOR');ell(c_(seal),(0,-.15,-.08),(.16,.05,.16))
def hotair(c='red',c2='iv'):
    for i in range(12):
        a0=i*math.pi/6
        grid(8,24,lambda u,v,a0=a0:((lambda a,r,z:(r*math.cos(a),r*math.sin(a),z))(a0+u*math.pi/6,1.5*math.sin(math.pi*min(1,.09+v*.91))**.75*(1 if v>.5 else .55+.9*v),2.2+v*3.1)),c_(c if i%2 else c2,.35),.05)
    box(.85,.75,.62,c_('wood',.6),(0,0,.4),r=.12);torus(.42,.07,c_('brown'),(0,0,1.02))
    for x in(-.34,.34):
        for y in(-.3,.3):cyl(.025,1.45,c_('brown'),(x,y,.98),bev=0)
def target3(s=1):
    for i,(r,c) in enumerate(((1.5,'iv'),(1.2,'red'),(.88,'iv'),(.56,'red'),(.24,'gold'))):cyl(r,.16,c_(c),(0,-.05*i,0),(90,0,0),bev=.04)
def tstand():
    for q in(-1,1):cyl(.1,3.2,c_('wood'),(q*.2,.3,0),(0,q*16,0),bev=0)
    prop(target3,(0,0,2.4))
def arrow3(L_=2.6,c='red'):
    cyl(.06,L_,c_('wood'),(0,0,0),(0,90,0),bev=0);cyl(.16,.4,c_('navy',.25),(L_,0,0),(0,90,0),bev=0,r2=.01)
    for a in(0,120,240):o=box(.55,.04,.34,c_(c),(.15,0,.2),(0,0,0),r=.02,base=False);e=group([o],(0,0,0),(a,0,0))
def frog():
    g=M('#5FBF62',.3,.1,.7);y=M('#CDEBA0',.4);D=M('#1B2140',.15,0,1)
    ell(g,(0,0,.75),(1.05,.95,.75));ell(y,(0,-.35,.6),(.8,.7,.55));ell(g,(0,-.1,1.35),(.95,.85,.55))
    for q in(-1,1):
        ball(.36,g,(q*.5,-.15,1.85));ball(.27,M('#FFFFFF',.2),(q*.5,-.33,1.9));ball(.15,D,(q*.5,-.52,1.92));ell(g,(q*1.0,.1,.45),(.42,.7,.4),(0,0,q*-15));ell(g,(q*1.05,-.6,.12),(.36,.34,.12));ell(g,(q*.5,-.85,.12),(.24,.26,.11))
    for i in range(17):t=i/8-1;ball(.035,D,(t*.42,-.93+.12*abs(t),1.2+.12*t*t))
def leaf(r=1.5):
    P=[(r*math.cos(a),r*math.sin(a)) for a in[math.radians(28+i*(304/30)) for i in range(31)]]+[(.1,0)]
    poly(P,.08,c_('#4FAE6A',.35),(0,0,.1),(-90,0,0),bev=.09,h='VECTOR')
    torus(r*.72,.03,c_('#8ED6A0'),(0,0,.21))
def mole():
    b=M('#8A5A3C',.6,.15,.05);D=M('#1B2140',.15,0,1);s=M('#E9C7A2',.6)
    ell(b,(0,0,.9),(.85,.75,1.15));ell(s,(0,-.42,.75),(.55,.42,.7));ell(s,(0,-.72,1.4),(.42,.34,.27));ell(M('#F07C92',.25),(0,-1.04,1.46),(.18,.13,.14))
    for q in(-1,1):ell(D,(q*.32,-.68,1.72),(.1,.07,.13));ball(.03,M('#fff',.1) if 0 else M('#FFFFFF',.1),(q*.32+.03,-.75,1.77));ell(s,(q*.78,-.5,.75),(.24,.26,.18));box(.24,.05,.2,M('#FFFFFF',.3),(q*.07,-.97,1.1),r=.03) if q>0 else None
def hole(r=1.15):
    ell(c_('#7A4B2C',.8),(0,0,0),(r*1.18,r*.75,.22));ell(c_('#3A2214',.9),(0,-.02,.12),(r*.92,r*.55,.14))
def hammer():
    cyl(.12,2.6,c_('wood'),(0,0,0),bev=.03);cyl(.55,1.7,c_('red',.3),(-.85,0,2.6),(0,90,0),bev=.12)
    for x in(-.95,.72):cyl(.6,.22,c_('gold'),(x,0,2.6),(0,90,0),bev=.07)
def shead():
    g=M('#4DB05F',.3,.1,.7);D=M('#1B2140',.15,0,1);ell(g,(0,0,0),(1.05,.95,.9))
    for q in(-1,1):ball(.3,M('#FFFFFF',.2),(.42,q*.42,.62));ball(.17,D,(.56,q*.46,.78))
    for q in(-1,1):ell(D,(1.0,q*.16,.2),(.04,.05,.05))
    box(.5,.12,.05,c_('red'),(1.2,0,-.12),r=.02,base=False)
def apple(ch=None,c='red'):
    b=M(C[c],.2,.1,1);ell(b,(-.22,0,.85),(.72,.78,.8));ell(b,(.22,0,.85),(.72,.78,.8));cyl(.06,.45,c_('brown'),(0,0,1.5),(0,12,0),bev=0);ell(c_('green'),(.32,0,1.88),(.34,.12,.15),(0,-25,0))
def safe():
    g=c_('#7F8DB3',.3);box(3.6,2,3.6,c_('navy',.35),(0,0,.2),r=.28);box(3.0,.2,3.0,g,(0,-1.0,.5),r=.2)
    torus(.62,.1,gold(),(.0,-1.2,2.0),(90,0,0));cyl(.5,.2,c_('iv'),(0,-1.1,2.0),(90,0,0),bev=.06);cyl(.16,.3,gold(),(0,-1.2,2.0),(90,0,0),bev=.05)
    for a in range(0,360,60):box(.06,.05,.14,c_('navy'),(.36*math.sin(math.radians(a)),-1.32,2.0+.36*math.cos(math.radians(a))),(0,a,0),r=.01,base=False)
    for q in(-1,1):box(.5,.5,.3,c_('navy'),(q*1.2,0,0),r=.08)
def card3(c,front='iv',ch=None,loc=(0,0,0),rot=(0,0,0),s=1,lc='navy',tr=True):
    def f():
        box(1.7,.12,2.4,c_(c),(0,0,0),r=.16);box(1.4,.08,2.1,c_(front),(0,-.05,.15),r=.12)
        if ch:word(ch,c_(lc),1.15,(0,-.14,.7),depth=.12)
    return prop(f,loc,rot,s)
def goat():
    w=M('#FBF6EC',.6,.15,.05);b=M('#C99B6B',.55);D=M('#1B2140',.15,0,1);p=c_('pink')
    ell(w,(0,0,1.2),(1.05,.62,.68));
    for x in(-.6,.6):
        for y in(-.3,.3):cyl(.13,.75,w,(x,y,.12),bev=.04);cyl(.15,.2,b,(x,y,0),bev=.04)
    ell(w,(1.0,0,2.05),(.62,.52,.58));ell(w,(1.42,0,1.86),(.4,.36,.32));ell(p,(1.78,0,1.92),(.08,.13,.09));ell(w,(1.0,0,1.65),(.4,.36,.5))
    for q in(-1,1):
        ell(D,(1.38,q*.36,2.2),(.09,.07,.12));ell(w,(.72,q*.58,2.05),(.34,.12,.17),(0,20,q*20));cyl(.12,.62,b,(.88,q*.22,2.45),(0,-28,0),bev=0,r2=.03)
    cyl(.09,.4,w,(1.35,0,1.25),bev=0,r2=.12);ell(w,(-1.05,0,1.6),(.26,.18,.18),(0,30,0));torus(.42,.07,c_('red'),(.86,0,1.55),(0,-20,0));ball(.12,gold(),(1.18,-.18,1.36))
def lantern3():
    n=gold();cyl(.75,.2,n,(0,0,0),bev=.07);cyl(.6,1.3,M('#FFE9A8',.15,.2,1),(0,0,.2),bev=.1);cyl(.8,.4,n,(0,0,1.5),bev=.05,r2=.25);torus(.35,.06,n,(0,0,2.15),(90,0,0))
    for a in range(0,360,90):cyl(.05,1.35,n,(.62*math.cos(math.radians(a+45)),.62*math.sin(math.radians(a+45)),.2),bev=0)
    ell(c_('org'),(0,-.45,.75),(.17,.12,.32))
def house(c='#F3D9B1',r='red',s=1):
    box(2.2,1.9,1.7,c_(c),(0,0,0),r=.1);poly([(-1.45,0),(0,1.25),(1.45,0)],2.0,c_(r),(0,0,1.65),bev=.1,h='VECTOR');box(.55,.1,.95,c_('brown'),(-.4,-.95,0),r=.06);box(.55,.08,.55,M('#CFE3FF',.1,0,1),(.5,-.95,.75),r=.05)
def door(op=0,c='wood'):
    box(2.3,.25,3.7,c_('brown'),(0,.15,0),r=.08);box(1.8,.2,3.3,c_(c),(0,-.02,0),r=.08)
    for z in(.35,1.95):box(1.25,.08,1.1,c_('brown'),(0,-.12,z),r=.07)
    ball(.14,gold(),(.65,-.25,1.7))
def lock(c='gold',op=False):
    torus(.4,.1,c_('grey',.2),(.0 if not op else .18,0,1.0+(.18 if op else 0)),(90,0,0));box(1.15,.45,.95,c_(c,.3),(0,0,0),r=.16);cyl(.13,.05,c_('navy'),(0,-.22,.52),(90,0,0),bev=.01);box(.09,.05,.26,c_('navy'),(0,-.24,.22),r=.02)
def key():torus(.4,.12,gold(),(0,0,0),(90,0,0));cyl(.1,1.6,gold(),(.45,0,0),(0,90,0),bev=.03);box(.14,.16,.4,gold(),(1.6,0,-.42),r=.04);box(.14,.16,.32,gold(),(1.85,0,-.36),r=.04)
def planet(c='blue'):
    ball(3,c_('#4C7FD9'),(0,0,0))
    for x,y,z,a,b in((-1.4,-2.3,1.4,.9,.55),(.9,-2.2,1.9,1.1,.5),(.2,-2.9,.5,.7,.4)):ell(c_('lime'),(x*.98,y*.98,z*.98),(a,.35,b))
def meteor():
    r=c_('#8C6A5A',.7);ell(r,(0,0,0),(1.05,1,1))
    random.seed(2)
    for i in range(12):
        a,b=random.uniform(0,6.28),random.uniform(-1,1);d=math.sqrt(1-b*b);ell(r,(d*math.cos(a)*.8,d*math.sin(a)*.8,b*.8),(.42,.42,.4))
    for x,z,q in((-.35,.3,.24),(.4,-.2,.3),(.1,.62,.15),(-.4,-.5,.17)):torus(q,.07,c_('#6E4F42'),(x,-1.02,z),(90,0,0))
def flame(L_=2.6):
    for i,(c,r) in enumerate((('red',.95),('org',.75),('gold',.5))):
        ell(c_(c,.3),(0,-.12*i,.5+i*.05),(r,r*.7,1.3-.2*i))
        for q in(-1,1):ell(c_(c,.3),(q*r*.55,-.1*i,1.0),(r*.34,r*.3,.9-.15*i),(0,q*8,0))
def ship():
    b=c_('iv',.25);ell(b,(0,0,1.3),(.72,.72,1.6));ell(c_('red'),(0,0,2.55),(.42,.42,.55));cyl(.36,.12,gold(),(0,-.6,1.7),(90,0,0),bev=.04);cyl(.27,.14,M('#9CC4FF',.1,0,1),(0,-.62,1.7),(90,0,0),bev=.03)
    for a in(0,120,240):poly([(.45,.1),(1.25,-.55),(1.15,.35),(.6,1.0)],.12,c_('red'),(0,0,.3),(0,0,a-90 if 0 else a),bev=.06)
def soccerball(r=.6):
    ball(r,M('#FFFFFF',.3),(0,0,r))
    ph=(1+5**.5)/2
    for v in[(0,s,t*ph) for s in(-1,1) for t in(-1,1)]+[(s,t*ph,0) for s in(-1,1) for t in(-1,1)]+[(s*ph,0,t) for s in(-1,1) for t in(-1,1)]:
        n=Vector(v).normalized();o=cyl(r*.34,.03,c_('navy'),(0,0,0),bev=0,v=5);o.location=n*(r*.975)+Vector((0,0,r));o.rotation_euler=n.to_track_quat('Z','Y').to_euler()
def goal():
    m=c_('iv',.3)
    for x in(-2,2):cyl(.1,2.2,m,(x,0,0),bev=0)
    cyl(.1,4.2,m,(-2.1,0,2.2),(0,90,0),bev=.03)
    for i in range(9):cyl(.02,2.2,m,(-1.8+i*.45,.5,0),bev=0)
    for i in range(5):cyl(.02,4,m,(-2,.5,.3+i*.45),(0,90,0),bev=0)
def policec():
    carbody('#FBF8F1');box(2.0,1.3,.4,c_('blue'),(0,0,.36),r=.12);box(.9,.3,.16,c_('navy'),(0,0,1.42),r=.05);ell(M('#E4573D',.15,0,1),(-.27,0,1.62),(.22,.18,.16));ell(M('#4C8DF5',.15,0,1),(.27,0,1.62),(.22,.18,.16))
def tank(c='#7E9B5E'):
    b=c_(c,.45);d=c_('#4B5A3A',.6);box(3.6,2.0,.75,b,(0,0,.75),r=.22);box(1.7,1.5,.7,b,(.2,0,1.5),r=.25);cyl(.17,2.2,b,(-.4,0,1.9),(0,-86,0),bev=.05);cyl(.24,.35,d,(-2.45,0,2.03),(0,-86,0),bev=.05)
    for y in(-1.05,1.05):
        box(3.9,.5,.85,d,(0,y,.05),r=.4)
        for i in range(5):cyl(.29,.56,c_('#A8B98A'),(-1.4+i*.7,y+.28,.48),(90,0,0),bev=.05)
    ell(d,(.4,0,2.25),(.38,.38,.12))
def jeep(c='#8FA36A'):
    b=c_(c,.4);d=M('#1C2136',.5);box(3.4,1.8,.7,b,(0,0,.6),r=.18);box(1.1,1.6,.45,b,(-1.1,0,1.2),r=.12);box(.1,1.5,.85,M('#CFE3FF',.1,0,1),(-.5,0,1.35),(0,18,0),r=.04)
    for y in(-.75,.75):cyl(.05,1.0,d,(1.1,y,1.2),bev=0)
    cyl(.05,1.5,d,(1.1,-.75,2.2),(-90,0,0),bev=0)
    for x in(-1.1,1.1):
        for y in(-.95,.95):cyl(.5,.36,d,(x,y+.18,.5),(90,0,0),bev=.1);cyl(.22,.4,c_('iv'),(x,y+.2,.5),(90,0,0),bev=.03)
    cyl(.46,.2,d,(1.72,0,1.15),(0,90,0),bev=.05);ell(M('#FFF3C4',.2),(-1.7,-.55,1.0),(.08,.17,.17))
def plane(c='#8AA0C8'):
    b=c_(c,.3);ell(b,(0,0,0),(2.3,.5,.52));ell(M('#CFE3FF',.08,0,1),(-.75,0,.42),(.62,.32,.34));poly([(-.5,0),(.5,-2.3),(1.1,-2.3),(.9,0),(1.1,2.3),(.5,2.3)],.14,b,(-.1,0,-.05),(-90,0,0),bev=.06,h='VECTOR')
    poly([(1.4,0),(2.1,1.25),(2.5,1.25),(2.3,0)],.12,c_('red'),(0,0,.2),bev=.05,h='VECTOR');poly([(1.6,0),(2.0,-.95),(2.4,-.95),(2.35,0),(2.4,.95),(2.0,.95)],.1,b,(0,0,.15),(-90,0,0),bev=.04,h='VECTOR');ell(c_('red'),(-2.15,0,0),(.32,.3,.32))
def heli(c='#8FA36A'):
    b=c_(c,.35);ell(b,(-.3,0,0),(1.25,.8,.9));ell(M('#CFE3FF',.08,0,1),(-.85,0,.15),(.78,.7,.62));cyl(.24,2.5,b,(.6,0,.2),(0,82,0),bev=.05,r2=.1);poly([(-.25,0),(.1,.95),(.5,.95),(.3,0)],.1,c_('red'),(2.75,0,.45),bev=.05,h='VECTOR')
    cyl(.09,.5,c_('navy'),(-.3,0,.8),bev=0);box(4.6,.26,.07,c_('navy'),(-.3,0,1.3),r=.03);ball(.16,c_('navy'),(-.3,0,1.34))
    for y in(-.55,.55):cyl(.06,2.2,c_('navy'),(-1.4,y,-1.15),(0,90,0),bev=.02);cyl(.05,.5,c_('navy'),(-.8,y,-1.15),bev=0);cyl(.05,.5,c_('navy'),(.3,y,-1.15),bev=0)
def scales():
    g=gold();cyl(.9,.2,g,(0,0,0),bev=.07);cyl(.1,3.2,g,(0,0,.1),bev=0);cyl(.07,4,g,(-2,0,3.1),(0,90,0),bev=.02);ball(.2,g,(0,0,3.35))
    for q in(-1,1):
        for a in(-.5,.5):cyl(.015,1.55,g,(q*1.9,0,3.1),(0,180+a*44,0),bev=0)
        cyl(.35,.25,g,(q*1.9,0,1.45),bev=.03,r2=.8)
def clock3(c='blue'):
    cyl(1.3,.4,c_(c,.3),(0,0,0),(90,0,0),bev=.12);cyl(1.08,.06,c_('iv'),(0,-.38,0),(90,0,0),bev=.02)
    for i in range(12):a=i*math.pi/6;ball(.06 if i%3 else .1,c_('navy'),(math.sin(a)*.88,-.45,math.cos(a)*.88))
    box(.1,.06,.62,c_('navy'),(0,-.5,0),(0,60,0),r=.03);box(.08,.06,.85,c_('red'),(0,-.54,0),(0,-20,0),r=.03);ball(.11,gold(),(0,-.52,0))
def factory():
    b=c_('pur');box(3.6,2,1.7,b,(0,0,0),r=.1)
    for i in range(3):poly([(-.6,0),(-.6,.95),(.6,0)],2.0,b,(-1.2+i*1.2,0,1.6),bev=.05,h='VECTOR')
    cyl(.34,2.2,c_('red'),(2.2,.2,0),bev=.06,r2=.27)
    for x in(-1.1,0,1.1):box(.6,.08,.6,M('#FFE08A',.2,.1,1),(x,-1.0,.6),r=.06)
def puzzle(c,loc,rot=(0,0,0),s=1,knob=1,sock=1):
    from shapely.geometry import box as sb,Point
    def f():
        q=sb(-1,-1,1,1)
        if knob:q=q.union(Point(1.22,0).buffer(.36,quad_segs=16))
        if sock:q=q.difference(Point(-.78,0).buffer(.38,quad_segs=16))
        q=q.buffer(-.09).simplify(.004);poly(list(q.exterior.coords)[:-1],.3,c_(c,.35),(0,0,1),bev=.09,h='VECTOR')
    return prop(f,loc,rot,s)
def umbrella():
    grid(48,16,lambda u,v:(1.5*math.sin(v*1.45)*math.cos(u*6.2832),1.5*math.sin(v*1.45)*math.sin(u*6.2832),1.6+1.1*math.cos(v*1.45)+.05*math.cos(u*50.26)*v),c_('red',.35),.06);cyl(.06,2.7,c_('navy'),(0,0,0),bev=0);torus(.2,.06,c_('gold'),(.2,0,0),(90,0,0));ball(.1,gold(),(0,0,2.75))
def chest(op=True):
    w=c_('brown',.5);box(2.4,1.5,1.1,w,(0,0,0),r=.1)
    for x in(-.8,.8):box(.24,1.58,1.16,gold(),(x,0,-.02),r=.05)
    o=cyl(.75,2.4,w,(-1.2,.55,1.35 if op else 1.1),(0,90,0),bev=.08);random.seed(4)
    for i in range(16):cyl(.24,.09,gold(),(random.uniform(-.9,.9),random.uniform(-.55,.3),1.08+random.uniform(0,.22)),(random.uniform(-30,30),random.uniform(-30,30),0),bev=.03)
    box(.36,.1,.42,gold(),(0,-.78,.7),r=.05)
def cart():
    g=c_('#7F8DB3',.35)
    grid(1,1,lambda u,v:(0,0,0),g) if 0 else None
    box(2.3,1.4,1.1,g,(0,0,.6),r=.16);box(2.5,1.6,.18,c_('navy'),(0,0,1.62),r=.07)
    for x in(-.7,.7):
        for y in(-.72,.72):cyl(.4,.2,c_('navy'),(x,y+.1,.4),(90,0,0),bev=.05);cyl(.17,.24,gold(),(x,y+.12,.4),(90,0,0),bev=.03)
def rocks(x,y,z,n=6,c='#B98C5E'):
    random.seed(7)
    for i in range(n):ell(c_(c,.7),(x+random.uniform(-.8,.8),y+random.uniform(-.4,.4),z+random.uniform(0,.3)),(random.uniform(.25,.42),)*3)
def rail(x0,x1,y=0):
    for q in(-.6,.6):box(x1-x0,.1,.12,c_('grey',.25),((x0+x1)/2,y+q,.12),r=.03)
    n=int((x1-x0)/.8)
    for i in range(n):box(.3,1.8,.12,c_('brown',.6),(x0+.4+i*.8,y,0),r=.03)
def camera_clap():
    box(3,.3,1.9,c_('navy',.4),(0,0,0),r=.1)
    for a,z in((0,1.95),(16,2.35)):
        e=[box(3,.3,.4,c_('iv'),(0,0,0),r=.05)]
        for i in range(4):e.append(poly([(-1.35+i*.8,.02),(-1.0+i*.8,.02),(-.8+i*.8,.38),(-1.15+i*.8,.38)],.34,c_('navy'),(0,0,0),bev=.01,h='VECTOR'))
        group(e,(0,0,z),(0,-a,0))
def microphone():ball(.62,c_('grey',.25),(0,0,2.2));torus(.6,.08,c_('navy'),(0,0,2.1));cyl(.3,1.7,c_('navy',.3),(0,0,.3),bev=.06,r2=.42);cyl(.9,.2,c_('navy'),(0,0,0),bev=.07)
def wave(x,q=1,c='gold',n=3,z=1.6):
    for i in range(n):
        for j in range(15):a=math.radians(-38+j*5.4);r=.7+i*.45;ball(.075,c_(c),(x+q*r*math.cos(a),0,z+r*math.sin(a)))
def crane3():
    y=c_('gold',.3);n=c_('navy');box(1.8,1.6,.4,n,(0,0,0),r=.1)
    for x in(-.35,.35):
        for q in(-.3,.3):box(.12,.12,4.2,y,(x,q,.3),r=.03)
    for i in range(6):box(.1,.1,.95,y,(0,-.3,.55+i*.66),(0,45 if i%2 else -45,0),r=.02,base=False)
    box(1.1,1.1,.9,y,(0,0,4.3),r=.14);box(.7,.06,.5,M('#CFE3FF',.1,0,1),(0,-.56,4.55),r=.05)
    for z in(5.1,5.6):box(7,.14,.12,y,(2.4,0,z),r=.03)
    for i in range(11):box(.08,.1,.7,y,(-.8+i*.64,0,5.4),(0,40 if i%2 else -40,0),r=.02,base=False)
    box(.9,.9,.8,n,(-1.0,0,4.75),r=.1);cyl(.03,1.6,n,(4.4,0,3.5),bev=0);box(.4,.4,.25,n,(4.4,0,3.3),r=.06);torus(.18,.06,n,(4.4,0,3.12),(90,0,0))
def bow():
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';s=c.splines.new('NURBS');P=[(.35,0,-1.7),(-.1,0,-1.4),(-.75,0,-.6),(-.55,0,0),(-.75,0,.6),(-.1,0,1.4),(.35,0,1.7)];s.points.add(6)
    for p,x in zip(s.points,P):p.co=x+(1,)
    s.use_endpoint_u=True;c.bevel_depth=.11;c.bevel_resolution=8;c.use_fill_caps=True;o=bpy.data.objects.new('b',c);bpy.context.collection.objects.link(o);o.data.materials.append(c_('brown',.35));cyl(.018,3.4,c_('iv'),(.33,0,-1.7),bev=0)
def rootsign():pass
def bigtree(c='green',n=5):
    cyl(.55,2.2,c_('brown',.6),(0,0,0),bev=0,r2=.32)
    for q in(-1,1):cyl(.24,1.6,c_('brown',.6),(q*.1,0,1.6),(0,q*48,0),bev=0,r2=.14);ell(c_('brown',.6),(q*.6,-.1,.05),(.6,.28,.2),(0,q*14,0))
    for x,y,z,r in((0,.1,3.4,1.15),(-1.35,0,2.8,.92),(1.35,0,2.8,.92),(-.75,.1,3.7,.8),(.8,.1,3.7,.8)):ell(M(C[c],.55),(x,y,z),(r,r*.85,r*.9))
