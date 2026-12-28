import sys,os,time;sys.path.insert(0,'/home/claude/studio')
exec(open('/home/claude/studio/gm/props.py').read())
K={}
def sp(n,w,h,f,scale,tgt=(0,0,1),el=.12,top=False,amb=1.0,k=1.05):
    def g():
        f();L(k,amb)
        if top:ortho((tgt[0],tgt[1]-.001,14),tgt,scale)
        else:ortho((tgt[0],-14,tgt[2]+14*el),tgt,scale)
    K[n]=(g,w,h)
P=lambda f,*a,**k:(lambda:prop(f,*a,**k))
sp('tgt',240,240,target3,3.3,(0,0,0),0)
sp('bow',160,320,bow,3.8,(-.2,0,0),0)
sp('arw',300,80,lambda:arrow3(2.6),3.2,(1.4,0,0),0)
sp('hab',300,460,hotair,5.9,(0,0,2.6),.05)
sp('ringg',150,320,lambda:torus(1.3,.17,c_('green',.25),(0,0,0),(90,0,66)),3.1,(0,0,0),0)
sp('ringr',150,320,lambda:torus(1.3,.17,c_('red',.25),(0,0,0),(90,0,66)),3.1,(0,0,0),0)
def cartf():prop(cart);rocks(0,0,1.75,9,'#F2BC58');box(1.0,.1,.62,c_('iv'),(0,-.72,.86),r=.12)
sp('cart',260,240,cartf,2.9,(0,0,1.2),.1)
sp('cho',280,280,lambda:chest(True),3.0,(0,0,1.1),.25)
def chc():
    w=c_('brown',.5);box(2.4,1.5,1.1,w,(0,0,0),r=.1);cyl(.74,2.4,w,(-1.2,0,1.05),(0,90,0),bev=.08)
    for x in(-.8,.8):box(.24,1.58,1.16,gold(),(x,0,-.02),r=.05);cyl(.78,.24,gold(),(x-.12,0,1.05),(0,90,0),bev=.03)
    box(.36,.1,.42,gold(),(0,-.78,.85),r=.05)
sp('chc',280,280,chc,3.0,(0,0,1.0),.25)
def sand():
    m=M('#E2BE85',.9);ell(m,(0,0,0),(1.6,1,1.15));ell(m,(-1.0,-.2,0),(.9,.8,.6));ell(m,(1.05,-.1,0),(.85,.8,.55))
    random.seed(2)
    for i in range(10):ball(.07,M('#C79C5C',.9),(random.uniform(-1,1),-.95,random.uniform(.1,.6)))
sp('sand',300,170,sand,3.8,(0,0,.45),.15)
def lily():leaf(1.5)
sp('lily',320,230,lily,3.4,(0,0,0),.95)
sp('frog',240,240,frog,3.0,(0,0,1.0),.18)
sp('flw',150,130,lambda:flower('pink',(0,0,0),.1,1,2),1.9,(0,0,.1),1.0)
sp('mole',240,300,mole,2.75,(0,0,1.0),.05)
def moleg():
    g=mat('#F2BC58',.35,.05,.5);D=M('#1B2140',.15,0,1);s=M('#FFF1C2',.6);ell(g,(0,0,.9),(.85,.75,1.15));ell(s,(0,-.42,.75),(.55,.42,.7));ell(s,(0,-.72,1.4),(.42,.34,.27));ell(M('#F07C92',.25),(0,-1.04,1.46),(.18,.13,.14))
    for q in(-1,1):
        for i in range(9):a=math.pi*i/8;ball(.035,D,(q*.32+.11*math.cos(a),-.76,1.68+.1*math.sin(a)))
        ell(s,(q*.78,-.5,.75),(.24,.26,.18))
