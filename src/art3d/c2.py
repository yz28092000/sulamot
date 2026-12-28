import sys,os,time;sys.path.insert(0,'/home/claude/studio')
exec(open('/home/claude/studio/gm/props.py').read())
K={}
def card(bg,view=None):
    def d(f):
        def g():
            stage(bg);f();globals()['L']();v=view or((0,-14,4.4),(0,0,1.75),50);cam(*v)
        K[f.__name__[2:]]=g;return f
    return d
far=((0,-15,5.6),(0,.4,1.7),50)
@card('#BFD3F6')
def k_detective():fig('fox','navy',(-1.9,0,0),(0,0,12),1.12,hat='det');paper(2.4,3.1,6,'sky','red',(2.0,.6,0),(-8,6,-10));magn((.55,-1.6,1.9),(0,-10,0),.95)
@card('#CDE6F5',far)
def k_order():
    hills();rail(-9,9);prop(loco,(3.0,0,.12),(0,0,180),.98)
    for i,c in enumerate(('blue','gold','green')):prop(lambda c=c:wagon(c),(.05-i*2.95,0,.12),(0,0,180),.95)
    for x,z,r in((3.6,3.0,.3),(3.1,3.55,.42),(2.3,4.0,.55)):ball(r,M('#FFFFFF',.7,.2,0),(x,0,z))
@card('#24346F')
def k_lantern():
    ell(c_('#3F9B78'),(0,2,-1.6),(12,5,2));prop(lantern3,(-.9,-1,.25),sc=1.35);prop(lambda:book('#E4573D'),(2.5,-.6,.35),(24,0,-14),.95);star(gold(),.32,(-3.6,1,3.4),(0,8,0));star(gold(),.24,(3.4,2,4.0),(0,-10,0));star(gold(),.2,(1.2,2,3.7));ball(.02,gold(),(0,0,0))
    ball(.75,c_('#F7E2A6'),(4.6,2.6,3.6))
@card('#39488F')
def k_flash():
    prop(lambda:poly([(.35,2.0),(-1.05,-.15),(-.15,-.15),(-.5,-2.0),(1.05,.4),(.15,.4),(.75,2.0)],.5,gold(),(0,0,0),bev=.12,h='VECTOR'),(-2.0,0,2.1),(0,4,-14),.95);tile('א','blue',(.8,0,0),(0,0,-12),1.1);tile('ב','red',(2.8,.4,0),(0,0,10),1.0);tile('ג','green',(1.8,.6,1.6),(0,0,4),.8)
@card('#CFE8F8',far)
def k_root():
    hills()
    for i,(c,h) in enumerate((('red',1.5),('gold',2.2),('pur',1.8),('org',2.5),('pink',1.6))):
        ell(c_('#8A5A3C',.8),(-3.4+i*1.7,-1,.05),(.6,.45,.22));flower(c,(-3.4+i*1.7,-1,.1),h,1.05)
    sun3(4.4,5,3.5,.6)
@card('#CDE3FA')
def k_family():
    for x,z,c,s in((-2.7,2.9,'red',1.05),(-1.0,3.3,'gold',1.15),(.9,2.8,'blue',1.1),(2.7,3.2,'green',1.05)):balloon(c,(x,.2,z),s,(0,x*3,0))
    cloud3(-4.6,4,1.8,1);cloud3(4.6,4,2.2,1)
@card('#AFC6EE')
def k_rain():
    cloud3(-1.4,0,3.4,1.5);cloud3(2.4,.6,3.7,1.1)
    for x,z,c in((-2.8,1.4,'blue'),(-1.4,.6,'teal'),(0,1.5,'blue'),(1.5,.8,'teal'),(2.9,1.6,'blue')):prop(lambda c=c:(ball(.3,M(C[c],.1,.1,1),(0,0,0)),cyl(.28,.55,M(C[c],.1,.1,1),(0,0,.08),bev=0,r2=.01)),(x,-.5,z),(0,0,0),1.1)
    prop(umbrella,(0,-1.4,-.4),(0,12,0),.0001) if 0 else None
@card('#F0DEC4')
def k_post():
    prop(mailbox,(2.4,0,0),(0,0,-14),1.12);prop(lambda:mailbox('blue'),(-3.0,.4,0),(0,0,12),1.0)
    for x,z,a in((-1.1,2.9,-14),(.4,1.7,10),(-.6,.75,-6)):prop(envel,(x,-1,z),(0,a,0),.9)
