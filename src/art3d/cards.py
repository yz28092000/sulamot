
def tree3(x,y,s=1,c='#35A37E'):
    cyl(.14*s,.7*s,M('#9A6A42',.6),(x,y,0),bev=0);ell(M(c,.55),(x,y,1.25*s),(.72*s,.72*s,.8*s));ell(M(c,.55),(x+.3*s,y-.2,.95*s),(.45*s,.45*s,.45*s))
def c_race():
    stage('#CFE0FA');gr=M('#8FD3B0',.8,0,0);grid(2,2,lambda u,v:((u-.5)*70,v*40-14,.01),gr)
    grid(2,2,lambda u,v:((u-.5)*70,(v-.5)*4.6,.03),M('#59648C',.75,0,0))
    for i in range(-14,15):box(1,.34,.1,M('#E4573D' if i%2 else IV,.5),(i,-2.45,0),r=.04);box(1,.34,.1,M('#E4573D' if i%2 else IV,.5),(i,2.45,0),r=.04)
    for i in range(-9,10):box(.9,.1,.02,M(IV,.5),(i*1.8,0,.06),r=.005)
    a=set(o.name for o in bpy.data.objects);carbody('#E4573D');g1=group([o for o in bpy.data.objects if o.name not in a and o.parent is None],(-1.5,-1.15,.06),(0,0,90),.78)
    a=set(o.name for o in bpy.data.objects);carbody('#3E6BD0');group([o for o in bpy.data.objects if o.name not in a and o.parent is None],(2.0,1.15,.06),(0,0,90),.78)
    for x,y,s,c in((-6,4.6,1.3,'#35A37E'),(-3.4,5.4,1.6,'#4DB892'),(5.6,4.7,1.4,'#35A37E'),(3.2,5.8,1.7,'#4DB892'),(0.2,5.6,1.2,'#35A37E'),(8,5.5,1.6,'#4DB892'),(-8.6,5.4,1.7,'#35A37E')):tree3(x,y,s,c)
    L();cam((-3.2,-15,7.2),(.2,.9,.95),50)
def c_fish():
    stage('#5BA9E6');
    S=M('#E9D3A0',.8,.05,0);ell(S,(0,1,-1.55),(14,5,1.75));
    G=M('#2F9E7E',.45);G2=M('#55C39A',.45)
    for i,(k,(x,z,sc)) in enumerate(((('#F2884B','#C9552A'),(-1.9,2.5,1.0)),(('#F4C04E','#C98A2B'),(2.1,1.7,.85)),(('#A9C3EE','#5B78C4'),(4.5,3.3,.62)))):
        a=set(o.name for o in bpy.data.objects);b1,b2=M(k[0]),M(k[1])
        ell(b1,(0,0,0),(1.5,.55,.78));ell(M(IV,.4),(.05,-.05,-.22),(1.32,.52,.55));poly([(-1.25,0),(-2.1,.72),(-1.95,.1),(-1.95,-.1),(-2.1,-.72)],.1,b2,(0,0,0),bev=.09);poly([(-.7,.5),(-.45,1.08),(.25,1.0),(.75,.5),(0,.45)],.08,b2,(0,0,.08),bev=.07)
        ball(.2,M('#FFFFFF',.2),(1.02,-.4,.2));ball(.115,M('#141B3A',.15),(1.07,-.56,.21));ball(.035,M('#FFFFFF',.1),(1.11,-.665,.26))
        group([o for o in bpy.data.objects if o.name not in a and o.parent is None],(x,-.5,z),(0,-6 if i%2 else 5,-10),sc)
    for x,h,m,k in((-6.4,2.2,G,0),(-5.6,1.5,G2,2),(5.9,2.0,G,4),(.4,1.2,G2,1)):
        for j in range(3):
            c=bpy.data.curves.new('w','CURVE');c.dimensions='3D';sp=c.splines.new('NURBS');sp.points.add(5)
            for i in range(6):sp.points[i].co=(x+(j-1)*.3+math.sin(i*1.3+k+j)*.18,.2,.05+i/5*h*(1-.25*abs(j-1)),1)
            sp.use_endpoint_u=True;c.bevel_depth=.12;c.bevel_resolution=6;c.use_fill_caps=True;o=bpy.data.objects.new('w',c);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    for x,r in((-3.6,.5),(3.6,.62),(-3,.3)):ell(M('#7E8FBF',.55),(x,-.3,.3),(r*1.25,r,r*.85))
    for x,z,r in((-.1,3.4,.16),(.2,3.9,.1),(3.7,2.6,.13),(3.9,3.0,.08),(-4.1,3.2,.14)):ball(r,mat('#E8F4FF',.05,.3,1),(x,-.8,z))
    g=gold();cyl(.02,3,M(IV),(-.0,-.6,2.6),bev=0) if 0 else None
    L(1,1);cam((0,-14,3.4),(.5,0,2.05),50)
def c_pizza():
    stage('#F3E3CF');bd=mat('#D8A266',.55,.05,.15,wood=True,c2='#C08548')
    cyl(3.5,.22,bd,(0,0,0),bev=.09,v=128);a=set(o.name for o in bpy.data.objects);crust(True)
    random.seed(8)
    for i,(x,y) in enumerate(((-1.2,.9),(.9,1.3),(1.5,-.6),(-.5,-1.4),(-1.7,-.5),(.2,.1))):
        cyl(.5,.12,M('#D5301F',.2,.1,.9),(x,y,.42),bev=.05);cyl(.4,.02,M('#F2664C',.3),(x,y,.535),bev=.005)
    for x,y in((-.3,1.6),(1.7,.5),(.7,-1.5),(-1.3,-1.3),(-.7,-.1)):torus(.22,.12,M('#2C2A3E',.18,0,.9),(x,y,.5))
    for x,y,r in((.2,.9,20),(-1.8,.4,120),(.9,-.4,230)):
        g=M('#2F8F3E',.35,.1,.5);o=grid(16,12,lambda u,v:((v-.5)*.8*math.sin(math.pi*u**.8),u*1.0-.4,.52+.12*math.sin(math.pi*u)-.2*abs(v-.5)*math.sin(math.pi*u)),g,.05);o.location=(x,y,0);o.rotation_euler=(0,0,math.radians(r))
        o.location=(x,y,0)
    group([o for o in bpy.data.objects if o.name not in a and o.parent is None],(0,0,.2),(0,0,0),1.0)
    ball(.62,M('#D5301F',.2,.1,.9),(-4.6,-.9,.6));ell(M('#2F8F3E'),(-4.6,-.9,1.2),(.3,.3,.07));ball(.5,M('#D5301F',.2,.1,.9),(-5.5,.3,.5));ell(M('#2F8F3E'),(-5.5,.3,.98),(.24,.24,.06))
    cyl(.5,1.2,M('#F6E3B0',.3),(4.9,.4,0),bev=.1);cyl(.54,.26,M(NAVY),(4.9,.4,1.15),bev=.08)
    L();cam((0,-12.5,8.6),(0,0,.45),50)
S.update(c_race=(c_race,640,300),c_fish=(c_fish,640,300),c_pizza=(c_pizza,640,300))