sp('moleg',240,300,moleg,2.75,(0,0,1.0),.05)
sp('hole',300,130,lambda:hole(1.2),3.1,(0,0,0),.6)
sp('ham',240,300,hammer,3.6,(-.05,0,1.5),.05)
sp('snh',240,220,shead,2.7,(.25,0,0),top=True)
for n,c in(('sn1','#4DB05F'),('sn2','gold')):sp(n,120,120,lambda c=c:ball(1,M(C.get(c,c),.3,.1,.7),(0,0,0)),2.05,(0,0,0),top=True)
sp('apl',200,220,apple,2.35,(0,0,1.0),.05)
for n,k,c,m in(('pb','bear','blue','happy'),('pr','fox','red','ok'),('pg','cat','gold','ok'),('pu','penguin','pur','happy')):sp(n,180,280,lambda k=k,c=c,m=m:fig(k,c,(0,0,0),(0,0,0),1,m),3.6 if k!='fox' else 3.9,(0,0,1.65 if k!='fox' else 1.8),.1)
sp('sball',130,130,soccerball,1.28,(0,0,.6),.1)
sp('e_tgt',200,260,tstand,4.2,(0,0,2.0),.05)
FL=(0,0,180)
def flipx(f):return lambda:prop(f,(0,0,0),FL)
def drone():
    d=c_('#6C7899',.35);ell(d,(0,0,0),(1.0,.8,.38));ell(M('#E4573D',.15,0,1),(0,-.72,-.02),(.2,.12,.2))
    for q in(-1,1):cyl(.08,1.5,c_('navy'),(q*.5,0,.15),(0,q*80,0),bev=0);cyl(.1,.4,c_('navy'),(q*1.9,0,.3),bev=.03);cyl(.85,.05,mat('#CFE3FF',.2,0,.5),(q*1.9,0,.72),bev=.02)
sp('e_drone',300,120,drone,5.7,(0,0,.25),.12)
sp('e_jeep',260,190,flipx(lambda:jeep('#B98C5E')),4.1,(0,0,1.15),.1)
def truck(c='#A98A5C'):
    b=c_(c,.4);d=M('#1C2136',.5);box(4.6,1.8,.35,d,(0,0,.6),r=.1);box(1.4,1.8,1.7,b,(-1.6,0,.8),r=.2);box(.06,1.4,.7,M('#CFE3FF',.1,0,1),(-2.3,0,1.6),r=.02);box(.7,1.84,.6,M('#CFE3FF',.1,0,1),(-1.65,0,1.65),r=.05);cyl(1.0,2.9,c_('#7E9B5E',.6),(-.75,0,1.5),(0,90,0),bev=.1);box(2.9,2.0,.8,b,(.75,0,.8),r=.1)
    for x in(-1.6,.3,1.5):
        for y in(-.95,.95):cyl(.5,.36,d,(x,y+.18,.5),(90,0,0),bev=.1);cyl(.22,.4,c_('iv'),(x,y+.2,.5),(90,0,0),bev=.03)
sp('e_truck',320,190,flipx(truck),4.95,(0,0,1.25),.1)
sp('e_tank',340,190,flipx(lambda:tank('#B9946A')),5.6,(.35,0,1.25),.12)
sp('e_plane',340,170,flipx(lambda:plane('#8AA0C8')),5.1,(0,0,.4),.35)
def blimp():
    b=c_('#C9BFA8',.4);ell(b,(0,0,0),(2.4,1.0,1.0));[ell(c_('red',.4),(x,0,0),(.09,1.02*math.sqrt(1-(x/2.4)**2)*1.0+.02,1.02*math.sqrt(1-(x/2.4)**2)+.02)) for x in(-1,0,1)]
    for a in(0,90,180,270):poly([(1.7,.2),(2.7,.95),(2.8,.3),(2.3,.0)],.1,c_('red'),(0,0,0),(a,0,0),bev=.04)
    box(1.1,.6,.42,c_('navy'),(-.2,0,-1.3),r=.12)