@card('#CFE2F8',((0,-16,5.2),(0,0,2.3),50))
def k_crane():
    prop(crane3,(-3.4,.6,0),sc=.84);box(1.7,1.1,.8,c_('org'),(.3,.6,1.55),r=.12)
    for i,c in enumerate(('blue','red','green')):box(1.75,1.2,.95,c_(c),(-.6+i*1.9,-.4,0),r=.13)
    for x,h,c in((3,3,'#DCE7F8'),(4.9,4.2,'#C4D5F0'),(6.5,2.6,'#DCE7F8')):box(1.6,1.4,h,c_(c),(x,6,0),r=.1)
    fig('bear','org',(4.1,-1,0),(0,0,-16),.85,hat='hard')
@card('#1F2C62')
def k_meteor():
    prop(planet,(0,1,-2.0),sc=1.15);prop(ship,(0,-1.2,1.35),(0,0,0),.72)
    for x,z,a,s in((-3.2,2.5,32,.62),(3.1,2.7,-32,.68),(1.6,3.5,-14,.36)):prop(flame,(x-math.sin(math.radians(-a))*0,0.2,z),(0,-a,0),s);prop(meteor,(x,-.3,z),(0,0,0),s*.95)
    for x,z in((-4.6,1.8),(4.6,1.9),(-1.6,4.1),(-4.8,4.2)):star(gold(),.16,(x,2,z))
@card('#F6D9DF')
def k_syl():
    m=M('#F3C9A0',.55,.2,.05)
    for i,(c,h) in enumerate((('red',.0),('gold',.0),('blue',0))):box(1.5,1.1,1.0,c_(c),(-1.75+i*1.75,0,0),r=.2)
    for i in range(3):
        a=set(bpy.data.objects);cyl(.5,.55,c_('iv'),(-1.75+i*1.75,0,1.0),bev=.1);cyl(.54,.12,c_('navy'),(-1.75+i*1.75,0,1.5),bev=.04)
    for q in(-1,1):prop(animal('rabbit' if q<0 else 'bear','happy'),(q*3.7,.3,1.2),(0,0,q*-12),.95)
    for i in range(3):star(gold(),.24,(-1.75+i*1.75,-.1,2.7+.25*(i==1)))
@card('#E3D9F5')
def k_sound():prop(microphone,(0,-.4,.0),sc=1.15);wave(.75,1,'pur',3,2.45);wave(-.75,-1,'pur',3,2.45);tile('א','red',(3.3,0,0),(0,0,-10),1.05);tile('ת','blue',(-3.3,0,0),(0,0,10),1.05)
@card('#D9D2F4')
def k_rhyme():
    g=c_('pur');box(3.6,2,2.3,g,(0,0,0),r=.3);box(3.0,.1,1.0,c_('navy'),(0,-1.0,.9),r=.12);tile('ב','red',(-.75,-1.0,1.05),(0,0,0),.5);tile('ג','gold',(.75,-1.0,1.05),(0,0,0),.5,'navy');ball(.34,c_('red'),(2.3,0,2.4));cyl(.08,1.2,gold(),(1.75,0,1.4),(0,28,0),bev=0)
    for i,c in enumerate(('red','gold','green')):ball(.2,c_(c),(-.7+i*.7,-.4,2.4))
    balloon('org',(-3.4,.3,2.6),.8);balloon('teal',(3.7,.3,2.7),.8)
@card('#BBD2F5')
def k_look():
    for i,ch in enumerate('בכבנ'):tile(ch,('blue','iv','blue','iv')[i],(3.0-i*2.0,0,0),(0,0,(i%2)*8-4),1.12,('iv','navy')[i%2])
    magn((1.4,-2.0,2.2),(0,-6,0),1.0,'red')
@card('#CDE9E4')
def k_pic():
    box(3.4,.22,2.9,c_('wood',.5),(-1.6,.2,0),(-6,0,8),r=.1);box(3.0,.1,2.5,c_('#8FC4F2'),(-1.58,.06,.2),(-6,0,8),r=.06);prop(fish('#F2884B','#C9552A'),(-1.6,-.25,1.5),(0,0,8),.72);tile('ד','navy',(3.1,-.4,0),(0,0,-10),1.0);tile('ג','gold',(1.6,-.2,0),(0,0,-4),1.0,'navy')
@card('#D3EBD6')
def k_pref():
    for i,(ch,c) in enumerate((('ו','grey'),('ב','grey'),('ב','green'),('י','green'),('ת','green'))):tile(ch,c,(3.7-i*1.72,0 if i>1 else -.5,0),(0,0,-12 if i<2 else 0),1.05)
    prop(house,(-1.6,3.2,0),sc=1.35);magn((0,-1.9,2.3),(0,0,0),.0001) if 0 else None
