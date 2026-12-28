/* הבמאי: מקבל תסריט ומזיז את הצעצועים */
const Dir=(()=>{
let R,scene,cam,sun,hemi,env,set,actors={},items={},gen=null,clock=0,cb={},paused=false,ladder=null,part=null,cast=[];
const foc={x:0,y:1.1,w:8,cx:0,cy:1.1,cw:8},narr={until:0},UP=new T3.Vector3();let speakers=[],voiceEnd=null;
function init(canvas,cbs){cb=cbs;R=new T3.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!cbs.keep});R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.toneMapping=T3.NoToneMapping;
  scene=new T3.Scene();cam=new T3.PerspectiveCamera(30,16/9,.1,80);hemi=new T3.HemisphereLight('#fff','#c9b79a',1.5);sun=new T3.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-4,near:1,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;scene.add(hemi,sun,sun.target);
  const e=new T3.Scene();e.background=new T3.Color('#8b95ab');for(const[x,y,z,w,h]of[[0,6,3,7,3],[-6,3,3,2,5],[6,2,4,2,4]]){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:'#fff',side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
  const pm=new T3.PMREMGenerator(R);env=pm.fromScene(e,.03).texture;scene.environment=env}
function light(time){const s=SKY[time],n=time==='night';sun.color.set(s[2]);sun.intensity=s[3]*(set.P.out?.86:.7);hemi.intensity=n?.75:(set.P.out?1.15:1.3);sun.position.set(time==='evening'?-7:4.5,time==='evening'?6:9,7);const v=n?.28:.5;scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=v})}
let fx=[],worn=[];const X={};
function clearAll(){fx=[];foc.lock=0;worn.forEach(o=>o.parent&&o.parent.remove(o));worn=[];if(set){set.bg&&set.bg.dispose();const keep=new Set(geos.values());set.g.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose()})}for(const k in actors)scene.remove(actors[k].m.root);for(const k in items){items[k].parent&&items[k].parent.remove(items[k])}actors={};items={};if(ladder){scene.remove(ladder);ladder=null}if(set)scene.remove(set.g)}
const build=id=>{const d=CHARS[id];return d.k==='p'?person(d):d.k==='a'?animal(d):vehicle(id,d)};
const pool={};
function add(id,n){const m=pool[id]||(pool[id]=build(id));m.root.visible=true;const a={id,n,m,k:CHARS[id].k,x:0,y:0,z:.5,ry:0,emo:'calm',pose:'stand',sp:0,ph:Math.random()*6,cur:{},talk:0,yaw:0,bl:Math.random()*3,hop:0};scene.add(m.root);actors[id]=a;return a}
const spot=k=>set.P.spots[k];
function where(t,a){if(actors[t]&&t!==a?.id){const o=actors[t];return{x:o.x,z:o.z,y:o.y+o.m.h*.7,o}}const s=spot(t);if(s)return{x:s.x,z:s.z,y:s.c||1,s};if(items[t]){UP.set(0,0,0);items[t].getWorldPosition(UP);return{x:UP.x,z:UP.z,y:UP.y,it:1}}return null}
function floorItem(k,x,y,z){const o=items[k]||(items[k]=ITEM3[k]());o.parent&&o.parent.remove(o);o.position.set(x,y,z);o.rotation.set(0,.4,0);scene.add(o);return o}
function hold(a,k){if(a.hold&&a.hold!==k)drop(a);const o=items[k]||(items[k]=ITEM3[k]());for(const j in actors)if(actors[j].hold===k)actors[j].hold=null;o.parent&&o.parent.remove(o);o.position.set(0,k==='basket'||k==='bucket'?-.18:0,.06);o.rotation.set(k==='umbrella'?1.2:.9,0,0);a.m.J.rh.add(o);a.hold=k}
function drop(a){if(a.hold){floorItem(a.hold,a.x+.45,.16,a.z+.25);a.hold=null}}
function load(pt,cst){clearAll();part=pt;cast=cst;speakers=[];narr.v=null;narr.until=0;makeSet.extra=1;set=makeSet(pt.p,pt.t);makeSet.extra=0;scene.add(set.g);scene.background=set.bg;light(pt.t);
  const ids=[];for(const l of pt.l)if(l.c!=='_n')for(const q of[l.c,l.t])if(CHARS[q]&&!ids.includes(q)&&cst.some(c=>c.id===q))ids.push(q);
  const used=ids.filter(i=>canV(pt.p)||CHARS[i].k!=='v'),walkers=used.filter(i=>CHARS[i].k!=='v'),first={};pt.l.forEach(l=>{if(l.c!=='_n'&&!first[l.c])first[l.c]=l});
  const onIt=walkers.filter(i=>first[i]&&['on','sit'].includes(first[i].a)),slots=walkers.filter(i=>!onIt.includes(i)),n=slots.length,gap=n>3?1.25:1.5;
  let v=0;for(const id of used){const a=add(id,cst.find(c=>c.id===id).n),f=first[id];a.emo=(f&&f.e)||pt.e;
    if(a.k==='v'){a.z=-1.45;a.ry=0;a.slot=-1.3+(v++)*3.4;a.x=a.slot}else{const i=slots.indexOf(id);a.slot=i<0?0:((n-1)/2-i)*gap;a.x=a.slot;a.z=.55+(i%2)*.25}
    if(f&&f.a==='enter')a.x=a.k==='v'?-9:(a.slot>=0?7:-7);
    if(f&&(f.a==='on'||f.a==='sit'))perch(a,f.t)}
  /* חפצים שמישהו עומד להרים מחכים במקום הנכון */
  const vp={};for(const l of pt.l){if(['go','run'].includes(l.a))vp[l.c]=l.t;if(l.a==='pick'&&ITEMS[l.t]&&!items[l.t]&&actors[l.c]){const s=spot(vp[l.c]),a=actors[l.c];if(s){const y=s.s?s.s+.13:({table:.92,counter:1.14,fruit:.95,desk:.9}[vp[l.c]]||.15);floorItem(l.t,s.x+.4,y,y>.2?s.z+(s.s?.05:-.3):s.z+.55)}else floorItem(l.t,a.slot+.7,.15,.9)}}
  for(const k in actors){snap(actors[k])}if(pt.t==='rain'){Object.assign(X,{put:o=>{set.g.add(o);return o},fx:f=>fx.push(f)});rain(X);clouds(X)}foc.x=foc.cx=0;foc.y=foc.cy=1.35;foc.w=foc.cw=8.4;update(.001)}
