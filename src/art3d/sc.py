import sys;sys.path.insert(0,'/home/claude/studio')
from lib import *
import lib,os
NAVY,GOLD,POW,IV='#1B2A63','#F2BC58','#A9C3EE','#FBF8F1'
M=lambda c,r=.32,s=.06,ct=.45:mat(c,r,s,ct)
gold=lambda:mat(GOLD,.24,0,.2,.92)
def L(k=1,amb=.95):lights(k*.72,amb)
def ell(m,loc,s,rot=(0,0,0)):
    o=ball(1,m,loc,s);o.rotation_euler=[math.radians(a) for a in rot];return o
def ortho(loc,tgt,scale):
    cam(loc,tgt,70);c=bpy.context.scene.camera.data;c.type='ORTHO';c.ortho_scale=scale
def poly(P,th,m,loc,rot=(0,0,0),bev=.05,h='AUTO'):
    """flat shape in x,z with thickness in y"""
    c=bpy.data.curves.new('p','CURVE');c.dimensions='2D';c.fill_mode='BOTH';s=c.splines.new('BEZIER');s.bezier_points.add(len(P)-1)
    for b,(x,y) in zip(s.bezier_points,P):b.co=(x,y,0);b.handle_left_type=b.handle_right_type=h
    s.use_cyclic_u=True;c.extrude=th/2;c.bevel_depth=bev;c.bevel_resolution=6;c.resolution_u=24
    o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);return put(o,m,loc,(rot[0]+90,rot[1],rot[2]))
def torus(R,r,m,loc,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=24);o=bpy.context.object;smooth(o);return put(o,m,loc,rot)
# ---- fish (looks to the right; blank side for the word) ----
def fish(c,c2):
    def f():
        a,b=M(c),M(c2)
        ell(a,(0,0,0),(1.5,.55,.78));ell(M(IV,.4),(.05,-.05,-.22),(1.32,.52,.55))
        poly([(-1.25,0),(-2.1,.72),(-1.95,.1),(-1.95,-.1),(-2.1,-.72)],.1,b,(0,0,0),bev=.09)
        poly([(-.7,.5),(-.45,1.08),(.25,1.0),(.75,.5),(0,.45)],.08,b,(0,0,.08),bev=.07)
        poly([(-.2,-.55),(-.3,-1.0),(.25,-.8),(.35,-.55)],.06,b,(0,0,0),bev=.06)
        ball(.2,M('#FFFFFF',.2),(1.02,-.4,.2));ball(.115,M('#141B3A',.15),(1.07,-.56,.21));ball(.035,M('#FFFFFF',.1),(1.11,-.665,.26))
        L(1.05,1.05);ortho((0,-12,1.2),(-.3,0,.09),4.15)
    return f
def boat():
    w=M('#B8713C',.45);w2=M('#8D5128',.45);W=M(IV);N=M(NAVY)
    n=32
    def hull(u,v):
        t=(u-.5)*2;a=math.pi*v;wd=.72*(1-abs(t)**3.2)**.5 if abs(t)<1 else 0;dp=.95*(1-.35*abs(t)**2.5);lift=.42*abs(t)**2.6
        return (t*2.3*(1-.12*math.sin(a)),-math.cos(a)*wd*(1),lift+.0-math.sin(a)*dp*(1-abs(t)**4))
    grid(48,24,hull,w,.09)
    def rim(u,v):
        t=(u-.5)*2;return (t*2.34,0,0)
    for s in(-1,1):
        c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';sp=c.splines.new('POLY');sp.points.add(48)
        for i in range(49):
            t=(i/48-.5)*2;wd=.74*(max(0,1-abs(t)**3.2))**.5;sp.points[i].co=(t*2.32,s*wd,.42*abs(t)**2.6+.02,1)
        c.bevel_depth=.075;c.bevel_resolution=6;o=bpy.data.objects.new('r',c);bpy.context.collection.objects.link(o);o.data.materials.append(W)
    box(3.4,1.0,.08,w2,(0,0,-.32),r=.03)
    box(1.25,.95,.95,W,(-.75,0,-.25),r=.14);box(1.55,1.15,.16,N,(-.75,0,.7),r=.07);box(.7,.06,.42,M('#BFD6F6',.12,0,.8),(-.75,-.49,.12),r=.06)
    cyl(.1,.5,gold(),(-1.1,.1,.85),bev=.03)
    cyl(.045,2.3,w2,(.75,-.1,-.2),(0,42,0),bev=0,r2=.02)
    torus(.22,.07,M('#E4573D'),(.55,-.98,-.12),(90,0,0))
    L(1.05,1.05);ortho((0,-12,2.0),(.05,0,.35),5.4)