@card('#F5DFC6')
def k_title():
    paper(3.4,3.7,7,'sky',None,(0,0,0),(-6,0,0));box(3.0,.34,.8,c_('red'),(0,-.35,2.95),(-6,0,0),r=.16);star(M('#FFFFFF',.3),.24,(0,-.6,3.35));prop(lambda:pencil('#3E6BD0',2.8,(0,0,0),(0,0,0)),(2.7,-1,.25),(0,24,0),1.0);prop(animal('cat','ok'),(-3.3,0,1.15),(0,0,14),.95)
@card('#F3D8C8')
def k_infer():
    fig('bear','brown',(-2.8,0,0),(0,0,14),1.1,'ok','det');bulb((2.9,0,1.4),.95)
    for i in range(5):prop(lambda:(ell(c_('navy'),(0,0,.04),(.26,.38,.06)),[ball(.09,c_('navy'),(dx,.5-.1*abs(dx*3),.05)) for dx in(-.2,0,.2)]),(-1.2+i*.8,-1.7+(i%2)*.7,0),(0,0,-75),.9)
@card('#D6E2F9')
def k_homo():
    for q,a,b,c in((-1,'ט','ת','teal'),(1,'א','ע','org')):tile(a,c,(q*2.9,0,0),(0,0,0),1.15);tile(b,c,(q*1.2,-.2,0),(0,0,0),1.15)
    word('?',gold(),2.0,(0,.8,1.9))
@card('#FBE6C9')
def k_lcwc():
    prop(lambda:book('#3E6BD0'),(-1.2,0,.4),(28,0,8),1.05);prop(lambda:pencil('#E4573D',3.0,(0,0,0),(0,0,0)),(2.4,-1,.3),(0,28,-10),1.05);prop(lambda:(ell(M('#FFFFFF',.2),(0,0,0),(.9,.4,.55)),ball(.36,c_('blue',.2),(0,-.22,0)),ball(.2,M('#141B3A',.1),(0,-.43,0)),ball(.07,M('#FFFFFF',.1),(.08,-.62,.1))),(2.9,.6,3.2),sc=.95)
@card('#CBE7E3')
def k_conn():
    puzzle('blue',(-2.55,0,.4),(0,0,0),1.35,1,0);puzzle('gold',(.25,-.0,.4),(0,-6,0),1.35,1,1);puzzle('green',(3.3,0,.4),(0,4,0),1.35,0,1)
@card('#DDE7FB')
def k_plan():
    paper(3.0,3.8,0,'sky',None,(-.8,.2,0),(-8,0,6))
    for i,c in enumerate(('red','gold','green')):ball(.2,c_(c),(.35,-.5+.15*i,3.0-i*.95));box(1.6,.08,.14,c_('sky'),(-1.0,-.35+.14*i,2.95-i*.95),(0,0,6),r=.04)
    prop(lambda:pencil('#F2BC58',3.1,(0,0,0),(0,0,0)),(2.6,-1,.25),(0,26,0),1.1);bulb((-3.7,0,1.4),.85)
def roadset(y=0):
    grid(2,2,lambda u,v:((u-.5)*70,v*40-14,.01),M('#8FD3B0',.8,0,0));grid(2,2,lambda u,v:((u-.5)*70,(v-.5)*4.8+y,.03),M('#59648C',.75,0,0))
    for i in range(-9,10):box(.9,.1,.02,M(IV,.5),(i*1.8,y,.06),r=.005)
@card('#CFE0FA',((-2.4,-15,7),(.3,.8,1.1),50))
def k_chase():
    roadset();prop(lambda:carbody('#F2BC58'),(-2.0,-1.15,.06),(0,0,90),.85);prop(policec,(2.1,-.7,.06),(0,0,90),.85)
    for x,c in((-5,'#F3D9B1'),(-1.4,'#DCE7F8'),(2.4,'#F6C9C0'),(6,'#F3D9B1')):prop(lambda c=c:house(c,'blue' if c=='#DCE7F8' else 'red'),(x,5.2,0),sc=1.05)
@card('#DDE4F7',((2.4,-15,7),(-.3,.8,1.1),50))
def k_rules():
    roadset();prop(lambda:carbody('#35A37E'),(1.8,-1.15,.06),(0,0,90),.85);tree3(-6,4.6,1.4);tree3(6,5,1.6,'#4DB892')
    for x in(-2.3,2.3):cyl(.12,3.6,c_('grey',.25),(x-.4,2.9,0),bev=0)
    box(5.4,.25,1.6,c_('green'),(-.4,2.8,2.6),r=.15);word('אבג',c_('iv'),.95,(-.4,2.62,2.95),depth=.16)
@card('#F8DCD6')
def k_errs():prop(lambda:book('#E4573D'),(-.6,0,.4),(28,0,6),1.15);check((2.9,-.4,2.4),.85);prop(lambda:pencil('#3E6BD0',2.8,(0,0,0),(0,0,0)),(2.6,-1.2,.25),(0,36,0),.95)
def flask(c):
    cyl(1.0,1.3,M(C[c],.1,.15,1),(0,0,0),bev=.15,r2=.35);cyl(.35,.9,M('#DCEBFF',.08,0,1),(0,0,1.25),bev=.03);torus(.36,.08,M('#DCEBFF',.08,0,1),(0,0,2.15))