function perch(a,t){if(t==='floor'||!spot(t)){if(a.k==='p'){a.pose='sit';a.y=-.42*a.m.s}else a.pose='sitA';return}const s=spot(t);a.x=s.x+(s.s&&Object.values(actors).some(o=>o!==a&&o.on===t)?.7:0);a.on=t;a.z=s.z+(s.c?.1:.1);const h=s.s||s.c;if(a.k==='p'){a.y=h-.42*a.m.s;a.pose='sit'}else{a.y=h+.02;a.pose='sitA'}a.ry=0}
const ease=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
const turn=(a,t)=>{let d=(t-a.ry)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a.ry+d};
function snap(a){a.cur={};a.rry=a.ry}
/* ---------- תנוחה בכל רגע ---------- */
function pose(a,dt){
  const J=a.m.J,t=clock+a.ph,s=Math.sin,e=a.emo,r=a.m.root;a.bl-=dt;const blink=a.bl<0?1:0;if(a.bl<-.13)a.bl=1.6+Math.random()*3;
  a.rry=ease(a.rry??a.ry,turn({ry:a.rry??a.ry},a.ry),9,dt);
  let hop=a.hop;r.position.set(a.x,a.y+hop,a.z);r.rotation.y=a.rry;
  if(a.k==='v'){a.m.W.forEach(([g,rad])=>g.rotation.z-=a.sp*(a.dir||1)*dt/rad);a.m.body.position.y=a.sp?Math.abs(s(t*16))*.018:s(t*9)*.004;a.m.body.rotation.z=a.honk?s(clock*40)*.012:0;return}
  const q={lax:0,laz:.1,lay:0,lex:-.15,rax:0,raz:.1,ray:0,rex:-.15,ll:0,rl:0,lk:0,rk:0,tx:0,tz:0,hx:0,hy:0,hz:0,by:s(t*2.1)*.006,bx:0};
  const open=a.talk?(s(clock*17)+s(clock*11.3)>.2?2:s(clock*17)>-.6?1:0):0;
  a.m.face.draw(e,a.pose==='sleep'?1:blink,a.pose==='sleep'?0:open);
  if(a.k==='p'){
    q.hy=s(t*.6)*.12;q.hz=s(t*.45)*.04;
    if(e==='happy'){q.by+=Math.abs(s(t*3))*.02;q.laz=q.raz=.2;q.hz=s(t*2)*.08}
    if(e==='sad'){q.hx=.2;q.tx=.1;q.laz=q.raz=.03;q.hy=s(t*.5)*.08}
    if(e==='angry'){q.laz=q.raz=.62;q.lex=q.rex=-1.55;q.lay=.9;q.ray=-.9;q.tx=.07;q.hx=.08;q.hz=s(t*5)*.03}
    if(e==='scared'){q.lax=q.rax=-1;q.lex=q.rex=-1.9;q.lay=.35;q.ray=-.35;q.tx=-.08;q.tz=s(t*32)*.018}
    if(e==='worried'){q.rax=-.75;q.rex=-2.15;q.ray=-.4;q.lax=-.5;q.lex=-1.3;q.lay=.8;q.hz=.12+s(t)*.05}
    if(e==='surprised'){q.laz=q.raz=.85;q.lex=q.rex=-1.2;q.lax=q.rax=-.4;q.tx=-.08;q.hx=-.1}
    if(e==='shy'){q.hx=.22;q.hy=.32;q.lax=q.rax=-.35;q.lex=q.rex=-.85;q.lay=.7;q.ray=-.7;q.tz=s(t*1.6)*.05}
    if(e==='tired'){q.hx=.25+s(t*.9)*.1;q.tx=.12;q.laz=q.raz=.02}
    if(a.talk){q.rax=-.75+s(t*3.4)*.3;q.rex=-1.15+s(t*4.1)*.35;q.ray=-.2;q.lax=-.35+s(t*2.7+1)*.28;q.lex=-.9+s(t*3.3)*.3;q.hx+=s(t*5)*.06;q.hy=s(t*1.7)*.18}
    if(a.think){q.rax=-.95;q.rex=-2.05;q.ray=-.45;q.hx=-.14;q.hz=.16;q.lax=-.45;q.lex=-1.35;q.lay=.85}
    const w=a.pose;
    if(a.sp){const f=clock*(a.sp>2.6?13:8.4),A=a.sp>2.6?.95:.58,c=s(f);q.ll=c*A;q.rl=-c*A;q.lk=Math.max(0,s(f-1.7))*A*1.3;q.rk=Math.max(0,-s(f-1.7))*A*1.3;q.by=Math.abs(Math.cos(f))*.05;q.lax=-c*A*.9;q.rax=c*A*.9;q.lay=q.ray=0;q.laz=q.raz=.12;q.lex=q.rex=a.sp>2.6?-1.5:-.45;q.tz=c*.05;q.tx=a.sp>2.6?.2:.05;if(e==='sad'||e==='tired')q.hx=.3}
    if(w==='sit'){const fl=a.y<-.1;q.ll=q.rl=-1.5;q.lk=q.rk=fl?.06:1.45+s(t*2)*.07;if(!a.talk&&!a.think&&(e==='calm'||e==='sad'||e==='tired')){q.lax=q.rax=-.55;q.lex=q.rex=-.7}}
    if(w==='point'){const k=a.side<0?'r':'l';/* יד ימין של הדמות היא בצד החיובי */q[k+'ax']=-1.5+s(t*5)*.05;q[k+'ay']=a.yaw;q[k+'ex']=-.03;q[k+'az']=0}
    if(w==='wave'){q.rax=-.2;q.raz=2.45+s(t*9)*.28;q.rex=-.25;q.ray=0;q.hz=.12}
    if(w==='clap'){const c=Math.abs(s(t*7.5));q.lax=q.rax=-1.15;q.lex=q.rex=-.75;q.lay=.12+(1-c)*.55;q.ray=-q.lay;q.lay=-q.ray-0;q.lay=.62-c*.55+.05;q.ray=-q.lay;q.by+=c*.03}
    if(w==='dance'){const c=s(t*6);q.laz=1.5+c*.7;q.raz=1.5-c*.7;q.ll=c*.5;q.rl=-c*.5;q.lk=Math.max(0,c)*.8;q.rk=Math.max(0,-c)*.8;q.by=Math.abs(c)*.12;q.tz=c*.13;q.lex=q.rex=-.6;q.lay=q.ray=0}
    if(w==='jump'){q.laz=q.raz=hop>.05?2.3:.5;q.ll=q.rl=hop>.05?-.25:-.55;q.lk=q.rk=hop>.05?.5:1.1;q.by=hop>.02?0:-.1;q.lex=q.rex=-.2;q.lax=q.rax=0;q.lay=q.ray=0}
    if(w==='search'){q.tx=.42;q.hy=s(t*1.9)*.75;q.hx=.12;q.rax=-.7;q.rex=-1.55;q.ray=-.2;q.lax=-.5+s(t*3)*.3;q.lex=-.6}
    if(w==='crouch'){q.ll=q.rl=-1.15;q.lk=q.rk=1.95;q.by=-.24;q.tx=.55;q.rax=-1.1;q.rex=-.1;q.lax=-.3;q.hx=.1}
    if(w==='give'){q.rax=-1.42;q.rex=-.12;q.ray=-.1;q.tx=.1}
    if(w==='take'){q.rax=-1.25;q.lax=-1.25;q.rex=q.lex=-.35;q.tx=.05}
    if(w==='hug'){q.lax=q.rax=-1.35;q.lay=.3;q.ray=-.3;q.lex=q.rex=-.95;q.tx=.14;q.hz=.18}
    if(w==='read'){q.lax=q.rax=-.85;q.lay=.42;q.ray=-.42;q.lex=q.rex=-1.05;q.hx=.4;q.tx=.05;q.tz=s(t*1.8)*.05;q.hy=s(t*1.1)*.12}
    if(w==='climb'){const c=s(a.y*9);q.lax=-2.2+c*.5;q.rax=-2.2-c*.5;q.lex=q.rex=-.5;q.ll=-.65+c*.45;q.rl=-.65-c*.45;q.lk=q.rk=.9;q.hx=-.2;q.lay=q.ray=0}
    if(w==='top'){q.lax=-1.6;q.lex=-.5}
    if(w==='fall'){q.bx=-1.45;q.laz=q.raz=1.25;q.ll=-.35;q.rl=-.1;q.by=.14;q.lay=q.ray=0;q.lax=q.rax=0}
    if(w==='sleep'){q.bx=-1.5;q.by=.16+s(t*1.6)*.015;q.lax=q.rax=-.5;q.lex=q.rex=-1.3;q.lay=.6;q.ray=-.6;q.hx=0;q.hy=0;q.hz=.1}
    if(w==='hammer'){const c=Math.pow(Math.abs(s(clock*5.5)),.6);q.rax=-2.1+c*1.1;q.rex=-.9+c*.5;q.ray=0;q.lax=-1.05;q.lex=-.35;q.tx=.1+c*.06;q.hx=.1}
    if(w==='pet'){q.ll=q.rl=-1.15;q.lk=q.rk=1.95;q.by=-.24;q.tx=.4;q.rax=-1.0+s(t*4)*.16;q.rex=-.2;q.ray=s(t*4)*.18;q.lax=-.4;q.lex=-.5;q.hx=.08}
    if(w==='sow'){q.tx=.34;q.rax=-.95+s(t*5)*.2;q.rex=-.25;q.ray=s(t*2.5)*.3;q.hx=.2}
    if(w==='water'){q.tx=.18;q.rax=-1.1+s(t*2)*.06;q.rex=-.2;q.hx=.2}
    if(w==='reach'){q.lax=-2.55+s(t*4)*.12;q.rax=-2.7-s(t*4)*.12;q.lex=q.rex=-.2;q.lay=q.ray=0;q.laz=q.raz=.02;q.hx=-.25;q.by=Math.abs(s(t*2))*.03}
    if(w==='cover'){q.lax=q.rax=-2.35;q.laz=q.raz=.25;q.lex=q.rex=-1.25;q.lay=.3;q.ray=-.3;q.hx=.12;q.tz=s(t*20)*.012}
    if(w==='sing'){q.ll=q.rl=-1.5;q.lk=q.rk=1.4;q.tz=s(clock*2.6)*.1;q.hz=s(clock*2.6)*.12;q.lax=q.rax=-.95;q.lex=q.rex=-.6;q.lay=.35-Math.abs(s(clock*5.2))*.3;q.ray=-q.lay}
    if(w==='cry'){q.hx=.42;q.tx=.14;q.lax=q.rax=-1.25;q.lex=q.rex=-1.75;q.lay=.42;q.ray=-.42;q.by=Math.abs(s(t*9))*.018;q.hy=0}
    if(w==='laugh'){q.hx=-.18+s(t*11)*.05;q.by=Math.abs(s(t*11))*.035;q.lax=q.rax=-.6;q.lex=q.rex=-1.7;q.lay=.6;q.ray=-.6;q.tx=s(t*11)*.04}
    if(w==='eat'||w==='drink'){const c=Math.max(0,s(t*2.6));q.rax=-.75-c*.45;q.rex=-1.35-c*.75;q.ray=-.35;q.hx=w==='drink'?-.18*c:.08*c}
    if(w==='pray'){q.tx=.1+s(t*3)*.13;q.lax=q.rax=-.85;q.lay=.42;q.ray=-.42;q.lex=q.rex=-1.1;q.hx=.3}
    if(w==='write'){q.rax=-.95;q.rex=-.8+s(t*8)*.06;q.ray=-.25+s(t*5)*.16;q.lax=-.8;q.lex=-1.1;q.lay=.5;q.hx=.38;q.tx=.12}
    if(w==='sweep'){q.lax=-.95+s(t*3.4)*.2;q.rax=-.75+s(t*3.4)*.2;q.lay=.5;q.ray=-.35+s(t*3.4)*.35;q.lex=q.rex=-.6;q.tx=.16;q.tz=s(t*3.4)*.08}
    if(w==='shake'){q.rax=-1.3+s(t*9)*.1;q.rex=-.25;q.ray=-.1}
    if(w==='throw'){q.rax=-2.6;q.rex=-.7;q.tx=-.12}
    if(w==='shiver'){q.lax=q.rax=-1;q.lex=q.rex=-1.9;q.lay=.6;q.ray=-.6;q.tz=s(t*38)*.025;q.hx=.15}
    if(w==='standsing'){q.lax=-.7+s(t*2.5)*.3;q.rax=-.7-s(t*2.5)*.3;q.lex=q.rex=-.6;q.laz=q.raz=.5;q.hx=-.12;q.tz=s(t*2.5)*.07}
    if(a.phone){q.rax=-1.0;q.rex=-2.3;q.ray=-.12;q.raz=.35;q.hz=-.1}
    if(a.carry){q.lax=q.rax=-.95;q.lay=.25;q.ray=-.25;q.lex=q.rex=-.95}
    else if(a.hold&&!['point','give','wave','climb','jump','clap','dance','sleep','fall','read','crouch','hug','hammer','sow','water','reach','pet','eat','drink','pray','write','sweep','shake','throw','cry'].includes(w)&&!a.phone&&!a.talk){q.rax=Math.min(q.rax,-.62);q.rex=-.95;q.ray=0;if(a.hold==='umbrella'){q.rax=-.9;q.rex=-1.5}}
    if(a.look!=null&&!a.sp&&w!=='search')q.hy=Math.max(-.95,Math.min(.95,a.look));
    const c=a.cur,rate=a.sp?16:9;for(const k in q)c[k]=c[k]==null?q[k]:ease(c[k],q[k],rate,dt);
    if(a.hold&&items[a.hold])items[a.hold].rotation.x=-(c.rax+c.rex+c.tx);J.la.rotation.set(c.lax,-(-c.lay),-c.laz);J.ra.rotation.set(c.rax,c.ray,c.raz);J.le.rotation.x=c.lex;J.re.rotation.x=c.rex;J.ll.rotation.x=c.ll;J.rl.rotation.x=c.rl;J.lk.rotation.x=c.lk;J.rk.rotation.x=c.rk;
    a.m.tor.rotation.set(c.tx,0,c.tz);a.m.head.rotation.set(c.hx,c.hy,c.hz);a.m.body.position.y=c.by;a.m.body.rotation.x=c.bx;
  }else{
    const g={lf:0,rf:0,lb:0,rb:0,tx:0,hx:0,hy:s(t*.7)*.2,hz:s(t*.5)*.08,by:0,tail:s(t*(e==='happy'?13:3))*(e==='happy'?.6:.22),tl:0,bx:0};
    if(e==='sad'||e==='tired'){g.hx=.4;g.tl=-1}if(e==='scared'){g.hz=s(t*34)*.03;g.tl=-1.1;g.hx=.12}if(a.talk)g.hx=-.18+s(t*9)*.08;
    if(a.sp){const f=clock*(a.sp>2.6?17:11),c=s(f)*(a.sp>2.6?.85:.55);g.lf=g.rb=c;g.rf=g.lb=-c;g.by=Math.abs(Math.cos(f))*.05}
    if(a.pose==='sitA'){g.tx=-.5;g.lb=g.rb=-1.2;g.lf=g.rf=.1;g.by=-.04;g.hx+=.42}if(a.pose==='jump'){g.lf=g.rf=hop>.05?-.7:0;g.lb=g.rb=hop>.05?.6:0}
    if(a.pose==='sleep'){g.by=-.2;g.lf=g.rf=-1.35;g.lb=g.rb=1.35;g.hx=.35;g.hz=.2}if(a.by){g.lf=g.rf=.5;g.lb=g.rb=-.4}
    if(a.look!=null&&!a.sp)g.hy=Math.max(-.9,Math.min(.9,a.look));
    const c=a.cur;for(const k in g)c[k]=c[k]==null?g[k]:ease(c[k],g[k],k==='tail'?30:12,dt);for(const k of['lf','rf','lb','rb'])J[k].rotation.x=c[k];a.m.tor.rotation.x=c.tx;J.tail.rotation.set(c.tl,0,c.tail);a.m.head.rotation.set(c.hx,c.hy,c.hz);a.m.body.position.y=c.by;
    if(a.by){const b=a.by;a.x=b.x+Math.sin(b.rry)*.36*b.m.s;a.z=b.z+Math.cos(b.rry)*.36*b.m.s+.03;a.y=b.y+.6*b.m.s;a.ry=b.rry+1.25;r.position.set(a.x,a.y,a.z)}
  }}
