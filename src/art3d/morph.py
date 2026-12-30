# pictures of the word-parts games (mtrain mfact mstreet): python3 gm/morph.py <scale> <samples> <names|all>; then conv_morph
exec(open('/home/claude/studio/gm/spr.py').read().split("if __name__=='__main__':")[0])
SK=dict(K);K={};KS=K
def wh(x,y,r=.3):cyl(r,.18,c_('navy'),(x,y+.09,r),(90,0,0),bev=.05);cyl(r*.48,.22,gold(),(x,y+.11,r),(90,0,0),bev=.03)
def lcar(c):
    box(1.5,1.1,.22,c_('navy'),(0,0,.42),r=.07);box(1.42,1.2,1.42,c_(c,.32),(0,0,.62),r=.2)
    for x in(-.42,.42):wh(x,-.5)
def llo():prop(loco,(0,0,0),(0,0,180))
for n,c in(('mtf0','iv'),('mtf1','blue'),('mtf2','red'),('mtf3','green')):sp(n,200,264,lambda c=c:lcar(c),2.14,(0,0,1.03),.02)
def llof():
    def f():
        loco()
    prop(f,(0,0,0),(0,0,180))
sp('mtl',420,340,llof,3.6,(0,0,1.45),.03)
def cube():box(1.5,1.5,1.5,c_('gold',.3),(0,0,0),r=.22)
sp('mfb',160,160,cube,1.75,(0,0,.75),.02)
def mach():
    b=c_('teal',.3);n=c_('navy');g=gold()
    box(5.0,2,3.3,b,(0,0,.35),r=.28);box(5.3,2.2,.4,n,(0,0,0),r=.14)
    poly([(-1.3,1.2),(1.3,1.2),(.6,0),(-.6,0)],1.4,g,(1.2,0,3.6),bev=.08,h='VECTOR');box(2.8,1.7,.24,c_('org'),(1.2,0,4.75),r=.1)
    box(3.5,.16,1.75,n,(0,-1.0,1.35),r=.2);box(3.2,.12,1.45,M('#F7FAFF',.35),(0,-1.09,1.5),r=.15)
    cyl(.3,1.5,c_('red'),(-1.5,.2,3.6),bev=.06,r2=.24);box(.8,.8,.18,c_('iv'),(-1.5,.2,5.02),r=.07)
    for i,c in enumerate(('red','gold','lime')):ball(.17,M(C[c],.15,.1,1),(-.55+i*.55,-1.04,.92))
    cyl(.5,.14,g,(2.5,-.4,1.2),(0,90,0),bev=.04);cyl(.09,1.1,n,(2.72,-.4,1.2),(0,20,0),bev=.02);ball(.2,c_('red'),(3.08,-.4,2.25))
    box(.5,1.2,1.0,n,(-2.45,-.1,.55),r=.1)
    for x,z,r in((-1.5,5.55,.3),(-1.2,5.95,.4)):ball(r,M('#FFFFFF',.7,.2,0),(x,.2,z))
sp('mfm',760,740,mach,6.75,(.1,0,3.2),.05)
def belt():
    box(9,1.2,.4,c_('navy'),(0,0,.3),r=.18)
    for i in range(11):cyl(.24,1.3,c_('grey',.25),(-4+i*.8,.65,.42),(90,0,0),bev=.04)
    for x in(-3.6,0,3.6):box(.3,.8,.42,c_('brown'),(x,0,-.1),r=.05)
sp('mfv',900,110,belt,9.3,(0,0,.32),.03)
def crate():
    w=c_('wood',.5);box(2.4,1.6,1.2,w,(0,0,0),r=.08)
    for z in(.12,.72):box(2.5,1.7,.32,c_('brown',.5),(0,0,z),r=.05)
sp('mfc',300,170,crate,2.8,(0,0,.62),.12)
def roofprop(k):
    if k==0:ell(c_('gold',.25),(0,0,.1),(.62,.6,.5));cyl(.8,.1,c_('gold',.25),(0,-.05,0),bev=.04)
    if k==1:prop(hammer,(0,0,0),(0,28,0),.42)
    if k==2:prop(lambda:(cyl(.05,.9,c_('red'),(0,0,0),bev=0,r2=.5),ball(.52,c_('red'),(0,0,1.1)),ball(.2,c_('iv'),(0,-.42,1.15))),(0,0,-.1),sc=.95)
    if k==3:cyl(.17,1.15,c_('iv',.2),(0,0,.25),bev=.14);cyl(.07,.7,c_('red',.2),(0,-.15,.25),bev=.03);ball(.31,c_('red',.2),(0,-.02,.25))
    if k==4:prop(lambda:flowerless(),(0,0,.15),sc=.72)