def bed():
    S=M('#E9D3A0',.8,.05,0);R=M('#7E8FBF',.55);R2=M('#A9B9DE',.55);C=M('#F08A6C',.45);C2=M('#F2BC58',.4);G=M('#2F9E7E',.45);G2=M('#55C39A',.45)
    ell(S,(0,0,-1.6),(16,3,1.75));ell(S,(-6,.3,-1.5),(5,2.4,1.9));ell(S,(6.5,.2,-1.5),(5,2.4,1.85))
    for x,z,r,m in((-5.2,.45,.62,R),(-4.5,.35,.42,R2),(4.6,.4,.7,R),(5.6,.42,.5,R2),(5.1,.2,.34,R2),(-.8,.12,.3,R)):ell(m,(x,-1.6,z*.55),(r*1.25,r,r*.85))
    def weed(x,h,m,k):
        for j in range(3):
            c=bpy.data.curves.new('w','CURVE');c.dimensions='3D';sp=c.splines.new('NURBS');sp.points.add(5);dx=(j-1)*.28;hh=h*(1-.25*abs(j-1))
            for i in range(6):sp.points[i].co=(x+dx+math.sin(i*1.3+k+j)*.16,-1.2+j*.1,i/5*hh,1)
            sp.use_endpoint_u=True;c.bevel_depth=.1;c.bevel_resolution=6;c.use_fill_caps=True
            for i in range(6):sp.points[i].radius=1.1-.14*i
            o=bpy.data.objects.new('w',c);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    for x,h,m,k in((-7.4,2.3,G,0),(-3.3,1.6,G2,2),(2.6,1.9,G,4),(7.3,2.5,G2,1),(-6.4,1.5,G2,3)):weed(x,h,m,k)
    for x,m,s in((-2.2,C,1),(3.7,C2,.8),(6.4,C,.9)):
        for a,h in((-38,.7),(-12,1.0),(16,.95),(42,.65)):cyl(.13*s,h*s,m,(x,-1.5,.05),(0,a,0),bev=.05,r2=.1*s);ball(.14*s,m,(x+math.sin(math.radians(a))*h*s,-1.5,.05+math.cos(math.radians(a))*h*s))
    star(M('#E4573D',.5),.34,(.9,-2.2,.18),(-62,0,14))
    L(1,1.05);ortho((0,-14,2.4),(0,0,1.02),16)
def cloud():
    m=M('#FFFFFF',.7,.2,0)
    for x,z,r in((-1.3,0,.62),(-.5,.32,.86),(.45,.25,.78),(1.25,0,.58),(0,-.1,.7)):ell(m,(x,0,z),(r,r*.7,r))
    L(.9,1.15);ortho((0,-10,.8),(0,0,.1),4.4)
# ---- top-view cars for the flat view ----
def carbody(c,z=0):
    b=M(c,.25,.02,.9);d=M('#1C2136',.5);g=mat('#243A66',.08,0,1)
    box(1.9,3.9,.62,b,(0,0,.32+z),r=.3);box(1.56,2.05,.62,b,(0,-.1,.82+z),r=.28)
    box(1.42,.1,.74,g,(0,1.3,.86+z),(50,0,0),r=.045);box(1.42,.1,.62,g,(0,-1.45,.86+z),(-50,0,0),r=.045)
    for s in(-1,1):box(.08,1.35,.34,g,(s*.76,-.1,.98+z),r=.05)
    for x in(-.96,.96):
        for y in(-1.25,1.25):cyl(.42,.34,d,(x-.17,y,.42),(0,90,0),bev=.08);cyl(.2,.36,M('#D9E0EE',.3),(x-.18,y,.42),(0,90,0),bev=.03)
    for x in(-.6,.6):ell(M('#FFF3C4',.2),(x,1.93,.66),(.24,.1,.14));ell(M('#D93A2B',.25),(x,-1.93,.7),(.24,.08,.12))
    box(.34,3.6,.02,M(IV,.35),(0,0,.935),r=.005) if 0 else None