/* ---------- פעולות ---------- */
function*wait(s){let t=0;while(t<s)t+=yield}
const focus=(l,w)=>{if(foc.lock)return;const xs=l.filter(Boolean).map(o=>o.x),ys=l.filter(Boolean).map(o=>o.y||0);if(!xs.length)return;foc.x=(Math.min(...xs)+Math.max(...xs))/2;foc.w=Math.max(w,Math.max(...xs)-Math.min(...xs)+2.4);foc.y=Math.max(...ys)*.8+(foc.w<5?1.3:1.4)};
function*move(a,x,z,sp){getUp(a);a.look=null;const v=a.k==='v';a.sp=sp;let g=0;while(g++<2000){const dt=yield,dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),st=sp*dt;if(d<=st+.01){a.x=x;a.z=z;break}a.x+=dx/d*st;a.z+=dz/d*st;if(v){a.dir=Math.sign(dx)||1;a.ry=a.dir>0?0:Math.PI;}else a.ry=Math.atan2(dx,dz);foc.x=a.x*.85;foc.w=v?8:6;foc.y=1.4}a.sp=0;if(!v)a.ry=0}
function getUp(a){if(a.on||a.pose==='sit'||a.pose==='sitA'||a.pose==='sleep'||a.pose==='fall'){const up=a.y>.02;if(a.on||up)a.z=Math.max(a.z,(a.z||0)+.55);a.y=0;a.on=null}a.pose='stand';a.hop=0}
const free=(a,x,z)=>{for(let i=0;i<5;i++){if(!Object.values(actors).some(o=>o!==a&&o.k!=='v'&&!o.by&&Math.hypot(o.x-x,o.z-z)<.75&&o.y<.4))break;x+=(x>0?-1:1)*.85}return x};
function*goTo(a,t,sp){const w=where(t,a);if(!w)return;if(a.k==='v'){const side=w.x>0?-1:1;let x=w.x+side*(a.m.len+.85);for(const o of Object.values(actors))if(o!==a&&o.k==='v'&&Math.abs(o.x-x)<o.m.len+a.m.len)x=o.x+side*(o.m.len+a.m.len+.3);yield*move(a,x,-1.45,3.4);return}
  if(w.o){const big=w.o.k==='v'?w.o.m.len+.3:.98,s=a.x>=w.o.x?1:-1;yield*move(a,w.o.x+s*big,w.o.k==='v'?-.3:w.o.y>.4?w.o.z+1.2:w.o.z+.02,sp);a.ry=-s*.85;if(w.o.k!=='v'&&!w.o.by&&w.o.y<.4&&w.o.pose==='stand')w.o.ry=s*.6}
  else if(w.it)yield*move(a,w.x-.42,w.z+(w.y>.3?.75:-.05),sp);
  else{const z=w.s.s?w.z+.95:Math.max(w.z+.85,Object.values(actors).some(q=>q.k==='v')&&!w.s.c?-.2:-2.05),x=free(a,w.x-(w.s.c?.75:0),z);yield*move(a,x,z,sp);a.ry=.5*Math.sign(w.x-x)||0}}