sp('e_blimp',340,170,flipx(blimp),5.6,(-.1,0,-.15),.08)
sp('e_heli',340,190,flipx(lambda:heli('#B98C5E')),5.8,(-.15,0,.2),.1)
sp('h_sold',200,300,lambda:fig('bear','#7E9B5E',(0,0,0),(0,0,0),1,'ok','helmet'),3.6,(0,0,1.65),.08)
sp('h_jeep',260,190,flipx(lambda:jeep('#6FA35E')),4.1,(0,0,1.15),.1)
def tank0():
    c='#6FA35E';b=c_(c,.45);d=c_('#4B5A3A',.6);box(3.6,2.0,.75,b,(0,0,.75),r=.22);box(1.7,1.5,.7,b,(0,0,1.5),r=.25);ell(d,(0,0,2.25),(.38,.38,.12))
    for y in(-1.05,1.05):
        box(3.9,.5,.85,d,(0,y,.05),r=.4);[cyl(.29,.56,c_('#A8B98A'),(-1.4+i*.7,y+.28,.48),(90,0,0),bev=.05) for i in range(5)]
sp('h_tank',300,190,tank0,4.2,(0,0,1.15),.12)
sp('h_jet',260,280,lambda:prop(lambda:plane('#5E8FE0'),(0,0,0),(0,0,-90)),5.3,(0,.15,0),top=True)
sp('h_heli',340,190,flipx(lambda:heli('#6FA35E')),5.8,(-.15,0,.2),.1)
sp('mtr',200,200,meteor,2.7,(0,0,0),0);sp('flm',180,260,flame,3.2,(0,0,.85),0)
sp('ship',240,320,ship,4.1,(0,0,1.2),0)
def planc():
    ball(3,c_('#4C7FD9',.45),(0,0,0));random.seed(5)
    for i in range(22):
        a=random.uniform(-2.9,-.25);b=random.uniform(.12,1.2);d=(math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b));s=random.uniform(.12,.32)
        o=ell(c_('lime',.5),[q*2.97 for q in d],(s*1.7,s,.05));o.rotation_euler=Vector(d).to_track_quat('Z','X').to_euler()
sp('planet',1400,460,planc,4.2,(0,0,2.42),0)
def st():star(gold(),1,(0,0,0))
sp('star',120,120,st,2.3,(0,0,0),0)
def hay():
    m=mat('#EBC263',.8,.1,0);box(2.2,1.3,1.3,m,(0,0,0),r=.18)
    for x in(-.5,.5):box(.12,1.36,1.36,c_('brown'),(x,0,-.03),r=.03)
sp('hay',240,150,hay,2.6,(0,0,.65),.1)
def tum():
    random.seed(3)
    for i in range(16):torus(.8+random.uniform(-.08,.06),.045,c_('#A97B45',.7),(0,0,0),(random.uniform(0,180),random.uniform(0,180),0))
sp('tum',160,160,tum,1.9,(0,0,0),0)
def goatf(ph,air=False):
    def f():
        goat_=goat
        w=M('#FBF6EC',.6,.15,.05);b=M('#C99B6B',.55);a=set(bpy.data.objects);goat();N=[o for o in bpy.data.objects if o not in a]
        # the first legs made by goat(): cylinders near the floor
        for o in N:
            if o.type=='MESH' and o.location.z<.2 and abs(abs(o.location.x)-.6)<.01:bpy.data.objects.remove(o)
        for x,y,q in((-.6,-.3,0),(-.6,.3,.5),(.6,-.3,.5),(.6,.3,0)):
            an=(38*math.sin(2*math.pi*(ph+q))) if not air else (-48 if x<0 else 52)
            if ph<0:an=0
            e=[cyl(.13,.7,w,(0,0,-.62),bev=.04),cyl(.15,.2,b,(0,0,-.78),bev=.04)];group(e,(x,y,.8),(0,-an,0))
    return f