def flowerless():poly([(.35,1.3),(-.65,.35),(-.1,.35),(-.35,-.3),(.65,.65),(.1,.65),(.5,1.3)],.32,gold(),(0,0,.1),bev=.07,h='VECTOR')
def hou(k):
    wall,rf=(('#F3D9B1','red'),('#CFE0FA','blue'),('#D3F0DD','green'),('#F9D6DE','pur'),('#FBE6B8','org'))[k]
    box(3.7,2,2.75,c_(wall),(0,0,0),r=.14);box(3.95,2.2,.16,c_('iv'),(0,0,0),r=.05)
    poly([(-2.25,0),(-1.35,1.15),(1.35,1.15),(2.25,0)],2.3,c_(rf,.3),(0,0,2.7),bev=.1,h='VECTOR');roofprop_=prop(lambda:roofprop(k),(0,-.2,3.95),sc=.95)
    box(3.1,.16,1.05,c_('navy'),(0,-1.04,1.55),r=.13);box(2.9,.12,.85,M('#FFFDF6',.5),(0,-1.12,1.65),r=.1)
    box(.8,.14,1.3,c_('brown'),(0,-1.02,0),r=.08);ball(.07,gold(),(.24,-1.14,.62))
    for q in(-1,1):box(.72,.1,.68,M('#BFE0FF',.1,0,1),(q*1.15,-1.02,.55),r=.07);box(.86,.2,.12,c_('iv'),(q*1.15,-1.08,.42),r=.04)
for k in range(5):sp('msh%d'%k,480,560,lambda k=k:hou(k),5.5,(0,0,2.55),.04)
def van():
    b=c_('gold',.28);box(3.6,1.7,2.0,b,(.45,0,.5),r=.2);box(1.3,1.6,1.25,c_('red',.28),(-1.85,0,.5),r=.18);box(.7,.08,.6,M('#CFE3FF',.1,0,1),(-1.95,-.8,1.05),r=.08)
    box(3.15,.1,1.3,M('#FFFDF6',.5),(.45,-.86,.88),r=.12);box(5.0,1.6,.2,c_('navy'),(0,0,.4),r=.08)
    for x in(-1.6,1.4):wh(x,-.82,.44)
    ball(.12,M('#FFF2B8',.1,.1,1),(-2.5,-.45,.85))
sp('msv',560,300,van,5.35,(-.1,0,1.3),.03)
CD={}
def card(bg,view=None):
    def d(f):
        def g():
            stage(bg);f();globals()['L']();v=view or((0,-14,4.4),(0,0,1.75),50);cam(*v)
        CD[f.__name__[2:]]=(g,640,300);return f
    return d
far=((0,-15,5.6),(0,.4,1.7),50)
@card('#CDE6F5',far)
def k_mtrain():
    hills();rail(-9,9);prop(loco,(4.1,0,.12),(0,0,180),.98)
    for i,(c,ch) in enumerate((('blue','ב'),('red','ג'),('red','ן'),('green','י'))):
        x=1.5-i*1.72-(.35 if i in(1,2) else 0)-(.7 if i==3 else 0);prop(lambda c=c:lcar(c),(x,0,.12),(0,0,0),1.05);word(ch,c_('iv'),1.35,(x,-.7,.98),depth=.2)
    for x,z,r in((4.7,3.0,.3),(4.2,3.55,.42),(3.4,4.0,.55)):ball(r,M('#FFFFFF',.7,.2,0),(x,0,z))
@card('#DDD6F5')
def k_mfact():
    prop(mach,(-2.6,.9,-.1),sc=.64);prop(belt,(2.4,-.6,0),sc=.62)
    for i,(c,ch) in enumerate((('red','ס'),('gold','פ'),('blue','ר'))):tile(ch,c,(3.9-i*1.45,-.6,.5),(0,0,0),1.0,'iv' if c!='gold' else 'navy')
@card('#CFE8F8',far)
def k_mstreet():
    hills()
    for i,(k,x) in enumerate(((0,-3.9),(1,0),(2,3.9))):prop(lambda k=k:hou(k),(x,1.2,0),sc=.78)
    prop(van,(.4,-2.0,0),sc=.55)
if __name__=='__main__':
    sc,sm=int(sys.argv[1]),int(sys.argv[2]);A_={**K,**{'c_'+k:v for k,v in CD.items()}};names=[n for a in sys.argv[3:] for n in A_ if n==a or a=='all' or (a.endswith('*') and n.startswith(a[:-1]))]
    for n in names:
        try:
            f,w,h=A_[n];reset();f();s=bpy.context.scene;q=n[:2]!='c_';s.render.film_transparent=q
            if q:s.render.image_settings.color_mode='RGBA'
            render('../gm/mo/'+n,w,h,sm,sc);print('OKK',n,flush=True)
        except Exception as e:
            import traceback;print('BAD',n,traceback.format_exc()[-500:],flush=True)