function aim(a,t){const w=where(t,a);if(!w)return null;const g=Math.atan2(w.x-a.x,w.z-a.z);let f=Math.max(-.8,Math.min(.8,g));if(a.y<.3||a.pose==='stand')a.ry=f;let d=g-a.ry;d=Math.atan2(Math.sin(d),Math.cos(d));a.look=Math.max(-.9,Math.min(.9,d));return{w,d}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function*act(l,a){
  const t=l.t,o=actors[t],T=a.k==='v'?3.4:1.9;
  if(!['look','point','stand'].includes(l.a))a.look=null;if(a.phone&&l.a!=='phone'){a.phone=0}
  switch(l.a){
  case'go':yield*goTo(a,t,T);break;
  case'run':yield*goTo(a,t,3.6);break;
  case'enter':if(Math.abs(a.x)<6)a.x=a.k==='v'?-9:(a.slot>=0?7:-7);foc.x=a.slot*.6;yield*move(a,a.slot,a.k==='v'?-1.45:.6,a.k==='v'?4.2:2.3);break;
  case'exit':{const h=a.hold;yield*move(a,a.k==='v'?10:(a.x>1?7.5:-7.5),a.k==='v'?-1.45:Math.max(a.z,.4),a.k==='v'?4.2:2.4);break}
  case'sit':{if(a.on===t&&t){focus([a],5);yield*wait(.9);break}const s=spot(t);if(s){yield*goTo(a,t,T);a.ry=0;yield*wait(.25)}perch(a,t);focus([a],4.6);yield*wait(1);break}
  case'on':if(a.on!==t)perch(a,t);focus([a],5.2);yield*wait(1.3);break;
  case'point':case'look':{const r=aim(a,t);if(r){focus([a,r.w.y>1.5?{x:r.w.x,y:.45}:r.w],5);if(l.a==='point'){a.side=r.d>0?-1:1;a.yaw=r.d;a.pose='point'}}yield*wait(1.5);break}
  case'wave':case'dance':case'clap':getUp(a);a.pose=l.a;focus([a],4.8);yield*wait(l.a==='dance'?2.6:1.7);if(!l.x)a.pose='stand';break;
  case'jump':getUp(a);focus([a],5);a.pose='jump';for(let i=0;i<3;i++){let q=0;while(q<.5){q+=yield;const u=Math.min(1,q/.5);a.hop=u>.2?Math.sin((u-.2)/.8*Math.PI)*.5*a.m.s:0}}a.hop=0;a.pose='stand';break;
  case'search':getUp(a);focus([a],4.4);a.pose='search';yield*wait(2.4);if(!l.x)a.pose='stand';break;
  case'pick':if(o&&o.k==='a'){if(dist(a,o)>1.6&&a.y<.3)yield*goTo(a,t,T);focus([a],4.2);if(a.y<.3){a.pose='crouch';yield*wait(.6)}else yield*wait(.4);o.by=a;o.on=null;o.pose='stand';a.carry=o;a.pose=a.y>.3?'top':'stand';o.emo=l.e||o.emo;yield*wait(.6)}
    else{if(!items[t])floorItem(t,a.x+.6,.15,a.z+.2);yield*goTo(a,t,T);focus([a],4.2);const hi=items[t].position.y>.3;a.ry=hi?2.6:.7;a.pose=hi?'give':'crouch';yield*wait(.65);hold(a,t);yield*wait(.2);a.pose='stand';a.ry=0;yield*wait(.7)}break;
  case'put':if(a.carry){const c=a.carry;a.pose='crouch';yield*wait(.6);c.by=null;a.carry=null;c.y=0;c.x=a.x+.8;c.z=a.z+.2;c.ry=0;yield*wait(.3)}else{if(!a.hold)hold(a,ITEMS[t]?t:'ball');focus([a],4.2);a.pose='crouch';yield*wait(.6);drop(a);yield*wait(.3)}a.pose='stand';break;
  case'give':if(!o)break;hold(a,l.i||'ball');yield*wait(.5);yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;a.ry=s*1.15;focus([a,o],3.9);a.pose='give';if(o.pose==='stand'&&o.k==='p'){o.ry=-s*1.15;o.pose='take'}yield*wait(.85);const it=l.i||'ball';if(o.k==='p')hold(o,it);else floorItem(it,o.x,.15,o.z+.5);a.hold=null;yield*wait(.7);a.pose='stand';if(o.pose==='take')o.pose='stand';a.ry=s*.6;o.ry=o.pose==='stand'?-s*.6:o.ry}break;
  case'hug':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;yield*move(a,o.x-s*(o.k==='p'?.52*Math.max(a.m.s,o.m.s):.6),o.z+.02,1);a.ry=s*1.45;a.pose='hug';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.45;o.pose='hug'}focus([a,o],3.7);yield*wait(2);a.pose='stand';if(o.pose==='hug')o.pose='stand';a.x-=s*.4;a.ry=s*.6;if(o.pose==='stand')o.ry=-s*.6}break;
  case'read':if(a.pose!=='sit')getUp(a);{const sat=a.pose==='sit';hold(a,'book');focus([a],4.2);if(!sat)a.pose='read';yield*wait(2.6);if(!l.x&&!sat)a.pose='stand'}break;
  case'climb':{const s=spot(t);if(!s||!s.c)break;const x=s.x-.68,z=s.z+.62,H=s.c-1.02*(a.m.s/1.27)+.05;yield*move(a,x,z+.25,T);if(!ladder){ladder=grp();for(const q of[-.24,.24])ladder.add(cap(.035,2.5,'#e9edf5',q,1.25,0));for(let i=0;i<8;i++)ladder.add(rot(cap(.026,.42,'#e9edf5',0,.2+i*.31,0),0,0,Math.PI/2));ladder.position.set(x,0,z-.12);ladder.rotation.x=-.13;scene.add(ladder)}yield*wait(.5);a.ry=Math.PI;a.pose='climb';while(a.y<H){a.y+=.85*(yield);a.z=z-a.y*.13;foc.x=a.x*.9;foc.w=5;foc.y=1.4+a.y*.8}a.pose='top';a.ry=1.15;yield*wait(.6);break}
  case'down':if(a.y>.3&&a.k==='p'&&ladder){a.ry=Math.PI*.8;if(!a.carry)a.pose='climb';while(a.y>0){a.y=Math.max(0,a.y-.95*(yield));foc.y=1.4+a.y*.8;foc.x=a.x*.9;foc.w=5}a.pose='stand';scene.remove(ladder);ladder=null;yield*move(a,a.x-.4,.2,1.9)}else{getUp(a);a.z=Math.max(a.z,.4);focus([a],5);yield*wait(1)}break;
  case'fall':getUp(a);focus([a],4.8);a.pose='fall';yield*wait(2);if(!l.x){a.pose='stand';yield*wait(.5)}break;
  case'sleep':focus([a],4.8);a.y=a.on?a.y+.42*a.m.s*(a.k==='p'?1:0):0;a.pose='sleep';yield*wait(2.6);break;
  case'cry':case'laugh':case'shiver':{const st=a.pose==='sit';if(!st)getUp(a);if(l.a==='cry')a.emo='sad';if(l.a==='laugh')a.emo='happy';if(l.a==='shiver'&&!l.e)a.emo='scared';focus([a],4.2);if(!st)a.pose=l.a;yield*wait(2.3);if(!l.x&&!st)a.pose='stand';break}
  case'sing':{const st=a.pose==='sit';if(!st)getUp(a);focus([a],4.6);a.pose=st?'sing':'standsing';a.talk=1;yield*wait(2.8);a.talk=0;a.pose=st?'sit':'stand';break}
  case'eat':case'drink':case'write':case'pray':case'sweep':case'build':case'water':case'sow':{const st=a.pose==='sit',P0=l.a==='build'?'hammer':l.a,it={eat:['apple','cake','bread'].includes(a.hold)?a.hold:'apple',drink:'cup',write:'pencil',pray:'book',sweep:'broom',build:'hammer',water:'can',sow:'basket'}[l.a];if(!st)getUp(a);const bd=(l.a==='water'||l.a==='sow')&&(spot('bed')?'bed':spot('flowers')?'flowers':'');if(bd)yield*goTo(a,bd,T);hold(a,it);focus([a],4.3);if(bd)a.ry=2.4;if(!st||l.a==='eat'||l.a==='drink')a.pose=P0;yield*wait(2.7);if(st)a.pose='sit';else if(!l.x)a.pose='stand';if(bd)a.ry=0;break}
  case'phone':hold(a,'phone');a.phone=1;focus([a],4);yield*wait(1.2);break;
  case'pet':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;a.ry=s*1.1;if(o.k==='a'&&o.m.s<1.25&&o.y<.3)a.pose='pet';else a.pose='shake';if(o.k==='a')o.emo='happy';focus([a,o],3.9);yield*wait(2.3);a.pose='stand';a.ry=s*.6}break;
  case'shake':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;yield*move(a,o.x-s*.86,o.z+.02,1);a.ry=s*1.3;a.pose='shake';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.3;o.pose='shake'}focus([a,o],3.8);yield*wait(1.8);a.pose='stand';if(o.pose==='shake')o.pose='stand';a.ry=s*.6;if(o.pose==='stand')o.ry=-s*.6}break;
  case'throw':if(!o)break;{const it=l.i||'ball';hold(a,it);const s=Math.sign(o.x-a.x)||1;a.ry=s*1.1;focus([a,o],5);if(Math.abs(o.x-a.x)<1.6)yield*move(a,o.x-s*2.1,a.z,T);a.ry=s*1.1;a.pose='throw';yield*wait(.7);a.hold=null;const q=items[it];q.parent&&q.parent.remove(q);scene.add(q);a.pose='give';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.1;o.pose='take'}const y1=o.k==='p'?.75*o.m.s:.3;let u=0;while(u<1){u=Math.min(1,u+(yield)/.75);q.position.set(a.x+(o.x-a.x)*u,.95*a.m.s*(1-u)+y1*u+Math.sin(u*Math.PI)*.75,a.z+(o.z+.25-a.z)*u);q.rotation.x=u*7}if(o.k==='p')hold(o,it);else floorItem(it,o.x+s*.3,.15,o.z+.4);yield*wait(.5);a.pose='stand';if(o.pose==='take')o.pose='stand'}break;
  case'hide':{const w=where(t,a);if(w){yield*move(a,w.x+(w.o?0:.1),w.z-(w.o?.55:.75),T);a.ry=0;focus([a],4.8);if(a.k==='p')a.pose='crouch';yield*wait(1.8);a.pose='stand'}break}
  case'honk':a.honk=1;focus([a],7);cb.honk&&cb.honk();yield*wait(1);a.honk=0;break;
  case'stop':focus([a],8);yield*wait(.9);break;
  default:if(a.pose!=='stand'&&!a.carry)getUp(a);focus([a],4.8);yield*wait(l.x?.3:1.5)}}