for i in range(6):sp(f'gt{i}',260,260,goatf(i/6),3.6,(.3,0,1.45),.08)
sp('gts',260,260,goatf(-1),3.6,(.3,0,1.45),.08);sp('gta',260,260,goatf(0,True),3.6,(.3,0,1.45),.08)
sp('tr0',200,280,lambda:tree3(0,0,1),2.6,(0,0,1.05),.05)
def pine():
    cyl(.16,.6,c_('brown',.6),(0,0,0),bev=0)
    for z,r in((.45,.85),(1.0,.68),(1.5,.5)):cyl(r,.85,c_('#3B9C6E',.55),(0,0,z),bev=.05,r2=.06)
sp('tr1',200,280,pine,2.7,(0,0,1.2),.05)
def palm():
    for i in range(7):cyl(.17-.008*i,.34,c_('#B98C5E' if i%2 else '#A97B45',.6),(.06*i*i*.18,0,i*.32),(0,i*2.2,0),bev=.05)
    for a in range(0,360,45):
        g=[ell(c_('green',.45),(.62,0,-.12),(.66,.2,.07),(0,22,0))];group(g,(.4,0,2.3),(0,0,a))
    for x in(-.12,.14):ball(.13,c_('brown'),(.4+x,-.2,2.12))
sp('tr2',260,300,palm,3.0,(.35,0,1.3),.08)
def fence():
    for x in(-.9,0,.9):box(.22,.2,1.1,c_('wood'),(x,0,0),r=.07)
    for z in(.35,.75):box(2.5,.16,.18,c_('wood'),(0,0,z),r=.05)
sp('fnc',240,130,fence,2.7,(0,0,.55),.08)
sp('flr',200,170,lambda:(flower('red',(-.6,0,0),.7,.7),flower('gold',(0,-.1,0),.95,.75),flower('pink',(.65,0,0),.6,.7)),2.3,(0,0,.65),.05)
def rock():
    r=c_('#A8B2CC',.6);ell(r,(0,0,.3),(.95,.7,.7));ell(r,(.75,-.1,.15),(.5,.45,.42));ell(M('#FFFFFF',.6,.2,0),(-.02,-.05,.68),(.75,.6,.36));ell(M('#FFFFFF',.6,.2,0),(.75,-.12,.4),(.36,.33,.2))
sp('rck',220,150,rock,2.5,(.12,0,.45),.08)
sp('loco',400,300,lambda:prop(loco,(0,0,0),FL),4.1,(0,0,1.45),.1);sp('whl',90,90,lambda:(cyl(.42,.2,c_('navy'),(0,0,0),(90,0,0),bev=.06),cyl(.2,.24,gold(),(0,-.02,0),(90,0,0),bev=.03)),.9,(0,0,0),0)
for i,c in enumerate(('red','gold','pur','org','pink','blue')):sp(f'fl{i}',120,170,lambda c=c:(ell(c_('#8A5A3C',.8),(0,0,0),(.55,.4,.2)),flower(c,(0,0,0),1.25,1)),2.35,(0,0,.88),.1)
sp('fsd',120,170,lambda:ell(c_('#8A5A3C',.8),(0,0,0),(.55,.4,.2)),2.35,(0,0,.88),.1)
sp('fsp',120,170,lambda:(ell(c_('#8A5A3C',.8),(0,0,0),(.55,.4,.2)),flower('red',(0,0,0),.6,1,1)),2.35,(0,0,.88),.1)
for i,c in enumerate(('red','blue','green','pur','grey')):sp(f'mb{i}',200,240,lambda c=c:mailbox(c),3.7,(.15,0,1.6),.1)
BC=('#E86F93','#5C9BE8','#F2884B','#3FAE88','#6C8FE0','#E9AE3E','#E4573D','#3FA7B5')
for i,c in enumerate(BC):sp(f'ba{i}',240,300,lambda c=c:(ell(M(c,.2,.1,.9),(0,0,0),(.95,.9,1.12)),cyl(.16,.2,c_(c),(0,0,-1.27),bev=.03,r2=.05)),2.5,(0,0,-.13),0)
sp('car_yel',130,250,lambda:carbody('#F2BC58'),4.3,(0,0,0),top=True);sp('car_grn',130,250,lambda:carbody('#35A37E'),4.3,(0,0,0),top=True);sp('car_pol',130,250,policec,4.3,(0,0,0),top=True)
sp('ttop',200,200,lambda:tree3(0,0,1),2.4,(.1,0,0),top=True)
sp('htop',240,240,lambda:house('#F3D9B1','red'),3.2,(0,0,0),top=True)
sp('oak',560,600,lambda:bigtree('green'),5.0,(0,0,2.25),.05);sp('oakl',560,600,lambda:bigtree('lime'),5.0,(0,0,2.25),.05)
def lamp():prop(lantern3)
sp('lamp',140,200,lamp,2.8,(0,0,1.25),.08)
sp('dor',260,400,door,4.2,(0,.1,1.85),.03);sp('lkg',120,160,lambda:lock('gold'),1.95,(0,0,.72),0);sp('lko',130,170,lambda:lock('green',True),2.05,(.05,0,.8),0);sp('key',240,120,key,2.9,(.75,0,-.05),0)
# wide pieces (transparent; the sky is drawn by the game)
def cama(f,loc,tgt,lens):
    def g():f();L(.95,1.1);cam(loc,tgt,lens)
    return g