def cartop(c):
    def f():carbody(c);L(1,1.05);ortho((0,-.001,12),(0,0,0),4.3)
    return f
# ---- pizza ----
def crust(baked):
    cr=mat('#D9964A' if baked else '#EBC384',.62,.12,.05);ed=mat('#C87F36' if baked else '#E3B26C',.6,.1,.05);sa=M('#D8432B',.4);ch=mat('#F6BE4C' if baked else '#FFDF86',.38,.2,.35)
    cyl(3,.22,cr,(0,0,0),bev=.1,v=128);torus(2.78,.34,ed,(0,0,.24));cyl(2.56,.2,sa,(0,0,.14),bev=.04,v=128)
    random.seed(5)
    from shapely.geometry import Point
    from shapely.ops import unary_union
    n=22;P=[]
    for i in range(n):
        a=i/n*2*math.pi;r=2.34+random.uniform(-.1,.12);P.append((r*math.cos(a),r*math.sin(a)))
    o=poly(P,.1,ch,(0,0,.36),(-90,0,0),bev=.09)
    for i in range(16):
        a=random.uniform(0,6.28);r=2.0*math.sqrt(random.random());ell(ch,(r*math.cos(a),r*math.sin(a),.43),(random.uniform(.25,.5),random.uniform(.2,.42),.07))
    if baked:
        br=mat('#CF7E2A',.5,.1,.2)
        for i in range(13):
            a=random.uniform(0,6.28);r=2.05*math.sqrt(random.random());ell(br,(r*math.cos(a),r*math.sin(a),.475),(random.uniform(.1,.24),random.uniform(.08,.2),.045))
def pizza(b):
    def f():crust(b);L(1.05,1);ortho((0,-2.6,12),(0,0,.1),6.55)
    return f
def top(k):
    def f():
        if k=='olive':
            torus(.5,.27,M('#2C2A3E',.18,0,.9),(0,0,.2));cyl(.3,.08,M('#C2452E',.4),(0,0,.1),bev=.02)
        if k=='mush':
            m=M('#E9D2B0',.55);d=M('#B98C5E',.5)
            poly([(-.85,.0),(-.62,.55),(0,.8),(.62,.55),(.85,0),(.5,-.05),(-.5,-.05)],.14,d,(0,0,.1),(-90,0,0),bev=.08);poly([(-.66,.06),(-.46,.46),(0,.62),(.46,.46),(.66,.06)],.1,m,(0,0,.2),(-90,0,0),bev=.05);poly([(-.2,.1),(-.24,-.6),(0,-.72),(.24,-.6),(.2,.1)],.12,m,(0,0,.16),(-90,0,0),bev=.07)
        if k=='corn':
            m=M('#FFC933',.25,.2,.8)
            for x,y,a in((-.42,.2,20),(.42,.3,-30),(.02,-.42,70),(.0,.72,10)):ell(m,(x,y,.2),(.34,.27,.22),(0,0,a))
        if k=='onion':
            for r,c in((.78,'#8E4B9E'),(.55,'#C89AD6'),(.33,'#F0DFF5')):torus(r,.1,M(c,.25,.2,.7),(0,0,.12+(.78-r)*.1))
        if k=='pepper':
            g=M('#2E9A48',.2,.1,.9)
            P=[((.62+.16*math.cos(3*a))*math.cos(a),(.62+.16*math.cos(3*a))*math.sin(a)) for a in[i/36*2*math.pi for i in range(36)]]
            c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';s=c.splines.new('POLY');s.points.add(35)
            for p,(x,y) in zip(s.points,P):p.co=(x,y,.16,1)
            s.use_cyclic_u=True;c.bevel_depth=.15;c.bevel_resolution=8;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);o.data.materials.append(g)
        if k=='tomato':
            cyl(.88,.2,M('#D5301F',.2,.1,.9),(0,0,0),bev=.09);cyl(.7,.03,M('#F2664C',.3,.2,.6),(0,0,.19),bev=.01)
            for a in range(0,360,60):x,y=math.cos(math.radians(a)),math.sin(math.radians(a));ell(M('#F9A58C',.3),(x*.42,y*.42,.22),(.17,.12,.04),(0,0,a));ell(M('#FFE3A0',.3),(x*.44,y*.44,.255),(.06,.035,.02),(0,0,a))
        if k=='tuna':
            random.seed(3)
            for x,y,s,a in((-.3,.15,.5,25),(.32,.05,.46,-20),(0,-.3,.4,80)):ell(mat('#E3B597',.6,.3,.15),(x,y,.17),(s,s*.62,.2),(0,0,a));ell(mat('#F3D4BE',.6,.3,.1),(x+.03,y+.05,.27),(s*.6,s*.3,.12),(0,0,a))
        if k=='basil':
            g=M('#2F8F3E',.35,.1,.5)
            for a,s in((18,1),(-130,.72)):
                o=grid(16,12,lambda u,v,s=s:((v-.5)*2*.46*s*math.sin(math.pi*u**.8)*1,(u*1.35-.1)*s,.16+.14*math.sin(math.pi*u)-.22*abs(v-.5)*math.sin(math.pi*u)),g,.05);o.rotation_euler=(0,0,math.radians(a))
        L(1.05,1.05);ortho((0,-2.2,10),(0,0 if k!='basil' else .2,.12),2.35)
    return f