const words=x=>x.trim().split(/\s+/).length;
function*narrDone(){while(clock<narr.until&&!(narr.v&&narr.v.done))yield;if(narr.v&&narr.v.done)yield*wait(.35)}
function*say(l,a){yield*narrDone();cb.caption(cb.cc&&cb.cc()?a.n+': '+l.x.trim():'');const x=l.x.trim(),th=l.m==='think';
  if(a.k!=='v'){const near=Object.values(actors).filter(o=>o!==a&&o.k!=='v'&&!o.by&&Math.abs(o.x)<5&&dist(a,o)<4).sort((p,q)=>dist(a,p)-dist(a,q))[0];if(a.pose==='stand'&&near&&!th&&a.y<.3)a.ry=Math.sign(near.x-a.x)*.5;if(near&&!near.sp&&!th)for(const o of Object.values(actors))if(o!==a&&o.k!=='v'&&!o.by&&o.pose!=='sleep'){const g=Math.atan2(a.x-o.x,a.z-o.z)-o.ry;o.look=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(g),Math.cos(g))))}focus(near&&dist(a,near)<2.4&&!th?[a,near]:[a],3.7);if(a.y>.6)foc.y=a.y+1.2}
  yield*wait(.35);a[th?'think':'talk']=1;const n=words(x),v=cb.voice&&cb.voice(x,a,l),len=n*.4+1.5;let t=0;const b={a,x,th,n:0};speakers=[b];
  while(t<(v?len*2.6:len)){t+=yield;b.n=Math.ceil(t/.3);if(v&&v.done&&t>1)break;if(!v&&t>n*.36+.3)a.talk=0}
  a.talk=a.think=0;yield*wait(.35);speakers=[];cb.caption('');if(!['sit','sitA','top','sleep'].includes(a.pose))a.pose='stand'}