@card('#E2D8F6')
def k_gram():
    for x,c,s in((-2.8,'pur',1.15),(2.8,'teal',1.05)):prop(lambda c=c:flask(c),(x,.2,0),sc=s)
    tile('ה','gold',(-.8,-.3,0),(0,0,8),1.05,'navy');tile('ו','red',(.85,-.3,0),(0,0,-8),1.05);tile('א','blue',(0,0,1.5),(0,0,3),.95)
    for x,z,r in((-2.8,3.2,.18),(-2.5,3.7,.12),(2.9,2.9,.16),(2.6,3.4,.1)):ball(r,mat('#E8F4FF',.05,.3,1),(x,.2,z))
@card('#D3E2FA')
def k_trace():
    box(4.6,.16,3.6,M('#FFFDF6',.6),(-.6,.3,0),(-8,0,0),r=.1);word('א',c_('blue'),2.9,(-.6,-.0,.6),depth=.12);prop(lambda:pencil('#F2BC58',3.0,(0,0,0),(0,0,0)),(1.0,-1.2,.6),(0,38,0),1.1)
@card('#D6ECDD')
def k_place():
    box(5.4,3.6,.12,c_('#FBF1D8',.7),(0,.2,0),r=.05)
    for i in range(9):ball(.1,c_('red'),(-2.1+i*.5,-.6+math.sin(i*.9)*.7,.18))
    prop(lambda:(cyl(.55,1.3,c_('red',.25),(0,0,1.3),(180,0,0),bev=0,r2=.02),ball(.62,c_('red',.25),(0,0,1.55)),ball(.24,c_('iv'),(0,-.48,1.62))),(2.3,.0,.1),sc=1.25);prop(animal('panda','happy'),(-3.7,.6,1.2),(0,0,12),1)
def pitch():
    for i in range(-6,7):grid(2,2,lambda u,v,i=i:(i*2+(u-.5)*2,v*34-14,.01),c_('#5DBB78' if i%2 else '#6CC987',.85))
@card('#CFE6F8',far)
def k_soccer():
    pitch();prop(goal,(2.9,1.6,0),(0,0,-14),1.15);fig('fox','blue',(-2.6,-.6,0),(0,0,18),1.1);prop(soccerball,(-.6,-1.6,0),sc=1.0)
@card('#D5E9F2',far)
def k_ssent():
    pitch()
    for i,(k,c) in enumerate((('bear','blue'),('rabbit','blue'),('cat','blue'))):fig(k,c,(-3.1+i*2.9,.5-abs(i-1)*.3,0),(0,0,(1-i)*8),.98)
    prop(soccerball,(.9,-1.7,0),sc=.85)
@card('#D6E6C9',far)
def k_battle():
    hills('#D9C99A','#B9C98E');prop(tank,(1.6,-.2,0),(0,0,-14),1.12);prop(plane,(-2.5,1.2,3.5),(14,-8,14),.72);fig('bear','#7E9B5E',(-3.2,-.6,0),(0,0,16),.9,'ok','helmet')
@card('#CBE5E8')
def k_scomb():
    for q,c in((-1,'blue'),(1,'green')):box(3.4,1.0,1.0,c_(c),(q*3.1,0,0),r=.2);box(2.2,.06,.16,c_('iv'),(q*3.1,-.52,.42),r=.05)
    for i in range(5):torus(.42,.14,gold(),(-1.4+i*.7,-.0,.5),(90 if i%2 else 0,0,0))
    star(gold(),.45,(0,-.2,2.2))
@card('#D8D3F5')
def k_vtime():
    prop(clock3,(0,0,1.95),sc=1.4);cube_arrow('red',(3.5,0,1.9),(0,0,180) if 0 else (0,0,0),1.0);cube_arrow('green',(-3.5,0,1.9),(0,0,0),1.0)
@card('#F7D9E1')
def k_vwho():
    for x,k,c in((-3,'cat','pur'),(0,'bear','blue'),(3,'rabbit','green')):fig(k,c,(x,0 if x else -.5,0),(0,0,-x*4),1.05)
@card('#FBE3C6')
def k_plur():
    prop(apple,(3.0,0,0),sc=1.25);cube_arrow('navy',(.95,0,1.1),(0,0,0),.72)
    for x,y,z in((-3.6,0,0),(-2.0,-.2,0),(-2.8,.2,1.35)):prop(apple,(x,y,z),sc=.85)
