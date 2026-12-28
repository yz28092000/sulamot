import bpy,math,random
from mathutils import Vector,Euler
def lin(h):
    h=h.lstrip('#');r=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in r)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(c,rough=.38,sss=.12,coat=.25,metal=0,wood=False,c2=None):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=rough
    b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.12,.08,.06);b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.2;b.inputs['Metallic'].default_value=metal
    if wood:
        t=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(9,9,.7);ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.2;ns.inputs['Detail'].default_value=8
        cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.35;cr.color_ramp.elements[1].position=.68;cr.color_ramp.elements[0].color=lin(c2 or '#C98A4B');cr.color_ramp.elements[1].color=lin(c)
        l.new(t.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],ns.inputs['Vector']);l.new(ns.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],b.inputs['Base Color'])
    return m
def put(o,m=None,loc=(0,0,0),rot=(0,0,0)):
    o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if m:o.data.materials.clear();o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def letter(ch,m,size=2,loc=(0,0,0),rot=(0,0,0),depth=.3,bev=.09,font='rubik7'):
    """stands on its base at loc, centred in x"""
    c=bpy.data.curves.new('t','FONT');c.body=ch;font='heebo8' if ch=='ד' else font;c.font=bpy.data.fonts.load(f'/home/claude/studio/fonts/{font}.ttf',check_existing=True)
    c.size=size;c.extrude=depth*size/2-bev*size/2;c.bevel_depth=bev*size/2;c.bevel_resolution=6;c.resolution_u=24;c.offset=0 if ch=='ד' else -bev*size/2*.45
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    xs=[v.co.x for v in me.vertices];ys=[v.co.y for v in me.vertices];cx=(min(xs)+max(xs))/2;y0=min(ys)
    for v in me.vertices:x,y,z=v.co;v.co=(x-cx,-z,y-y0)
    o=bpy.data.objects.new('L',me);bpy.context.collection.objects.link(o);me.update()
    md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=.0085*size;md.use_smooth_shade=True;sm=o.modifiers.new('sm','SMOOTH');sm.factor=.5;sm.iterations=6
    return put(o,m,loc,rot)
def box(sx,sy,sz,m,loc=(0,0,0),rot=(0,0,0),r=.06,base=True):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data=o.data.copy()
    for v in o.data.vertices:v.co=(v.co.x*sx,v.co.y*sy,(v.co.z+(.5 if base else 0))*sz)
    b=o.modifiers.new('b','BEVEL');b.width=r;b.segments=8;smooth(o);return put(o,m,loc,rot)
def cyl(r,h,m,loc=(0,0,0),rot=(0,0,0),bev=.03,v=64,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v)
    o=bpy.context.object
    for q in o.data.vertices:q.co.z+=h/2
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5;b.limit_method='ANGLE'
    smooth(o);return put(o,m,loc,rot)
def ball(r,m,loc,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=64,ring_count=40);o=bpy.context.object;o.scale=s;smooth(o)
    o.location=loc;o.data.materials.append(m);return o
def star(m,size,loc,rot=(0,0,0)):
    c=bpy.data.curves.new('s','CURVE');c.dimensions='2D';c.fill_mode='BOTH';s=c.splines.new('POLY')
    from shapely.geometry import Polygon
    P=[((1.0 if i%2==0 else .54)*size*math.cos(math.pi/2+i*math.pi/5),(1.0 if i%2==0 else .54)*size*math.sin(math.pi/2+i*math.pi/5)) for i in range(10)]
    q=Polygon(P).buffer(-.13*size,quad_segs=24).buffer(.26*size,quad_segs=24).buffer(-.13*size,quad_segs=24).simplify(.0005);X=list(q.exterior.coords)[:-1];s.points.add(len(X)-1)
    for i,(x,y) in enumerate(X):s.points[i].co=(x,y,0,1)
    s.use_cyclic_u=True;c.extrude=.06*size;c.bevel_depth=.12*size;c.bevel_resolution=10;c.offset=-.05*size
    o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o)
    return put(o,m,loc,(rot[0]+90,rot[1],rot[2]))
def grid(nx,ny,fn,m,thick=0):
    vs=[fn(i/nx,j/ny) for i in range(nx+1) for j in range(ny+1)];fs=[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)]
    me=bpy.data.meshes.new('g');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('g',me);bpy.context.collection.objects.link(o);smooth(o);me.materials.append(m)
    if thick:
        s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=-1
    return o