function*runPart(pt,cst){load(pt,cst);yield*wait(.7);const ls=pt.l;
  for(let i=0;i<ls.length;i++){const l=ls[i];cb.line&&cb.line(i);
    if(l.c==='_n'){if(!l.x.trim())continue;yield*narrDone();cb.caption(l.x);narr.v=cb.voice&&cb.voice(l.x,null,l);narr.until=clock+(words(l.x)*.42+1)*(narr.v?2.2:1);const nx=ls[i+1];if(!nx||nx.c==='_n')yield*narrDone();else yield*wait(Math.min(1.4,words(l.x)*.2));continue}
    const a=actors[l.c];if(!a)continue;a.emo=l.e||pt.e;yield*act(l,a);if(l.x&&l.x.trim())yield*say(l,a);else yield*wait(.25)}
  yield*narrDone();cb.caption('');foc.x=0;foc.w=8;foc.y=1.4;yield*wait(1.1);cb.line&&cb.line(-1)}
function*film(f,only){const ps=only==null?f.parts.map((p,i)=>i):[only];if(only==null){load(f.parts[0],f.cast);cb.part(-1);cb.card('title');yield*wait(2.6);cb.card('')}
  for(const i of ps){cb.part(i);cb.fade(1);yield*wait(.35);const g=runPart(f.parts[i],f.cast);g.next();cb.fade(0);let r;while(!(r=g.next(yield)).done);}
  cb.part(-1);cb.card(only==null?'end':'done')}