@card('#D5E6F8')
def k_vtab():
    box(5.2,.25,3.6,c_('iv',.5),(0,.4,0),(-7,0,0),r=.14)
    for r in range(3):
        for c in range(4):box(1.05,.16,.85,c_(('blue','sky','sky','sky')[c] if r else 'gold'),(1.8-c*1.2,.12+.12*r*.9,.35+r*1.08),(-7,0,0),r=.1)
    prop(lambda:pencil('#E4573D',2.7,(0,0,0),(0,0,0)),(3.4,-1,.25),(0,12,0),1.0)
@card('#D7E8F6')
def k_sim():
    tile('לא','red',(2.0,0,0),(0,0,-8),1.45);tile('לו','teal',(-2.0,0,0),(0,0,8),1.45);word('?',gold(),1.6,(0,.3,2.2))
@card('#CFE0FA',((-3.4,-14,7.4),(.2,1.2,1.2),50))
def k_rq():
    roadset()
    for y,c,x in((-1.15,'#E4573D',-2.2),(1.15,'#3E6BD0',.4)):prop(lambda c=c:carbody(c),(x,y,.06),(0,0,90),.85)
    for y in(-2.9,2.9):cyl(.14,3.6,c_('iv'),(3.4,y,0),bev=0)
    o=box(.2,6.2,1.1,c_('navy'),(3.4,0,3.1),r=.08)
    for i in range(8):
        for j in range(2):box(.24,.7,.46,c_('iv' if (i+j)%2 else 'navy'),(3.38,-2.5+i*.72,3.16+j*.48),r=.02)
    for x in(-6,-2.5,1,6.5):tree3(x,5.5,1.5,'#35A37E' if x>0 else '#4DB892')
@card('#CFE6F6',far)
def k_arch():
    hills();prop(tstand,(-3.2,1.5,0),sc=.95);prop(tstand,(.6,2.3,0),sc=.95);prop(bow,(3.6,-1,2.1),(0,180,0),1.05);prop(lambda:arrow3(2.6),(3.9,-1,2.1),(0,180,0),1.0);prop(lambda:arrow3(1.5),(-1.9,.4,2.35),(0,184,30),.9)
@card('#BFDDF7',far)
def k_blon():
    hills();prop(hotair,(-1.2,0,.2),sc=.78);prop(lambda:hotair('blue','gold'),(3.4,4,2.2),sc=.5)
    for x,c in((3.2,'green'),):torus(1.0,.16,c_('green'),(2.6,-.6,1.9),(90,0,25));
    cloud3(-4.6,3,3.4,.9);torus(.8,.13,c_('red'),(-4.0,-.3,1.4),(90,0,-20))
@card('#6A4B3C',((0,-14,5),(0,0,1.5),50))
def k_mine():
    rail(-9,9);prop(cart,(-.2,0,.12),(0,0,0),1.15);rocks(-.2,0,2.05,9,'#F2BC58');prop(chest,(3.6,-.6,0),(0,0,-18),.95);ell(c_('#D9B27A',.9),(-3.9,-.4,0),(1.5,1.2,1.2))
    for q in(-1,1):box(.4,.5,5,c_('wood'),(q*5.4,1.6,0),r=.08)
    box(11.4,.5,.4,c_('wood'),(0,1.6,4.2),r=.08);prop(lantern3,(-2.2,1.3,2.9),sc=.5)
@card('#8FD0EA',((0,-14,6.4),(0,0,1.0),50))
def k_frog():
    for x,y,s,r in((0,-.6,1.25,20),(-3.6,.8,1.0,150),(3.6,.6,1.05,260),(1.8,3,.8,40)):prop(leaf,(x,y,0),(0,0,r),s)
    prop(frog,(0,-.6,.2),sc=1.15);prop(lambda:flower('pink',(0,0,0),.12,1.0,2),(-3.6,.6,.35),(-50,0,0),.8)
    for x in(-5.2,-4.7,5.0,5.5):cyl(.06,3,c_('green'),(x,3,0),bev=0);cyl(.17,.8,c_('brown'),(x,3,2.5),bev=.12)
@card('#CDE8F8',far)
def k_mole():
    hills()
    for x,y in((-3.2,-.6),(0,-.9),(3.2,-.6)):prop(hole,(x,y,.05),sc=1.05)
    prop(mole,(-3.2,-.55,-.1),sc=1.05);prop(mole,(0,-.85,.05),sc=1.1);prop(hammer,(3.7,-.4,.9),(0,-32,0),.85)