def oven():
    B=M('#E8EDF8',.45);N=M(NAVY,.35);br=M('#C9764A',.6)
    box(4.6,2.6,3.5,B,(0,0,0),r=.4);box(4.9,2.8,.4,N,(0,0,3.35),r=.16);cyl(.4,1.2,N,(1.5,.2,3.6),bev=.1)
    # mouth
    for i in range(11):
        a=math.pi*i/10;box(.5,.36,.42,br,(1.62*math.cos(a),-1.28,1.25+1.5*math.sin(a)-.2),(0,-math.degrees(a)+90,0),r=.08)
    o=cyl(1.4,.1,mat('#2A1512',.9,0,0),(0,-1.36,1.35),(90,0,0),bev=0)
    m=bpy.data.materials.new('fire');m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Emission Color'].default_value=lin('#FF8A2A');b.inputs['Emission Strength'].default_value=3.2
    cyl(1.12,.04,m,(0,-1.44,1.3),(90,0,0),bev=0)
    box(3.5,.5,.18,N,(0,-1.45,.9),r=.07);g=group([],(0,0,0))
    cyl(1.05,.12,mat('#D9964A',.6,.1,.05),(0,-1.75,1.1),(12,0,0),bev=.05);cyl(.86,.08,mat('#F6BE4C',.4,.2,.3),(0,-1.77,1.2),(12,0,0),bev=.03)
    for x,y in((-.4,-1.75),(.35,-1.95),(.1,-1.55)):ball(.12,M('#D5301F'),(x,y,1.27+(y+1.75)*.2))
    for x in(-1.8,-1.35):ball(.13,gold(),(x,-1.36,3.05))
    L(1,1);cam((0,-13,4.2),(0,-.4,1.95),62)