/* ---------- סצנה של סרט: הגדרה, תפאורה נוספת ומהלך ---------- */
function*all(...gs){let live=gs.filter(g=>!g.next().done);while(live.length){const dt=yield;live=live.filter(g=>!g.next(dt).done)}}
function*Do(c,a,t,o){o=o||{};const l={c,a,t:t||'',e:o.e||'',x:o.x||'',m:o.m||'say',i:o.i||''},A=actors[c];if(l.e)A.emo=l.e;yield*act(l,A);if(l.x)yield*say(l,A)}
function scn(sc){clearAll();speakers=[];ladder=null;clock=0;set=makeSet(sc.p,sc.t);scene.add(set.g);scene.background=set.bg;
  Object.assign(X,{A:actors,I:items,g:set.g,foc,focus,wait,move,all,do:Do,say:(c,x,m)=>say({x,m:m||'say'},actors[c]),hold:(c,k)=>hold(actors[c],k),drop:c=>drop(actors[c]),item:floorItem,goTo:(c,t,s)=>goTo(actors[c],t,s||1.9),go:(c,x,z,s)=>move(actors[c],x,z,s||2),fx:f=>fx.push(f),clock:()=>clock,
    wear:(c,o,k)=>{(k?actors[c].m[k]:actors[c].m.tor).add(o);worn.push(o);return o},put:o=>{set.g.add(o);return o}});
  for(const id in sc.who){const[x,z,emo,o]=sc.who[id],a=add(id,CHARS[id].n);Object.assign(a,{x,z,emo:emo||'calm',slot:x,look:null},o||{});if(o&&o.on)perch(a,o.on)}
  if(sc.set)sc.set(X);for(const k in actors)snap(actors[k]);for(const k in actors)if(actors[k].carry)actors[k].carry.by=actors[k];
  light(sc.t==='cloudy'?'cloudy':sc.t);const f=sc.cam||[0,1.4,8.2];foc.x=foc.cx=f[0];foc.y=foc.cy=f[1];foc.w=foc.cw=f[2];update(.001)}