def land(g1,g2,g3,trees=True,far='#A9DEC4'):
    def f():
        grid(2,40,lambda u,v:((u-.5)*260,-14+v*150,.12*math.sin(v*9)),M(g1,.9,0,0))
        random.seed(6)
        for i in range(9):x=-60+i*15+random.uniform(-4,4);ell(M(g3 if i%2 else far,.9,0,0),(x,95+random.uniform(-6,6),-4),(random.uniform(13,20),8,random.uniform(9,16)))
        for i in range(8):x=-46+i*13+random.uniform(-4,4);ell(M(g2,.9,0,0),(x,62+random.uniform(-5,5),-4),(random.uniform(11,17),8,random.uniform(6.5,9.5)))
        if trees:
            for i in range(17):x=-38+i*4.8+random.uniform(-1.5,1.5);tree3(x,random.uniform(34,46),random.uniform(1.5,2.5),('#35A37E','#4DB892','#5CC39C')[i%3])
    return cama(f,(0,-14,4),(0,40,4),40)
K['bgland']=(land('#8FD3A2','#7CCB96','#8FD8B4'),1600,900);K['bgsand']=(land('#E8CF98','#D9BC82','#E3CDA0',False,'#EBDDBC'),1600,900)
def city():
    random.seed(9);C_=('#DCE7F8','#C9D9F2','#F3E1C8','#F6D3CB','#D3EBDD','#DCD6F3')
    for row,(y,n,hm) in enumerate(((22,17,9),(10,15,5.5))):
        for i in range(n):
            x=(i-(n-1)/2)*(3.5 if row==0 else 3.0)+random.uniform(-.3,.3);h=hm*random.uniform(.55,1);w=random.uniform(2.3,3.1);box(w,2,h,c_(C_[(i*3+row)%6],.6),(x,y,0),r=.18)
            for r in range(int(h/1.2)):
                for q in(-.6,.1,.8):box(.42,.1,.55,M('#FFFDF2' if (r+i)%3 else '#FFE3A0',.4),(x+(q-.1)*w/2.6,y-1.02,.5+r*1.2),r=.06)
K['bgcity']=(cama(city,(0,-16,3.4),(0,20,3.4),52),1600,700)
def cave():
    random.seed(4);cs=['#7A5440','#6E4A38','#84604A'];grid(1,1,lambda u,v:((u-.5)*40,3,(v-.5)*30),mat('#694636',.95,0,0))
    for i in range(70):
        x,z=random.uniform(-14,14),random.uniform(-8.5,8.5);r=random.uniform(.7,1.5);ell(mat(cs[i%3],.95,0,0),(x,3.0,z),(r*1.25,.5,r*.85))
    for i in range(16):
        x,z=random.uniform(-13,13),random.uniform(-7,5);c=('gold','#7FC6F2','#F29AAE','#8ED6A0')[i%4]
        for a in(-28,0,30):cyl(.24,.75,M(C.get(c,c),.1,.05,1),(x,2.0,z),(18,a,0),bev=.03,v=6,r2=.05)
    for x in(-12.2,-4.2,4.2,12.2):box(.9,.6,20,c_('wood',.6),(x,.4,-10),r=.12)
    box(30,.7,.9,c_('wood',.6),(0,.2,6.4),r=.12)