@card('#A9DDB0',((0,-12,9),(0,0,.5),50))
def k_snake():
    P=[(1.9+0,-.2),(.75,-.5),(-.35,-.15),(-1.35,.4),(-2.4,.35),(-3.3,-.2)]
    for i,(x,y) in enumerate(P[1:]):ell(c_('gold' if i%2 else 'green',.3),(x,y,.62),(.66-.06*i,.66-.06*i,.6-.06*i))
    prop(shead,(1.9,-.2,.75),(0,0,-10),.8);prop(apple,(3.9,-.6,0),sc=.7);prop(apple,(-1.0,2.4,0),sc=.65);prop(apple,(2.6,2.6,0),sc=.65)
@card('#C9D2EA')
def k_vault():
    prop(safe,(0,.4,0),(0,0,-8),.96);prop(key,(-3.9,-.8,1.2),(0,-20,0),.9)
    for i in range(5):cyl(.42,.14,gold(),(3.3,-.8,i*.16),bev=.04)
    for i in range(3):cyl(.42,.14,gold(),(4.2,-.5,i*.16),bev=.04)
@card('#D5CDF3')
def k_memo():
    for i,(c,ch,a) in enumerate((('pur','?',-12),('gold','ש',-4),('gold','ש',4),('pur','?',12))):card3(c,'iv' if ch!='?' else 'pur',ch,(-3.3+i*2.2,-.3+abs(i-1.5)*.3,.15+(.35 if 0<i<3 else 0)),(0,a,0),1.18,'navy' if ch!='?' else 'iv')
@card('#F7DFC4')
def k_psfix():
    box(6.6,2.0,.3,c_('wood'),(0,0,.9),r=.1)
    for x in(-2.8,2.8):box(.3,1.6,.95,c_('brown'),(x,0,0),r=.06)
    prop(lambda:(cyl(.16,1.7,c_('red',.3),(0,0,0),bev=.05),cyl(.09,1.3,c_('grey',.2),(0,0,1.65),bev=.02)),(2.2,-.4,1.4),(0,90,25),.8);prop(lambda:(cyl(.13,2.0,c_('wood'),(0,0,0),bev=.03),box(1.3,.5,.5,c_('grey',.2),(0,0,1.9),r=.1)),(-2.4,-.3,1.25),(0,24,0),.95)
    bulb((0,.2,1.25),1.05)
    prop(animal('bear','happy'),(3.9,.7,2.6),(0,0,-10),.0001) if 0 else None
@card('#F6D3C9')
def k_psmatch():
    prop(umbrella,(2.9,0,.4),(0,-10,0),1.1);cloud3(-2.9,.3,3.1,.95)
    for i in range(4):ell(c_('blue',.15),(-3.8+i*.6,.1,1.6-(i%2)*.5),(.12,.12,.24))
    cube_arrow('gold',(0,-.2,1.9),(0,180,0),.95)
@card('#D9ECD9')
def k_psok():
    for q,c in((-1,'red'),(1,'green')):cyl(1.45,.4,c_('iv'),(q*2.0,.2,1.9),(90,0,0),bev=.14)
    check((2.0,-.4,1.8),.9);cross((-2.0,-.4,1.9),.85)
@card('#D5DEF5')
def k_film():
    prop(camera_clap,(-1.4,0,.1),(0,0,8),1.12);prop(lambda:(cyl(1.3,.35,c_('grey',.25),(0,0,0),(90,0,0),bev=.08),[cyl(.3,.4,c_('navy'),(.72*math.cos(a),-.03,.72*math.sin(a)),(90,0,0),bev=.03) for a in[i*2*math.pi/5+.3 for i in range(5)]],cyl(.16,.42,c_('red'),(0,-.02,0),(90,0,0),bev=.03)),(2.9,.1,1.45),(0,0,-10),1.1)
@card('#CDE3EE')
def k_tfz():
    T='אבגדהושלמר'
    for r in range(3):
        for c in range(6):
            hit=(c-r) in(2,);ch=T[(r*6+c*3)%10];tile(ch,'gold' if hit else 'iv',(3.1-c*1.24,0,r*1.24),(0,0,0),.86,'navy')
    magn((-3.6,-1.2,2.3),(0,-90,0),.85,'red')
@card('#4A4F92')
def k_eroom():
    prop(lambda:door(),(0,.6,0),sc=1.08);prop(lambda:lock('gold'),(-2.9,-.4,.0),(0,0,12),1.2);prop(lambda:lock('green',True),(2.9,-.4,0),(0,0,-12),1.2);prop(key,(3.0,-.2,3.0),(0,-25,0),.7);prop(lantern3,(-3.0,.4,2.4),sc=.6)
@card('#F1DFCB')
def k_edn():
    paper(3.8,3.8,0,'sky','red',(-.4,.2,0),(-8,0,4));box(1.4,.1,1.2,c_('sky'),(-1.3,-.12,1.4),(-8,0,4),r=.06);lines(5,1.2,'grey',.72,-.2,2.55,.32);lines(2,3.0,'grey',-.4,-.35,.95,.32);prop(lambda:pencil('#E4573D',2.9,(0,0,0),(0,0,0)),(2.9,-1,.25),(0,28,0),1.05)