def group(objs,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(sc,)*3;return e
def book(cover,w=2,d=2.7,loc=(0,0,0),rot=(0,0,0),sc=1,lines=True,ink='#5B6B94'):
    P=mat('#FFFDF6',.7,.1,0);C=mat(cover,.45);I=mat(ink,.8,0,0);A=mat('#FF8A5C',.8,0,0);os=[]
    os.append(box(2*w+.24,d+.24,.09,C,r=.04))
    prof=lambda x,k:.10+.05*k+(.10+.055*k)*math.sin(math.pi*min(1,x**.55))*(1-.25*x)+.03*x*0
    for s in (-1,1):
        for k in range(8):
            ww=w-.012*(7-k)
            os.append(grid(40,2,lambda u,v,k=k,ww=ww:(s*u*ww,(v-.5)*d,prof(u,k)-(0 if u>.02 else .05)),P,.034))
        if lines:
            random.seed(4 if s>0 else 9)
            for j in range(9):
                y=d/2-.38-j*.235;ln=random.uniform(.62,.8) if j%4==3 else .82
                a,b=(.09,.09+ln) ;
                if s>0:a,b=.91-ln,.91
                os.append(grid(24,1,lambda u,v,y=y,a=a,b=b:(s*(a+(b-a)*u)*w,y+(v-.5)*(.13 if j==0 else .07),prof(a+(b-a)*u,7)+.006),A if j==0 else I))
    return group(os,loc,rot,sc)
def ladder(h,loc,rot,w=.95,rungs=7,m=None,m2=None,r=.075):
    m=m or mat('#F0C48A',.5,.05,.15,wood=True,c2='#D79A58');os=[]
    for s in(-1,1):os.append(box(r*2,r*2.2,h,m,(s*w/2,0,0),r=.05))
    for i in range(rungs):
        z=h*(i+.7)/(rungs+.35);os.append(cyl(.062,w,m2 or m,(-w/2,0,z),(0,90,0),bev=0))
    return group(os,loc,rot)
def pencil(c,L,loc,rot,sc=1):
    os=[cyl(.2,L,mat(c,.35),(0,0,.42),bev=.03,v=6),cyl(.012+.03,.12,mat('#26304F',.4),(0,0,0),bev=0,r2=.075),cyl(.07,.32,mat('#F3CFA0',.6,.1,0),(0,0,.11),bev=0,r2=.19),cyl(.205,.2,mat('#D9DEE8',.25,0,.3,1),(0,0,L+.4)),cyl(.19,.24,mat('#FF8FA0',.6),(0,0,L+.58),bev=.08)]
    for p in os[0].data.polygons:p.use_smooth=False
    return group(os,loc,rot,sc)
def stage(bg,rough=.75):
    m=mat(bg,rough,0,0)
    pts=[(-60,0),(9,0)]+[(9+5*math.sin(a),5-5*math.cos(a)) for a in [i*math.pi/2/24 for i in range(1,25)]]+[(14,60)]
    grid(1,len(pts)-1,lambda u,v:((u-.5)*160,pts[round(v*(len(pts)-1))][0],pts[round(v*(len(pts)-1))][1]),m)
def light(loc,tgt,size,e,c='#FFFFFF'):
    d=bpy.data.lights.new('a','AREA');d.shape='DISK';d.size=size;d.energy=e;d.color=lin(c)[:3];o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def lights(k=1,amb=.55):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');b.inputs[0].default_value=lin('#EAF2FF');b.inputs[1].default_value=amb
    light((-7,-8,10),(0,0,1),5,1500*k,'#FFF1DC');light((9,-7,6),(0,0,1.5),8,420*k,'#DDE9FF');light((3,7,9),(0,0,2),4,650*k,'#FFFFFF')
def cam(loc,tgt,lens=70,sx=0,sy=0,dof=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.shift_x=sx;c.shift_y=sy;c.clip_end=500
    if dof:c.dof.use_dof=True;c.dof.focus_distance=(Vector(tgt)-Vector(loc)).length;c.dof.aperture_fstop=dof
    bpy.context.scene.camera=o
def render(name,w,h,samples=96,scale=100,exp=0):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03
    s.cycles.max_bounces=6;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=scale;s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=exp
    s.render.image_settings.file_format='PNG';s.render.filepath=f'/home/claude/studio/out/{name}.png';bpy.ops.render.render(write_still=True)