def cavec():cave();L(1.6,.95);ortho((0,-20,0),(0,0,0),26)
K['bgcave']=(cavec,1600,900)
def cnp():
    for x,y,z,r in((0,.1,.25,.95),(-.95,0,-.1,.72),(.95,0,-.1,.75)):ell(M(C['green'],.55),(x,y,z),(r,r*.85,r*.8))
sp('cnp',300,190,cnp,3.5,(0,0,.1),.05)
def trk():
    cyl(.6,3.4,c_('brown',.6),(0,0,0),bev=0,r2=.34)
    for q in(-1,1):ell(c_('brown',.6),(q*.62,-.1,.06),(.62,.3,.22),(0,q*14,0))
    ell(c_('brown',.6),(0,-.5,.03),(.4,.4,.16))
sp('trk',200,320,trk,3.75,(0,0,1.68),.04)
# ---- escape rooms: the same places as in the drawn scene (800x380, 50 dots to a unit) ----
OC=('#E4573D','#3E6BD0','#35A37E','#F2BC58','#8E78D6')
def o_book(c):
    b=c_(c,.4);box(.62,.5,.92,b,(0,0,0),r=.05);box(.5,.4,.96,c_('iv',.6),(.02,.03,-.01),r=.02)
    for z in(.14,.68):box(.64,.52,.08,gold(),(0,0,z),r=.02)
    box(.34,.05,.2,c_('iv'),(0,-.25,.4),r=.03)
def o_clock(c):
    prop(lambda:clock3(c),(0,.1,.52),sc=.34)
    for q in(-1,1):cyl(.05,.2,c_(c),(q*.24,.05,0),(0,q*-18,0),bev=0);ball(.11,gold(),(q*.26,.05,.98))
def o_box(c):box(1.0,.7,.66,c_(c,.35),(0,0,0),r=.07);box(1.1,.8,.2,c_(c,.35),(0,0,.62),r=.06);box(.2,.06,.2,gold(),(0,-.39,.46),r=.03)
def o_jar(c):
    cyl(.4,.74,M(c,.12,.15,1),(0,0,0),bev=.12);cyl(.33,.2,c_('wood'),(0,0,.72),bev=.05);ell(M('#FFFFFF',.2),(-.17,-.36,.5),(.05,.03,.12))
for t,f in enumerate((o_book,o_clock,o_box,o_jar)):
    for i,c in enumerate(OC):sp(f'eo{t}{i}',140,140,lambda f=f,c=c:f(c),1.4,(0,0,.52),.16)
RC=dict(lib=('#8A5E4A','#A9754F','#6B4634','#F2BC58'),lab=('#A9CBD6','#D9E6EC','#6D8FA3','#3FA7B5'),ship=('#7FAEDD','#C99A63','#8A5E36','#F2BC58'),obs=('#5A56A6','#7E79C4','#3E3A80','#F2BC58'),cave=('#8A7560','#A89177','#6A4A32','#F2A23A'))
RD={}
def room(i):
    w,fl,sh,ac=RC[i]
    def f():
        W=mat(w,.9,0,0);grid(1,1,lambda u,v:((u-.5)*40,0,v*12-1),W);grid(1,1,lambda u,v:((u-.5)*40,-9+v*9,0),mat(fl,.75,0,.1))
        if i!='cave':
            box(40,.12,.35,c_(sh,.5),(0,-.05,0),r=.04)
            for k in range(-9,10):box(.05,.03,12,mat(w,.9,0,0),(k*2.0,-.01,.3),r=.01)
        # doorway and frame
        cx=-.2;box(3.7,.3,5.15,c_(sh,.5),(cx,-.05,0),r=.1);box(3.3,.12,4.92,mat('#1A1426',.9,0,0),(cx,-.2,0),r=.02)
        # shelves
        box(5.5,.16,5.5,c_(sh,.6),(5.0,.02,.0),r=.08);box(5.1,.1,5.1,mat(w,.9,0,0),(5.0,-.06,.2),r=.05)
        for Y in(160,270):box(5.5,1.0,.24,c_(sh,.45),(5.0,-.5,(320-Y)/50-.24),r=.05)
        RD[i]()
        L(1.0,.95 if i!='cave' else .8);t=.21256;bpy.context.view_layer.update();ortho((0,-30,2.6+30*t),(0,0,2.6),16)
    return f