# ---- customers ----
AN=dict(bear=('#B9773F','#F0CFA0'),rabbit=('#EDEBF4','#FFFFFF'),cat=('#F0A24C','#FFE6C6'),fox=('#E8743A','#FFF3E6'),panda=('#FAFAFA','#FFFFFF'),penguin=('#26346B','#FFFFFF'))
def animal(k,mood):
    def f():
        c,c2=AN[k];H=mat(c,.6,.15,.05);W=mat(c2,.6,.15,.05);D=M('#1B2140',.15,0,1);P=mat('#FFB9C6',.55,.2,.05);K=mat('#2A2D45',.55,.1,.05)
        ell(H,(0,0,0),(1.3,1.12,1.18))
        E={'bear':(H,mat('#EBC08C',.6)),'panda':(K,None),'rabbit':(H,P),'cat':(H,P),'fox':(H,K),'penguin':(None,None)}[k]
        for s in(-1,1):
            if k in('bear','panda'):
                ell(E[0],(s*.93,.05,.92),(.42,.3,.42))
                if E[1]:ell(E[1],(s*.93,-.14,.92),(.25,.18,.25))
            if k=='rabbit':ell(H,(s*.45,.1,1.75),(.26,.2,.92),(0,s*9,0));ell(P,(s*.45,-.05,1.75),(.14,.1,.7),(0,s*9,0))
            if k in('cat','fox'):
                poly([(-.42,-.3),(0,.62 if k=='cat' else .8),(.42,-.3)],.16,H,(s*.8,0,1.0),(0,s*22,0),bev=.13,h='VECTOR');poly([(-.22,-.2),(0,.36 if k=='cat' else .3),(.22,-.2)],.06,P if k=='cat' else W,(s*.8,-.2,.98),(0,s*22,0),bev=.05,h='VECTOR')
                if k=='fox':ell(K,(s*1.1,-.02,1.76),(.13,.17,.2),(0,s*22,0))
        if k=='penguin':ell(W,(-.42,-.42,.02),(.66,.76,.72));ell(W,(.42,-.42,.02),(.66,.76,.72));ell(W,(0,-.42,-.34),(.86,.78,.62))
        elif k=='fox':
            for s in(-1,1):ell(W,(s*.52,-.52,-.32),(.66,.6,.52))
            ell(H,(0,-.75,.12),(.4,.5,.4));ell(W,(0,-.98,-.18),(.46,.42,.3))
        else:ell(W,(0,-.86,-.3),(.56,.42,.4))
        if k=='panda':
            for s in(-1,1):ell(K,(s*.5,-.9,.2),(.3,.22,.38),(0,s*-28,0))
        for s in(-1,1):
            ex,ey,ez=s*.48,-1.04 if k!='panda' else -1.1,.22
            if mood=='happy':
                for i in range(15):
                    a=math.pi*i/14;ball(.05,D if k!='panda' else M('#FFFFFF'),(ex+.15*math.cos(a),ey-.05,ez-.03+.14*math.sin(a)))
            else:ell(D,(ex,ey,ez),(.15,.1,.18));ball(.05,M('#FFFFFF',.1),(ex+.05,ey-.1,ez+.07))
            if mood=='happy' and k!='penguin':ell(mat('#FF9FAE',.7,.2,0),(s*.82,-.86,-.12),(.16,.08,.1))
            if mood=='sad':box(.36,.07,.08,D,(s*.5,-1.03,.52),(0,s*22,0),r=.03)
        if k=='penguin':
            cyl(.3,.55,M('#F2A63A',.35),(0,-1.1,.02),(98,0,0),bev=.05,r2=.06);mz,my=-.42,-1.2
        else:ell(D if k not in('rabbit','cat') else M('#F07C92',.3),(0,-1.36 if k!='rabbit' else -1.28,-.14 if k!='fox' else -.02),(.17,.11,.12));mz,my=-.44,-1.24
        for i in range(17):
            t=i/8-1;z=mz+(.12*t*t if mood!='sad' else -.12*t*t+.04);w=.3 if mood=='happy' else .2
            if mood=='happy':z=mz-.02+.17*t*t
            ball(.036,D,(t*w,my-.03+.05*abs(t),z))
        ball(.01,D,(0,0,0));cy=.72 if k=='rabbit' else (.3 if k in('cat','fox') else .08)
        L(1,1.05);ortho((0,-12,1.1),(0,0,cy),{'rabbit':4.15,'fox':3.45,'cat':3.3}.get(k,3.1))
    return f
S=dict(boat=(boat,560,420),bed=(bed,1400,330),cloud=(cloud,360,200),car_red=(cartop('#E4573D'),130,250),car_blue=(cartop('#3E6BD0'),130,250),pz_raw=(pizza(False),640,640),pz_baked=(pizza(True),640,640),oven=(oven,640,560))
for i,(a,b) in enumerate((('#F2884B','#C9552A'),('#5B8DE8','#2C4FA8'),('#F4C04E','#C98A2B'),('#E7655C','#A93A3A'),('#5CC39C','#2A8568'),('#A08BDC','#6450A8'))):S[f'fish{i}']=(fish(a,b),420,250)
for k in('olive','mush','corn','onion','pepper','tomato','tuna','basil'):S['tp_'+k]=(top(k),130,130)
for k in AN:
    for m in('ok','happy','sad'):S[f'an_{k}_{m}']=(animal(k,m),240,240)
exec(open('gm/cards.py').read()) if os.path.exists('gm/cards.py') else None
if __name__=='__main__':
    sc,sm=int(sys.argv[1]),int(sys.argv[2]);names=[n for a in sys.argv[3:] for n in S if n==a or (a.endswith('*') and n.startswith(a[:-1]))]
    for n in names:
        f,w,h=S[n];reset();f();s=bpy.context.scene;s.render.film_transparent=n[:2]!='c_';s.render.image_settings.color_mode='RGBA';render('../gm/out/'+n,w,h,sm,sc)