function*runScn(sc){yield*wait(.3);yield*sc.go(X);yield*wait(.5)}
function size(w,h){const p=Math.min(2,devicePixelRatio||1);R.setPixelRatio(p);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function update(dt){
  if(!paused){clock+=dt;for(const f of fx)f(dt,clock);for(const k in actors)pose(actors[k],dt);for(const k in actors)if(actors[k].by)pose(actors[k],0);
    if(set&&set.g.rain){const p=set.g.rain.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*7;if(y<0)y+=7;p.setY(i,y)}p.needsUpdate=true}}
  const r=cb.still?99:2.6;foc.cx=ease(foc.cx,foc.x,r,dt);foc.cy=ease(foc.cy,foc.y,r,dt);foc.cw=ease(foc.cw,foc.w,r,dt);
  foc.cap=ease(foc.cap||0,cb.capOn&&cb.capOn()?foc.cw*.045:0,r,dt);
  const A=cam.aspect,w=A<1?Math.min(foc.cw,2.2+foc.cw*.42):foc.cw,d=Math.max(w/(2*Math.tan(.2618)*A),(foc.cw<5?3.5:4.4)/(2*Math.tan(.2618)));
  cam.position.set(foc.cx*.92,foc.cy+.75+d*.05,.4+d);cam.lookAt(foc.cx,foc.cy+(A<1?.15:0)-(foc.cap||0),0)}
function tick(dt){dt=Math.min(dt,.05);if(gen&&!paused){const r=gen.next(dt);if(r.done)gen=null}update(dt);bubbles()}
const V=new T3.Vector3();
function bubbles(){cb.bubble(speakers.map(b=>{const a=b.a;V.set(a.x,a.y+a.m.h*(a.k==='v'?1:1.06)+.06,a.z).project(cam);return{x:(V.x+1)/2,y:(1-V.y)/2,t:b.x,n:b.n,th:b.th,who:a.n}}))}
const render=()=>R.render(scene,cam);
function thumb(kind,id,w,h,ctx){const e=kind==='c';if(e){clearAll();set={g:grp(),P:{out:1,spots:{}}};scene.background=new T3.Color('#dbe6fa');const a=add(id,'');a.z=0;a.ry=a.k==='v'?-.5:-.25;a.emo='happy';snap(a);light('noon');clock=1.3;a.ph=0;a.bl=2;pose(a,.01);cam.aspect=w/h;const v=a.k==='v',an=a.k==='a',q=v?Math.max(.8,a.m.len/1.45):an?a.m.s:1;cam.position.set(0,v?1.5*q:an?.75*q:a.m.h*.8,v?7*q:an?2.9*q:a.m.s>1.1?3.5:3);cam.lookAt(0,v?.75:an?.5*q:a.m.h*.7,0)}
  else{clearAll();makeSet.extra=1;set=makeSet(id,'noon');makeSet.extra=0;scene.add(set.g);scene.background=set.bg;light('noon');cam.aspect=w/h;cam.position.set(0,2.4,11);cam.lookAt(0,1.6,0)}
  cam.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(w,h,false);render();ctx.drawImage(R.domElement,0,0,w,h)}
return{init,use(c){cb=c},load,size,tick,render,scene(sc){scn(sc);paused=false;gen=runScn(sc)},thumb,play(f,only){gen=film(f,only);paused=false},stop(){gen=null;paused=false;speakers=[];narr.until=0},get playing(){return!!gen},get paused(){return paused},pause(p){paused=p},dbg:()=>({actors,foc,clock,items})}
})();