def r_lib():
    box(2.9,.2,3.2,c_('brown'),(-5.4,-.02,2.0),r=.1);box(2.5,.1,2.8,mat('#24346F',.6,0,.3),(-5.4,-.12,2.2),r=.04);ball(.45,M('#FFF1C2',.5),(-5.0,-.1,4.2))
    for x,z in((-6.2,4.4),(-6.0,3.0),(-4.8,2.9)):star(gold(),.12,(x,-.2,z))
    box(.12,.12,2.8,c_('brown'),(-5.4,-.2,2.2),r=.03);box(2.5,.12,.12,c_('brown'),(-5.4,-.2,3.5),r=.03)
    box(3.4,1.3,.2,c_('wood'),(-5.6,-1.6,1.25),r=.06)
    for x in(-6.9,-4.3):box(.24,1,1.3,c_('brown'),(x,-1.6,0),r=.05)
    for z,c in((1.45,'green'),(1.7,'blue'),(1.95,'red')):box(1.0,.7,.24,c_(c),(-4.9,-1.6,z),r=.04)
    cyl(.14,.6,c_('iv'),(-6.4,-1.6,1.45),bev=.03);ell(M('#F2A23A',.3),(-6.4,-1.6,2.2),(.1,.1,.2));cyl(.3,.08,gold(),(-6.4,-1.6,1.42),bev=.02)
def r_lab():
    cyl(.14,4.4,c_('grey',.25),(-7.4,-.3,5.0),(0,90,0),bev=0);cyl(.14,1.9,c_('grey',.25),(-6.6,-.3,3.2),bev=0);prop(lambda:clock3('teal'),(-4.4,-.2,4.0),sc=.5)
    box(4.2,1.3,.2,c_('iv'),(-5.4,-1.6,1.25),r=.06)
    for x in(-7.0,-3.8):box(.2,1,1.3,c_('grey'),(x,-1.6,0),r=.05)
    for x,c in((-6.6,'teal'),(-5.4,'pink'),(-4.3,'gold')):prop(lambda c=c:flask(c),(x,-1.6,1.45),sc=.5)
    for x,z in((-6.6,2.9),(-6.45,3.15),(-5.4,2.85),(-4.3,2.95)):ball(.08,mat('#E8F4FF',.05,.3,1),(x,-1.6,z))
def flask(c):
    cyl(1.0,1.3,M(C[c],.1,.15,1),(0,0,0),bev=.15,r2=.35);cyl(.35,.9,M('#DCEBFF',.08,0,1),(0,0,1.25),bev=.03);torus(.36,.08,M('#DCEBFF',.08,0,1),(0,0,2.15))