@card('#D3EBDD',far)
def k_itree():
    hills();prop(bigtree,(0,.4,0),sc=.9)
    for x,z,c in((-3.0,.1,'gold'),(2.8,.1,'org'),(3.6,1.2,'gold'),(-3.7,1.4,'org')):ell(c_(c),(x,-1,z+.1),(.34,.16,.2),(0,30,0))
@card('#CFE6E9')
def k_rtree_():pass
del K['rtree_']
@card('#D2E9F6',far)
def k_rtree():
    hills();prop(lambda:bigtree('lime'),(0,.4,0),sc=.92)
    for ch,x,z,c in(('ש',1.45,2.45,'red'),('מ',0,3.05,'gold'),('ר',-1.45,2.45,'blue')):tile(ch,c,(x,-1.0,z-.3),(0,0,0),.66,'navy' if c=='gold' else 'iv')
@card('#C9DDE9')
def k_tgrm():
    paper(3.9,2.7,4,'brown',None,(-1.0,.2,0),(-10,0,6),pc='#F7E6B9')
    for i,n in enumerate((5,3,6)):
        for j in range(n):cyl(.44,.15,gold(),(1.7+i*1.0,-.5+.2*(i%2),j*.17),bev=.04)
    prop(lambda:(box(1.6,1.0,.25,c_('navy'),(0,0,0),r=.08),box(1.1,.2,.14,gold(),(0,0,.45),(0,-8,0),r=.05),cyl(.24,.14,c_('red'),(-.5,0,.6),bev=.05)),(-3.5,-1.4,0),(0,0,10),1.0)
@card('#CDE7F8',far)
def k_gjump():
    hills();
    for x,z,w in((-3.4,1.2,2.4),(3.6,1.8,2.6)):box(w,1.4,.6,c_('#8A5A3C',.7),(x,0,z-.6),r=.15);box(w+.1,1.5,.25,c_('lime'),(x,0,z-.05),r=.1)
    prop(goat,(-.4,-.4,1.3),(0,-14,0),1.05)
    for x,z in((-2.6,3.2),(-1.2,4.0),(1.9,3.9)):star(gold(),.28,(x,0,z))
    ladder(3.3,(4.0,.2,2.0),(0,0,0),.8,6) if 0 else prop(lantern3,(3.7,0,2.0),sc=.8)
@card('#D9E4F8')
def k_pron():
    prop(animal('fox','happy'),(-2.9,0,1.3),(0,0,14),1.12);box(3.2,.4,1.5,c_('iv'),(2.3,0,1.6),r=.4);poly([(-.4,.3),(.4,.3),(-.6,-.5)],.3,c_('iv'),(1.2,0,1.5),bev=.06,h='VECTOR');word('הוא',c_('navy'),.9,(2.3,-.25,1.95),depth=.16)
    for i in range(5):ball(.12,gold(),(-.9+i*.38,-.4,1.2+math.sin(i*.7)*.35))
@card('#E4DAF6')
def k_hgr():
    for q,c in((1,'pur'),(-1,'teal')):
        a=[tile(ch,c,(q*2.5+(1-i)*1.22,0,.45),(0,0,0),.82) for i,ch in enumerate('ספר')]
    for i in range(3):ball(.15,gold(),(2.5+1.22+(i-1)*.27,-.5,.2 if i!=1 else -.06+.1))
    box(.55,.2,.14,gold(),(-1.28,-.5,.12),r=.05);cube_arrow('gold',(0,-.6,2.7),(0,0,0),.0001) if 0 else None;star(gold(),.5,(0,0,2.4))
@card('#FBE0C9')
def k_feelg():
    for x,k,m in((-3.2,'bear','happy'),(0,'rabbit','ok'),(3.2,'cat','sad')):prop(animal(k,m),(x,0,1.35),(0,0,-x*3),1.18)
@card('#D3EBD9')
def k_vocx():
    prop(lambda:book('#35A37E'),(-.4,.2,.4),(28,0,0),1.2);magn((1.2,-1.6,1.9),(0,-10,0),.95,'navy')
    prop(lambda:tile('?','gold',(0,0,0),(0,0,0),1,'navy'),(-3.9,-.6,0),(0,0,12),.95)
@card('#F2E3C6')
def k_seqx():
    for i in range(3):
        x=3.2-i*3.2;box(2.3,.2,2.9,c_(('gold','teal','org')[i]),(x,.3,0),(-6,0,0),r=.16);box(1.9,.1,2.4,c_('iv'),(x,.17,.25),(-6,0,0),r=.1);ell(c_('#8A5A3C',.8),(x,-.1,.55),(.6,.2,.2))
        if i:flower('red',(x,-.15,.6),.9 if i==1 else 1.25,.9,1 if i==1 else 2)
        else:ell(c_('brown'),(x,-.2,.95),(.2,.16,.28))
@card('#F1D5DE')
def k_crit():
    prop(scales,(0,.2,0),sc=1.12);check((-2.1,-.6,2.3),.42);cross((2.1,-.6,2.35),.42)
@card('#D6E8F4',far)
def k_strain():
    hills();rail(-9,9);prop(lambda:loco('pur'),(3.0,0,.12),(0,0,180),.98)
    for i,c in enumerate(('red','blue','green')):
        prop(lambda c=c:wagon(c),(.05-i*2.95,0,.12),(0,0,180),.95);prop(lambda c=c:(box(1.5,1,.8,c_('wood'),(0,0,0),r=.1),star(gold(),.2,(0,-.55,.42))),(.05-i*2.95,0,1.75),sc=.85)
@card('#DDEFE4')
def k_spaint():
    def pal():
        P=[(1.9*math.cos(a)*(1+.08*math.sin(3*a)),1.45*math.sin(a)) for a in[i*math.pi/12 for i in range(24)]];poly(P,.16,c_('wood',.45),(0,0,0),bev=.08)
        for i,c in enumerate(('red','gold','green','blue','pur')):a=math.radians(20+i*38);ell(M(C[c],.15,.1,1),(1.15*math.cos(a),-.2,.85*math.sin(a)),(.34,.14,.3))
        cyl(.24,.3,c_('navy'),(.3,.05,-.75),(90,0,0),bev=.02)
    prop(pal,(-1.4,0,1.9),(0,-6,8),1.2);prop(lambda:(cyl(.13,2.4,c_('blue'),(0,0,1),bev=.04),cyl(.17,.4,c_('grey',.2),(0,0,.65),bev=.03),ell(c_('red'),(0,0,.42),(.19,.17,.42))),(2.0,-.8,.35),(0,30,0),1.1)
@card('#F9D9DE')
def k_sfeel():
    P=[(3.3,1.0,'sad','rabbit'),(0,2.0,'ok','rabbit'),(-3.3,3.0,'happy','rabbit')]
    for i in range(40):t=i/39;ball(.1,c_('red'),(3.3-6.6*t,.6,.8+2.0*t))
    for x,z,m,k in P:prop(animal('panda' if 1 else k,m),(x,-.2,z),(0,0,0),.92)
@card('#DCD5F4')
def k_sbuild():
    prop(factory,(-2.2,.6,0),sc=1.05);box(5.4,1.3,.35,c_('navy'),(2.4,-.9,.35),r=.16)
    for i in range(6):cyl(.22,1.35,c_('grey',.25),(.2+i*.88,-.2,.36),(90,0,0),bev=.04)
    for i,(c,r) in enumerate((('red','cat'),('gold',''),('green',''))):box(1.1,.9,1.0,c_(c),(1.1+i*1.4,-.9,.7),r=.14);star(M('#FFFFFF',.3),.22,(1.1+i*1.4,-1.42,1.2))
    for x,z,r in((.1,3.0,.3),(.5,3.6,.42),(1.2,4.1,.5)):ball(r,M('#FFFFFF',.7,.2,0),(x,.8,z))
@card('#F6E2C4')
def k_smiss():
    puzzle('gold',(-3.2,0,.1),(0,0,0),1.4,1,0);puzzle('org',(3.4,0,.1),(0,0,0),1.4,0,1);puzzle('teal',(.1,-.6,1.4),(0,-14,0),1.4,1,1)
@card('#D6E0F8')
def k_lmp():
    for i,c in enumerate(('green','teal','blue','pur','red')):box(1.6,1.4,.6+i*.6,c_(c),(3.4-i*1.7,0,0),r=.13)
    star(gold(),.55,(-3.4,0,3.75));prop(animal('fox','happy'),(1.75,-.1,1.95),(0,0,8),.62)
if __name__=='__main__':
    names=[n for a in sys.argv[3:] for n in K if n==a or a=='all'];sm=int(sys.argv[2]);sc=int(sys.argv[1])
    for n in names:
        o=f'/home/claude/studio/gm/out/c_{n}.png'
        if os.environ.get('SKIP') and os.path.exists(o):continue
        t=time.time()
        try:
            reset();K[n]();bpy.context.scene.render.film_transparent=False;render('../gm/out/c_'+n,640,300,sm,sc);print('OKK',n,round(time.time()-t,1),flush=True)
        except Exception as e:
            import traceback;print('BAD',n,traceback.format_exc()[-400:],flush=True)