def r_ship():
    cyl(1.15,.1,mat('#8FD0F2',.4,0,.4),(-5.4,-.05,4.2),(90,0,0),bev=.02);torus(1.2,.2,gold(),(-5.4,-.15,4.2),(90,0,0));ell(c_('#3E8BC8'),(-5.4,-.12,3.62),(.95,.08,.42))
    for a in range(0,360,45):ball(.08,c_('brown'),(-5.4+1.2*math.cos(math.radians(a)),-.36,4.2+1.2*math.sin(math.radians(a))))
    torus(.85,.12,c_('wood'),(-5.4,-1.6,1.25),(90,0,0));ball(.22,gold(),(-5.4,-1.65,1.25))
    for a in range(0,180,45):o=box(2.5,.14,.14,c_('brown'),(-5.4,-1.6,1.25),(0,a,0),r=.05,base=False)
    prop(lantern3,(-3.2,-.8,3.0),sc=.5);cyl(.02,1.6,c_('iv'),(-3.2,-.8,4.2),bev=0)
def r_obs():
    poly([(2.0*math.cos(a),2.6*math.sin(a)) for a in[i*math.pi/16 for i in range(17)]],.1,mat('#1F2C62',.6,0,.3),(-5.3,-.05,2.6),bev=.03,h='VECTOR')
    for x,z,r in((-6.4,3.2,.13),(-5.6,4.4,.18),(-4.6,3.6,.13),(-4.2,4.0,.1),(-6.0,3.9,.1),(-5.0,3.0,.1)):star(gold(),r,(x,-.2,z))
    ball(.32,M('#F2A98B',.5),(-4.9,-.2,4.5));torus(.5,.05,gold(),(-4.9,-.2,4.5),(70,20,0))
    for a in(-26,0,26):cyl(.08,1.7,c_('navy'),(-5.4,-1.7,1.5),(0,180+a,0),bev=0)
    cyl(.36,2.6,c_('blue'),(-6.6,-1.7,1.0),(0,58,0),bev=.06,r2=.28);cyl(.44,.4,gold(),(-4.55,-1.7,2.3),(0,58,0),bev=.05)
def r_cave():
    random.seed(3)
    for k in range(26):x=random.uniform(-8,-2.2);ell(mat(('#7F6A56','#94806A')[k%2],.95,0,0),(x,.0,random.uniform(.2,6)),(random.uniform(.5,1.1),.3,random.uniform(.4,.8)))
    for x in range(-8,9,2):cyl(.5,random.uniform(.8,1.5),mat('#7F6A56',.95,0,0),(x,-.2,6.4),(180,0,0),bev=0,r2=.06)
    prop(lambda:chest(True),(-3.4,-1.4,0),(0,0,-6),.75)
    for x,c in((-6.2,'#7FC6F2'),(-5.2,'pink')):
        for a in(-24,0,24):cyl(.22,1.3 if a==0 else .9,M(C.get(c,c),.1,.05,1),(x,-1.3,0),(0,a,0),bev=.03,v=6,r2=.04)
    cyl(.12,1.3,c_('brown'),(-7.2,-.5,3.6),(0,8,0),bev=.03);prop(flame,(-7.0,-.5,5.0),sc=.35)
for n in RC:
    RD[n]=globals()['r_'+n];K['er_'+n]=(room(n),1200,570)
    def dd(n=n):
        w,fl,sh,ac=RC[n];b=c_(sh,.4);box(3.28,.2,4.88,b,(0,0,0),r=.06)
        for z,h in((.3,2.0),(2.6,1.95)):box(2.7,.1,h,mat(w,.55,0,.2),(0,-.1,z),r=.08)
        ball(.16,gold(),(1.24,-.25,2.2))
    sp('erd_'+n,328,488,dd,4.88,(0,0,2.44),0)
if __name__=='__main__':
    sc,sm=int(sys.argv[1]),int(sys.argv[2]);names=[n for a in sys.argv[3:] for n in K if n==a or a=='all' or (a.endswith('*') and n.startswith(a[:-1]))]
    for n in names:
        o=f'/home/claude/studio/gm/sp/{n}.png'
        if os.environ.get('SKIP') and os.path.exists(o):continue
        try:
            f,w,h=K[n];reset();f();s=bpy.context.scene;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';render('../gm/sp/'+n,w,h,sm,sc);print('OKK',n,flush=True)
        except Exception as e:
            import traceback;print('BAD',n,traceback.format_exc()[-400:],flush=True)
