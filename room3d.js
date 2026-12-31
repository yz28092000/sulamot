/* חדר הבריחה בתלת ממד. נבנה מ-src/room3d בעזרת build.py: לא עורכים כאן */
(()=>{'use strict';
/* בונה את הצעצועים: דמויות, רכבים, חפצים ותפאורה */
const T3=THREE, mats=new Map();
function M(c,o={}){const k=c+JSON.stringify(o);if(!mats.has(k))mats.set(k,new T3.MeshStandardMaterial({color:c,roughness:.34,metalness:0,...o}));return mats.get(k)}
const geos=new Map(), G=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
function mesh(g,c,x=0,y=0,z=0,o){const m=new T3.Mesh(g,c.isMaterial?c:M(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(G('s'+r,()=>new T3.SphereGeometry(r,28,20)),c,x,y,z);m.scale.set(sx,sy,sz);return m};
const cap=(r,l,c,x,y,z)=>mesh(G('c'+r+'_'+l,()=>new T3.CapsuleGeometry(r,l,6,18)),c,x,y,z);
const cyl=(a,b,h,c,x,y,z)=>mesh(G('y'+a+'_'+b+'_'+h,()=>new T3.CylinderGeometry(a,b,h,28)),c,x,y,z);
const dome=(r,t0,t1,c,o)=>mesh(G('d'+r+t0+'_'+t1,()=>new T3.SphereGeometry(r,30,16,0,Math.PI*2,t0,t1-t0)),c,0,0,0,{side:2,...o});
function box(w,h,d,c,x,y,z,r=.06){
  r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
  const g=G('b'+[w,h,d,r],()=>{const s=new T3.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
    const e=new T3.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:4});e.translate(0,0,-(d-2*r)/2);return e});
  return mesh(g,c,x,y,z)}
const grp=(...k)=>{const g=new T3.Group();k.forEach(a=>a&&g.add(a));return g};
const at=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o};
const rot=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o};

/* ---------- פנים מצוירות שמשתנות לפי הרגש ---------- */
const FACE={calm:[0,0,1,.25],happy:[.08,.14,1,1.05],sad:[.02,.42,.85,-.8],angry:[-.12,-.5,.85,-.55],scared:[.14,.35,1.22,-.5],worried:[.06,.38,1,-.35],surprised:[.2,0,1.3,0],shy:[.05,.18,.8,.45],tired:[0,.2,.4,-.1]};
function makeFace(r,animal,brow){
  const cv=document.createElement('canvas');cv.width=256;cv.height=192;const x=cv.getContext('2d'),tx=new T3.CanvasTexture(cv);tx.colorSpace=T3.SRGBColorSpace;tx.anisotropy=4;
  const m=new T3.Mesh(new T3.SphereGeometry(r*1.012,30,20,Math.PI/2-1.1,2.2,.82,1.5),new T3.MeshStandardMaterial({map:tx,transparent:true,roughness:.4,depthWrite:false}));
  let last='';
  m.draw=(emo,blink,open)=>{const key=emo+blink+open;if(key===last)return;last=key;
    const [by,ba,es,mc]=FACE[emo]||FACE.calm;x.clearRect(0,0,256,192);x.lineCap='round';
    for(const s of[-1,1]){const cx=128+s*40,cy=78;
      if(['shy','scared','happy'].includes(emo)){x.fillStyle='rgba(235,90,80,'+(emo==='shy'?.5:.24)+')';x.beginPath();x.ellipse(128+s*66,112,17,11,0,0,7);x.fill()}
      if(blink){x.strokeStyle='#231a1c';x.lineWidth=5;x.beginPath();x.arc(cx,cy-3,11,.25*Math.PI,.75*Math.PI);x.stroke()}
      else{const big=es>1.1;if(big){x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy,17,20,0,0,7);x.fill()}
        x.fillStyle='#231a1c';x.beginPath();x.ellipse(cx,cy,big?9:11,big?11:14*es,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx-3,cy-5*Math.min(1,es),3.6,0,7);x.fill()}
      x.strokeStyle=brow;x.lineWidth=8;x.beginPath();const Y=46-by*60,dy=ba*17;x.moveTo(cx-s*16,Y-dy);x.lineTo(cx+s*16,Y+dy);x.stroke();
      if(emo==='sad'){x.fillStyle='#5db7f5';x.beginPath();x.ellipse(cx+s*7,108,6,9,0,0,7);x.fill()}}
    if(animal){x.fillStyle='#3a2320';x.beginPath();x.ellipse(128,104,11,8,0,0,7);x.fill()}
    const my=animal?126:124;
    if(open||emo==='surprised'){x.fillStyle='#7c2130';x.beginPath();x.ellipse(128,my+4,open===2?17:12,open===2?15:9+(emo==='surprised'?5:0),0,0,7);x.fill();x.fillStyle='#f08a8a';x.beginPath();x.ellipse(128,my+10,8,4,0,0,7);x.fill()}
    else{x.strokeStyle='#7c2130';x.lineWidth=6;x.beginPath();x.moveTo(104,my-mc*5+3);x.quadraticCurveTo(128,my+mc*20+3,152,my-mc*5+3);x.stroke()}
    tx.needsUpdate=true};
  m.draw('calm',0,0);return m}

/* ---------- אדם ---------- */
function person(d){
  const root=grp(),body=grp(),tor=grp(),head=grp(),J={};root.add(body);body.add(tor);tor.position.y=.52;
  const top=d.top,prof=[[.02,0],[.2,0],[.235,.05],[.225,.2],[.205,.36],[.15,.45],[.09,.5],[.02,.5]];
  tor.add(mesh(G('tor',()=>new T3.LatheGeometry(prof.map(p=>new T3.Vector2(...p)),32)),d.vest?'#f6f8fc':top));
  if(d.vest)tor.add(mesh(G('vest',()=>new T3.LatheGeometry(prof.slice(1,5).map(p=>new T3.Vector2(p[0]+.012,p[1])),32,.35,Math.PI*2-.7)),top,0,0,0,{side:2}));
  if(d.suit){tor.add(mesh(G('shirt',()=>new T3.LatheGeometry([[.214,.24],[.207,.36],[.153,.452],[.1,.5]].map(p=>new T3.Vector2(p[0]+.006,p[1])),16,-.42,.84)),'#ffffff',0,0,0,{side:2}));for(const y of[.08,.17])tor.add(sph(.018,'#cfd5e6',0,y,.238))}
  if(d.apron)tor.add(mesh(G('apron',()=>new T3.LatheGeometry([[.25,-.06],[.247,.05],[.236,.2],[.219,.34]].map(p=>new T3.Vector2(...p)),20,-1,2)),d.apron,0,0,0,{side:2}));
  if(d.coat){tor.add(mesh(G('coat',()=>new T3.LatheGeometry([[.31,-.3],[.3,-.27],[.262,-.05],[.243,.06]].map(p=>new T3.Vector2(...p)),32)),top,0,0,0,{side:2}));if(d.sash)tor.add(cyl(.246,.25,.07,d.sash,0,.07,0))}
  if(d.tallit){const tl=(k,p,c)=>mesh(G(k,()=>new T3.LatheGeometry(p.map(q=>new T3.Vector2(...q)),32,.42,Math.PI*2-.84)),c,0,0,0,{side:2});tor.add(tl('tal',[[.31,-.12],[.285,.1],[.262,.26],[.2,.42],[.12,.49]],'#fbfbf6'),tl('tal2',[[.314,-.08],[.308,-.03]],'#1b1e2a'),tl('tal3',[[.303,0],[.298,.03]],'#1b1e2a'))}
  if(d.back)tor.add(box(.34,.36,.18,'#e4572e',0,.24,-.28,.07),box(.26,.16,.07,'#ffd23f',0,.18,-.39,.03));
  if(d.steth)tor.add(rot(mesh(G('ste',()=>new T3.TorusGeometry(.12,.013,8,24,Math.PI)),'#2a2f45',0,.36,.2),-.35,0,Math.PI),sph(.035,'#aab2c6',0,.22,.25));
  if(d.belt){tor.add(cyl(.24,.243,.05,d.belt,0,.09,0));}
  if(d.bag){const b=box(.26,.2,.12,'#8a5a33',-.3,.06,.05);tor.add(b)}
  if(d.peot)for(const s of[-1,1]){tor.add(cap(.012,.12,'#ffffff',s*.17,-.06,.12))}
  for(const s of[-1,1]){const k=s<0?'l':'r',leg=grp(),kn=grp();leg.position.set(s*.115,.54,0);leg.add(cap(.1,.16,d.leg,0,-.12,0));kn.position.y=-.25;kn.add(cap(.09,.14,d.leg,0,-.1,0),sph(.125,'#1d2130',0,-.215,.045,.95,.62,1.35));leg.add(kn);body.add(leg);J[k+'l']=leg;J[k+'k']=kn;
    const arm=grp(),el=grp();arm.rotation.order='YXZ';arm.position.set(s*.225,.4,0);arm.add(cap(.074,.14,top,s*.02,-.09,0));el.position.set(s*.02,-.2,0);el.add(cap(.066,.1,top,0,-.07,0),cyl(.07,.07,.03,d.suit||d.vest?'#ffffff':top,0,-.15,0),sph(.078,d.skin,0,-.21,0,.9,1.05,1),sph(.034,d.skin,-s*.055,-.18,.045));arm.add(el);tor.add(arm);J[k+'a']=arm;J[k+'e']=el;const h=grp();h.position.set(0,-.25,.03);el.add(h);J[k+'h']=h}
  head.position.y=.47;tor.add(head);const H=grp();H.position.y=.3;H.scale.set(1.04,.98,1);head.add(H);const R=.3;
  H.add(mesh(G('head',()=>new T3.SphereGeometry(R,36,28)),d.skin),sph(.042,d.skin,0,-.035,.3));
  for(const s of[-1,1])H.add(sph(.06,d.skin,s*.3,-.02,0,.6,1,1));
  const face=makeFace(R,0,d.beard==='#f3f5f9'?'#c9cedb':d.hair);H.add(face);
  H.add(rot(dome(.31,0,1.42,d.hair),-.5));
  if(d.kipa)H.add(rot(dome(.323,0,.68,d.kipa),-.42));
  if(d.peot)for(const s of[-1,1])H.add(cap(.026,.12,d.hair,s*.292,-.1,.09),sph(.034,d.hair,s*.292,-.2,.1));
  if(d.beard){const b=dome(.318,1.97,Math.PI,d.beard);b.scale.set(1,1.34,1.04);H.add(b);for(const s of[-1,1])H.add(cap(.045,.14,d.beard,s*.277,-.07,.09));const mu=rot(cap(.02,.1,d.beard,0,-.083,.302),0,0,Math.PI/2);H.add(mu)}
  if(d.hk==='sht')H.add(mesh(G('sht',()=>new T3.TorusGeometry(.27,.115,14,34)),'#6b4226',0,.2,-.01),cyl(.25,.27,.14,'#14161f',0,.24,-.01));if(d.hk==='sht'){H.children[H.children.length-2].rotation.x=Math.PI/2;for(let i=0;i<14;i++)H.add(sph(.06,i%2?'#8a5a34':'#5a3519',Math.cos(i*.449)*.36,.21+(i%3)*.03,Math.sin(i*.449)*.36,1,1.5,1))}
  if(d.hk==='chef')H.add(cyl(.27,.26,.16,'#ffffff',0,.26,-.01),sph(.2,'#ffffff',-.13,.42,0),sph(.2,'#ffffff',.13,.42,0),sph(.2,'#ffffff',0,.46,-.09),sph(.18,'#ffffff',0,.42,.1));
  if(d.hk==='hard'){const y1=d.hc||'#ffc21a',y2=d.hc?'#dfe5f0':'#eaa900';H.add(rot(dome(.35,0,1.4,y1),-.1),rot(cyl(.4,.41,.03,y2,0,.07,.02),-.08),box(.07,.05,.5,y2,0,.33,-.02,.02))}
  if(d.hk==='round'){const o=dome(.29,0,1.35,'#1b1e2a');o.position.y=.14;H.add(cyl(.42,.42,.03,'#1b1e2a',0,.17,0),o,cyl(.292,.295,.05,'#3b4058',0,.2,0))}
  if(d.hk==='flat')H.add(rot(sph(.33,d.hc||'#6d6f78',0,.2,.02,1.08,.36,1.12),.12),rot(cyl(.2,.24,.03,'#54565e',0,.15,.24),.15));
  if(d.hk==='sailor')H.add(cyl(.33,.29,.1,'#ffffff',0,.22,0),cyl(.292,.296,.05,'#23408f',0,.17,0),sph(.04,'#23408f',0,.29,0));
  if(d.hk==='pilot')H.add(cyl(.36,.31,.14,'#ffffff',0,.23,-.02),cyl(.312,.315,.06,'#1f3a72',0,.16,-.01),box(.1,.08,.03,'#ffd23f',0,.2,.31,.02),rot(cyl(.2,.24,.025,'#14161f',0,.13,.2),.16));
  if(d.hk==='straw')H.add(cyl(.5,.5,.03,'#f0c45c',0,.17,0),cyl(.2,.28,.2,'#f0c45c',0,.27,0),cyl(.283,.287,.05,'#d8352c',0,.2,0));
  if(d.hat)H.add(cyl(.45,.45,.03,d.hat,0,.17,0),cyl(.25,.3,.25,d.hat,0,.3,0),cyl(.303,.306,.05,'#3b4058',0,.21,0));
  if(d.helmet){const g=dome(.345,0,1.35,d.helmet);H.add(rot(g,-.12),rot(cyl(.43,.43,.03,d.helmet,0,.085,-.03),-.1),box(.12,.14,.05,'#ffffff',0,.2,.3))}
  if(d.cap){H.add(cyl(.33,.31,.13,d.cap,0,.21,-.02),rot(mesh(G('visor',()=>new T3.CylinderGeometry(.3,.3,.025,24,1,false,-1.2,2.4)),'#16233f',0,.15,.1),.12))}
  if(d.glasses)for(const s of[-1,1])H.add(mesh(G('gl',()=>new T3.TorusGeometry(.066,.011,8,24)),'#2a2f45',s*.112,.025,.297));
  root.scale.setScalar(d.s);
  return{root,body,tor,head,face,J,h:1.62*d.s,kind:'p',s:d.s}}

/* ---------- חיה ---------- */
function animal(d){
  const root=grp(),body=grp(),J={};root.add(body);
  const tor=grp();tor.position.y=.38;body.add(tor);tor.add(rot(cap(.19,.3,d.fur,0,0,-.05),Math.PI/2),sph(.15,d.fur2,0,-.06,.14));
  [['lf',-1,.17],['rf',1,.17],['lb',-1,-.24],['rb',1,-.24]].forEach(([k,s,z])=>{const l=grp();l.position.set(s*.11,.34,z);l.add(cap(.06,.16,d.fur,0,-.14,0),sph(.075,d.fur2,0,-.27,.03,1,.8,1.25));body.add(l);J[k]=l});
  const tail=grp();tail.position.set(0,.08,-.36);tail.add(rot(cap(.045,.3,d.fur,0,.15,-.08),-.5),sph(.055,d.fur2,0,.32,-.17));tor.add(tail);J.tail=tail;
  const head=grp();head.position.set(0,.2,.26);tor.add(head);const H=grp();H.position.y=.14;head.add(H);H.add(sph(.235,d.fur,0,0,0,1.06,.96,1),sph(.12,d.fur2,0,-.075,.15,1.15,.75,.9));
  const f=makeFace(.255,1,d.ear==='up'?'#a35d15':'#7d4f25');f.scale.set(1.06,.96,1.02);H.add(f);
  for(const s of[-1,1]){if(d.ear==='up'){const e=mesh(G('ear',()=>new T3.ConeGeometry(.095,.19,18)),d.fur,s*.15,.225,0);e.rotation.z=-s*.3;H.add(e)}else if(d.ear==='long'){const e=rot(cap(.055,.26,d.fur,s*.1,.33,-.02),-.12,0,-s*.16);H.add(e,rot(cap(.028,.2,'#f3b9a8',s*.105,.33,.03),-.12,0,-s*.16))}else if(d.ear==='side'){const e=sph(.09,d.wool?d.fur2:d.fur,s*.26,.05,0,1.5,.55,.7);e.rotation.z=s*-.25;H.add(e)}else{const e=sph(.1,'#8a5a2c',s*.235,.02,0,.5,1.35,.9);e.rotation.z=s*.25;H.add(e)}}
  if(d.wool){for(let i=0;i<26;i++){const a=i*2.4,q=(i/25-.5)*.62;tor.add(sph(.105,i%3?'#ffffff':'#f1ede4',Math.cos(a)*.19,.03+Math.sin(a)*.17,q-.05))}for(let i=0;i<7;i++)H.add(sph(.08,'#ffffff',Math.cos(i*.9)*.12,.21,Math.sin(i*.9)*.12-.02))}
  if(d.horn)for(const s of[-1,1])H.add(rot(mesh(G('horn',()=>new T3.ConeGeometry(.035,.17,12)),'#efe3c8',s*.11,.27,0),-.2,0,-s*.35));
  if(d.spot)[[.14,.08,.05,.11],[-.16,.03,-.15,.12],[.13,.05,-.25,.1],[-.12,.12,.08,.08]].forEach(([x,y,z,r])=>tor.add(sph(r,d.spot,x,y,z,.7,.9,1.1)));
  if(d.mane){for(let i=0;i<8;i++)tor.add(sph(.065,d.mane,0,.33-i*.035,.17-i*.035,.6,1.2,1));for(let i=0;i<4;i++)H.add(sph(.06,d.mane,0,.24-i*.05,-.06-i*.055,.7,1,1));H.children[1].scale.set(1.05,1,1.35);H.children[1].position.set(0,-.09,.17)}
  if(!d.wool&&!d.horn&&!d.mane&&d.ear!=='long')tor.add(rot(mesh(G('collar',()=>new T3.TorusGeometry(.15,.025,10,28)),'#d8352c',0,.12,.22),1.1));
  root.scale.setScalar(d.s);
  return{root,body,tor,head,face:f,J,h:.98*d.s,kind:'a',s:d.s}}

/* ---------- רכב: החזית פונה לציר x החיובי ---------- */
function vehicle(id,d){
  const root=grp(),b=grp(),W=[];root.add(b);const gl='#bfe6ff',c=d.col,wheel=(x,r=.24)=>{for(const z of[-.42,.42]){const g=grp(rot(cyl(r,r,.2,'#23262f'),Math.PI/2),rot(cyl(r*.55,r*.55,.22,'#f3f5fa'),Math.PI/2),box(r*.9,.05,.24,'#aab2c6',0,0,0,.02));g.position.set(x,r,z);b.add(g);W.push([g,r])}};
  const lights=x=>{for(const z of[-.3,.3])b.add(sph(.085,'#fff4b8',x,.48,z,.6,1,1))};let h=1.3,len=1;
  const driver=(x,y,sk='#eebb92')=>b.add(sph(.15,sk,x,y,.12),sph(.155,'#23408f',x-.02,y+.035,.12,1,.85,1));
  if(id==='car'){len=1;b.add(box(2,.42,1,c,0,.47,0,.16),box(1.1,.46,.86,gl,-.1,.86,0,.16),box(1.02,.1,.9,c,-.1,1.08,0,.05),box(.08,.4,.9,c,-.05,.86,0,.03),box(2.06,.1,1.04,'#f3f5fa',0,.31,0,.05));lights(1);wheel(-.6);wheel(.62);h=1.25}
  if(id==='bus'){len=1.6;b.add(box(3.2,1.25,1.05,c,0,.98,0,.16),box(3.24,.14,1.09,'#ffffff',0,.62,0,.05));for(let i=0;i<4;i++)b.add(box(.5,.46,1.1,gl,-1.15+i*.62,1.2,0,.07));b.add(box(.06,.6,.86,gl,1.59,1.16,0,.03),box(.44,.82,1.1,gl,1.3,.98,0,.06));lights(1.6);wheel(-1,.27);wheel(1,.27);h=1.75}
  if(id==='fire'){len=1.55;b.add(box(1.95,.8,1,c,-.55,.74,0,.12),box(1,1.05,1,c,.98,.86,0,.16),box(.5,.42,1.04,gl,1.08,1.06,0,.07),box(.06,.42,.8,gl,1.48,1.06,0,.03),box(3.05,.12,1.05,'#ffffff',0,.46,0,.05),box(.24,.14,.5,'#3aa0ff',.95,1.46,0,.06));
    for(const z of[-.16,.16])b.add(box(2.3,.07,.07,'#e9edf5',-.5,1.24,z,.03));for(let i=0;i<8;i++)b.add(box(.06,.06,.36,'#e9edf5',-1.5+i*.28,1.24,0,.02));for(let i=0;i<3;i++)b.add(box(.46,.34,1.03,i%2?'#ffffff':'#ffd23f',-1.2+i*.56,.84,0,.05));lights(1.52);wheel(-.95,.28);wheel(.95,.28);h=1.55}
  if(id==='tractor'){len=1.05;b.add(box(1.2,.42,.6,c,.4,.72,0,.12),box(.62,.3,.8,c,-.42,.62,0,.1),box(.8,.08,.9,c,-.42,1.58,0,.04),cyl(.04,.04,.4,'#3b4058',.6,1.1,.1),box(.3,.1,.42,'#23262f',-.5,.82,0,.04));for(const x of[-.76,-.08])for(const z of[-.36,.36])b.add(cyl(.028,.028,.8,'#3b4058',x,1.18,z));driver(-.45,1.12);b.add(cap(.14,.12,'#2f7fe0',-.47,.9,.12));lights(1);wheel(-.5,.44);wheel(.66,.26);h=1.65}
  if(id==='taxi'||id==='police_car'){len=1;b.add(box(2,.42,1,c,0,.47,0,.16),box(1.1,.46,.86,gl,-.1,.86,0,.16),box(1.02,.1,.9,c,-.1,1.08,0,.05),box(.08,.4,.9,c,-.05,.86,0,.03),box(2.06,.1,1.04,'#2a2f45',0,.31,0,.05));if(id==='taxi')b.add(box(.4,.16,.3,'#ffffff',-.1,1.2,0,.04),box(2.02,.09,1.02,'#1b1e2a',0,.52,0,.02));else b.add(box(2.02,.16,1.02,'#2b57b0',0,.5,0,.03),box(.16,.12,.24,'#3aa0ff',-.1,1.19,.16,.04),box(.16,.12,.24,'#e8453c',-.1,1.19,-.16,.04));lights(1);wheel(-.6);wheel(.62);h=1.35}
  if(id==='ambulance'){len=1.35;b.add(box(1.75,1.15,1.05,c,-.42,.95,0,.12),box(.95,.8,1.02,c,.9,.75,0,.18),box(.5,.36,1.05,gl,.86,.95,0,.08),box(.06,.34,.8,gl,1.32,.93,0,.03),box(2.72,.13,1.09,'#e8453c',0,.62,0,.04),box(.5,.14,1.1,'#e8453c',-.5,1.1,0,.03),box(.14,.5,1.1,'#e8453c',-.5,1.1,0,.03),box(.3,.12,.5,'#3aa0ff',.3,1.58,0,.05));lights(1.34);wheel(-.8,.26);wheel(.85,.26);h=1.7}
  if(id==='truck'){len=1.6;b.add(box(2.1,1.35,1.1,'#f3f5fa',-.5,1.08,0,.08),box(2.14,.2,1.13,c,-.5,.85,0,.04),box(.95,1.1,1.02,c,1.08,.9,0,.16),box(.46,.42,1.06,gl,1.2,1.1,0,.07),box(.06,.42,.82,gl,1.55,1.1,0,.03),box(3.1,.12,.9,'#3b4058',0,.36,0,.04));lights(1.56);wheel(-1.05,.28);wheel(1.02,.28);h=1.8}
  if(id==='train'){len=2.3;b.add(box(1.5,.7,.95,c,1.1,.85,0,.1),rot(cyl(.4,.4,1.3,c,1.35,1.1,0),0,0,Math.PI/2),cyl(.13,.17,.5,'#23262f',1.75,1.62,0),cyl(.2,.14,.14,'#ffd23f',1.75,1.88,0),box(.75,1.25,1,'#2b57b0',.3,1.15,0,.08),box(.4,.4,1.04,gl,.3,1.4,0,.05),box(.95,.1,1.15,c,.3,1.82,0,.05),box(1.9,.75,.95,'#2fa566',-1.35,.85,0,.08),box(2,.09,1.05,'#ffd23f',-1.35,1.26,0,.03),box(.5,.12,.3,'#23262f',-.25,.5,0,.03));for(let i=0;i<3;i++)b.add(box(.38,.3,1,gl,-1.95+i*.6,.98,0,.05));for(const x of[-2,-.8,.35,1.05,1.75])wheel(x,.24);b.add(sph(.1,'#fff4b8',2.02,1.1,0,.6,1,1));h=1.95}
  return{root,body:b,W,h,len,kind:'v',s:1}}

/* ---------- חפצים ---------- */
const ITEM3={
  ball:()=>grp(sph(.15,'#e4572e',0,0,0),rot(cyl(.152,.152,.05,'#ffffff'),.4)),
  book:()=>grp(box(.24,.3,.07,'#7a2f3c',0,.05,0,.02),box(.21,.27,.05,'#fffaf0',.02,.05,0,.01),box(.1,.06,.08,'#e5ae45',0,.1,0,.01)),
  key:()=>grp(mesh(G('kr',()=>new T3.TorusGeometry(.07,.026,10,24)),'#f0b429',0,.12,0),cap(.024,.16,'#f0b429',0,-.03,0),box(.08,.035,.035,'#f0b429',.04,-.08,0,.01),box(.06,.035,.035,'#f0b429',.035,-.02,0,.01)),
  basket:()=>grp(cyl(.19,.14,.17,'#c98a4b',0,-.02,0),rot(mesh(G('bh',()=>new T3.TorusGeometry(.16,.018,8,24,Math.PI)),'#a86c32',0,.06,0)),sph(.07,'#d8352c',.06,.08,.03),sph(.07,'#f2a81d',-.06,.08,-.02),sph(.06,'#2fa566',0,.09,.08)),
  flower:()=>{const g=grp(cap(.014,.26,'#2fa566',0,-.02,0),sph(.05,'#ffd23f',0,.17,.02));for(let i=0;i<6;i++)g.add(sph(.045,'#ef5da8',Math.cos(i*1.047)*.075,.17+Math.sin(i*1.047)*.075,0));return g},
  gift:()=>grp(box(.28,.24,.28,'#7b4fd0',0,0,0,.03),box(.29,.25,.06,'#ffd23f',0,0,0,.01),box(.06,.25,.29,'#ffd23f',0,0,0,.01),sph(.05,'#ffd23f',-.05,.15,0),sph(.05,'#ffd23f',.05,.15,0)),
  pencil:()=>grp(cyl(.03,.03,.28,'#d8352c',0,.05,0),mesh(G('pt',()=>new T3.ConeGeometry(.03,.07,16)),'#f6d9ae',0,.225,0),cyl(.031,.031,.04,'#f3a6b4',0,-.1,0)),
  apple:()=>grp(sph(.11,'#d8352c',0,0,0,1,.92,1),cap(.01,.05,'#6b3f22',0,.12,0),sph(.035,'#2fa566',.04,.13,0,1.4,.4,.8)),
  letter:()=>grp(box(.3,.2,.025,'#ffffff',0,.03,0,.01),box(.05,.06,.03,'#d8352c',.1,.08,0,.005),box(.12,.015,.03,'#8d97b5',-.04,.02,0,.004)),
  cake:()=>grp(cyl(.17,.17,.12,'#b9713c',0,0,0),cyl(.175,.172,.05,'#ffe9f1',0,.08,0),sph(.035,'#d8352c',0,.12,0)),
  umbrella:()=>{const g=grp(cyl(.014,.014,.95,'#3b4058',0,.35,0));const t=dome(.52,0,1.2,'#7b4fd0');t.scale.y=.62;t.position.y=.5;g.add(t);return g},
  bucket:()=>grp(cyl(.15,.11,.2,'#2f7fe0',0,0,0),rot(mesh(G('bh2',()=>new T3.TorusGeometry(.13,.012,8,24,Math.PI)),'#e9edf5',0,.09,0)))
};
/* ---------- תפאורה ---------- */
const LEAF='#4fb04a';
function tree(x,z,s=1){const g=grp(cyl(.16,.24,2.1,'#96602f',0,1.05,0),rot(cap(.09,1,'#96602f',.5,1.83,.12),0,0,-1.45),sph(.8,LEAF,-.2,2.75,-.1),sph(.62,'#5dc057',-.8,2.4,.05),sph(.6,'#45a243',.45,2.75,-.3),sph(.5,'#5dc057',-.15,3.3,-.05),sph(.17,LEAF,1.12,1.95,.05));for(const p of[[-.5,2.6,.68],[-.95,2.25,.6],[.05,2.9,.72]])g.add(sph(.08,'#d8352c',...p));return at(g,x,0,z,0,s)}
const fir=(x,z,s)=>{const g=grp(cyl(.1,.14,.5,'#7d4f25',0,.25,0));[[.75,1,.9],[.6,.9,1.45],[.42,.8,2]].forEach(([r,h,y],i)=>g.add(mesh(G('fir'+r,()=>new T3.ConeGeometry(r,h,24)),['#2f8f55','#35a062','#3fb070'][i],0,y,0)));return at(g,x,0,z,0,s)};
function bench(x,z){const g=grp();for(const y of[0,1])g.add(box(1.7,.07,.17,'#d98f45',0,.43,-.1+y*.2,.03),box(1.7,.15,.06,'#d98f45',0,.68+y*.2,-.25,.03));for(const s of[-.7,.7])g.add(box(.09,.42,.42,'#3b4058',s,.21,0,.03),box(.08,.6,.07,'#3b4058',s,.68,-.29,.03));return at(g,x,0,z)}
function house(x,z,c,rf,s=1){const g=grp(box(2,1.7,1.4,c,0,.85,0,.06),box(.5,.95,.08,'#8a4b2a',-.45,.5,.7,.03),sph(.04,'#ffd23f',-.3,.5,.76));for(const X of[.25,.72])g.add(box(.38,.42,.08,'#fff',X,1.05,.69,.03),box(.3,.34,.1,'#ffe9a8',X,1.05,.69,.02));const r=mesh(G('roof',()=>{const q=new T3.Shape();q.moveTo(-1.2,0);q.lineTo(0,.95);q.lineTo(1.2,0);q.closePath();const e=new T3.ExtrudeGeometry(q,{depth:1.6,bevelEnabled:true,bevelSize:.05,bevelThickness:.05});e.translate(0,0,-.8);return e}),rf,0,1.7,0);g.add(r,box(.24,.5,.24,'#b5523a',.6,2.3,-.2,.03));return at(g,x,0,z,0,s)}
const flower=(x,z,c)=>{const g=ITEM3.flower();g.traverse(o=>{if(o.isMesh&&o.material===M('#ef5da8'))o.material=M(c)});return at(g,x,.16,z,0,1.1)};
const cloud=(x,y,z,s)=>{const c=M('#ffffff',{emissive:'#8fa3c8',emissiveIntensity:.6});return at(grp(sph(.5,c,0,0,0),sph(.38,c,.5,-.08,0),sph(.36,c,-.5,-.1,0)),x,y,z,0,s)};
function shelf(x,z,w,h,seed,cols,back='#a86c32'){const g=grp(box(w,h,.36,back,0,h/2,0,.04)),n=Math.round(h/.55);for(let r=0;r<n;r++){const y=.12+r*(h-.12)/n;g.add(box(w-.14,(h-.12)/n-.07,.1,'#6f431f',0,y+(h-.12)/n/2-.03,.16,.02));let X=-w/2+.14;while(X<w/2-.2){const t=.08+((seed=(seed*9301+49297)%233280)/233280)*.06,H=.28+(seed%97)/97*.1;if(cols==='shop')g.add((seed%3?cyl(.07,.07,.22,['#d8352c','#f2a81d','#2f7fe0','#2fa566'][seed%4],X+.03,y+.14,.24):box(.13,.24,.1,['#7b4fd0','#ef5da8','#ffd23f'][seed%3],X+.03,y+.15,.24,.02))),X+=.21;else g.add(box(t,H,.2,cols[seed%cols.length],X+t/2,y+H/2,.24,.015)),X+=t+.012}}return at(g,x,0,z)}
function win(x,y,z,sky){return at(grp(box(1.5,1.25,.1,'#ffffff',0,0,0,.04),mesh(G('pane',()=>new T3.PlaneGeometry(1.3,1.05)),new T3.MeshBasicMaterial({color:sky}),0,0,.056),box(.06,1.1,.06,'#ffffff',0,0,.06,.02),box(1.35,.06,.06,'#ffffff',0,0,.06,.02),box(1.7,.08,.24,'#ffffff',0,-.66,.08,.03)),x,y,z)}
const tableM=(x,z,w,c)=>{const g=grp(box(w,.09,.9,c,0,.72,0,.04));for(const a of[-1,1])for(const b of[-1,1])g.add(cyl(.05,.04,.7,c,a*(w/2-.14),.35,b*.32));return at(g,x,0,z)};
const rock=(x,z,s)=>{const g=grp(sph(.62,'#9aa3b5',0,.12,0,1.15,.62,.85),sph(.4,'#b0b8c8',.45,.08,.1,1.1,.6,.9));return at(g,x,0,z,0,s)};
const SKY={morning:['#8fd0f7','#fff0d6','#fff3df',2.5],noon:['#5fb9f2','#dff3ff','#ffffff',2.8],evening:['#6f6bc0','#ffb27a','#ffc79a',2],night:['#141d4d','#3a4a94','#a9bcff',.95],cloudy:['#93a9c2','#dbe4ee','#eef2f8',1.7],rain:['#7d93ad','#c3d0dc','#dfe8f3',1.5]};
function makeSet(pid,time){
  const g=grp(),P=PLACES[pid],sk=P.sky?[...P.sky,'#dfe3ff',1.7]:SKY[time],night=time==='night',cv=document.createElement('canvas');cv.width=4;cv.height=128;const c=cv.getContext('2d'),gr=c.createLinearGradient(0,0,0,128);gr.addColorStop(0,sk[0]);gr.addColorStop(1,sk[1]);c.fillStyle=gr;c.fillRect(0,0,4,128);const bg=new T3.CanvasTexture(cv);bg.colorSpace=T3.SRGBColorSpace;
  const plane=(w,d,col,x,y,z)=>{const m=mesh(new T3.PlaneGeometry(w,d),M(col,{roughness:.85}),x,y,z);m.rotation.x=-Math.PI/2;m.castShadow=false;g.add(m);return m};
  if(PLX[pid]&&makeSet.extra)PLX[pid](g);
  if(P.out){
    const roadP=pid==='street'||pid==='schoolst'||P.road,gc={...GCX,garden:'#7ed069',play:'#7ed069',field:'#7ed069',yard:'#7ed069',schoolst:'#bfe0a8',street:'#bfe0a8',sea:'#f7dca2',forest:'#6cbf62'}[pid];plane(60,30,gc,0,0,0);
    if(pid==='sea'){plane(60,14,'#3aa8dd',0,.02,-10.4);plane(60,.5,'#ffffff',0,.025,-3.4)}
    else if(!P.flat)for(const [x,z,s,q] of[[-9,-13,5,'#8fd47c'],[2,-15,7,'#79c56b'],[11,-13,5,'#8fd47c']])g.add(sph(1,q,x,-1.2,z,s*1.3,s*.75,s*.5));
    if(roadP){plane(60,2.1,'#7a8398',0,.012,-1.45);for(let i=-9;i<10;i++)g.add(box(.7,.02,.09,'#ffffff',i*1.5,.02,-1.45,.008));plane(60,3.1,'#dfe4ee',0,.01,1.15);g.add(box(60,.09,.12,'#ffffff',0,.03,-.36,.03),...(pid==='street'?[house(-1.1,-4.1,'#ffd98a','#d8583c'),house(-4,-4.6,'#a9d3ff','#3f6fc4',1.05),house(5.7,-4.8,'#ffc4b0','#7a5ac0',1.05)]:[]));
      g.add(cyl(.04,.05,1.9,'#3b4058',3.6,.95,-.55),box(.62,.44,.07,'#2b6fc9',3.6,1.85,-.55,.05),box(.34,.2,.09,'#ffffff',3.6,1.87,-.55,.04))}
    else if(pid==='garden'||pid==='forest'||pid==='play')plane(60,1.5,'#efd9a8',0,.012,-1.45);
    if(pid==='garden'){for(let i=0;i<17;i++)if(Math.abs(-8+i-(-3.6))>.8)g.add(box(.16,.75,.07,'#ffffff',-8+i,.38,-3.5,.03),box(.16,.75,.07,'#ffffff',-7.5+i,.38,-3.5,.03));g.add(box(17,.08,.06,'#ffffff',0,.5,-3.54,.02),box(1.1,1,.1,'#e4572e',-3.6,.5,-3.45,.04),box(.14,1.3,.14,'#ffffff',-4.25,.65,-3.45,.04),box(.14,1.3,.14,'#ffffff',-2.95,.65,-3.45,.04));['#ef5da8','#ffd23f','#7b4fd0','#e4572e','#ffffff','#ef5da8'].forEach((q,i)=>g.add(flower(-.75+i*.36,-2.85-(i%2)*.25,q)))}
    if(pid==='forest'){[[-5,-4,1.2],[-3.6,-5.2,1.4],[-.8,-4.8,1.25],[.9,-5.4,1.5],[4.9,-4.2,1.3],[6.4,-5,1.5],[-6.8,-5,1.5]].forEach(a=>g.add(fir(...a)));const t=mesh(G('tent',()=>new T3.ConeGeometry(1.1,1.5,4)),'#f2a81d',-2.6,.75,-3.1);t.rotation.y=.78;g.add(t,box(.4,.7,.05,'#7a3d12',-2.6,.35,-2.42,.02))}
    if(P.spots.tree)g.add(tree(2.6-.55,-3.05));
    if(P.spots.bench)g.add(bench(P.spots.bench.x,P.spots.bench.z));if(P.spots.rock)g.add(rock(P.spots.rock.x,P.spots.rock.z,1));
    if(pid==='sea'){const b=grp();b.add(sph(1,'#d8352c',0,.45,0,1.25,.5,.55),sph(1,'#8a5a33',0,.6,0,1.12,.3,.45),box(2.3,.08,.9,'#ffffff',0,.58,0,.03));g.add(at(b,-2.6,0,-2.7));for(const [x,h] of[[-.35,.45],[.35,.45],[0,.7]])g.add(cyl(.17,.2,h,'#eec47c',.3+x,h/2,-1.2),mesh(G('cc',()=>new T3.ConeGeometry(.2,.22,20)),'#e2ae5c',.3+x,h+.11,-1.2));
      const q=grp(rot(cyl(.1,.16,2.4,'#b07a42',.12,1.2,0),0,0,-.08));for(let i=0;i<7;i++){const a=i*.9;q.add(rot(sph(.6,'#3fa45a',.2+Math.cos(a)*.5,2.38,Math.sin(a)*.5,1,.13,.32),0,-a,-.35))}g.add(at(q,3.6,0,-3))}
    if(night){const n=new Float32Array(360);for(let i=0;i<120;i++){n[i*3]=(Math.sin(i*91.7)*.5)*40;n[i*3+1]=3+Math.abs(Math.sin(i*37.1))*11;n[i*3+2]=-18}const b=new T3.BufferGeometry();b.setAttribute('position',new T3.BufferAttribute(n,3));g.add(new T3.Points(b,new T3.PointsMaterial({color:'#fff',size:.13})),mesh(G('moon',()=>new T3.SphereGeometry(.9,24,18)),new T3.MeshBasicMaterial({color:'#fff3c4'}),-4.6,6.4,-16))}
    else if(pid!=='space'&&pid!=='plain')g.add(cloud(-4.5,5,-12,1.5),cloud(3.2,5.8,-13,1.8),cloud(8,4.8,-12,1.2));
    if(false){const n=new Float32Array(900);for(let i=0;i<300;i++){n[i*3]=(Math.random()-.5)*14;n[i*3+1]=Math.random()*7;n[i*3+2]=-5+Math.random()*7}const b=new T3.BufferGeometry();b.setAttribute('position',new T3.BufferAttribute(n,3));const p=new T3.Points(b,new T3.PointsMaterial({color:'#e8f6ff',size:.07,transparent:true,opacity:.85}));g.add(p);g.rain=p}
  }else{
    const [wall,fl,skirt]={home:['#ffe2b8','#d9a066','#ffffff'],school:['#d3ecff','#e3c08c','#ffffff'],shop:['#fff0c9','#e6ebf4','#2fa566'],...INX,beit:['#f3e3cb','#b9834a','#8a5a33'],shul:['#eef2fb','#c79a63','#8a5a33']}[pid];
    plane(30,14,fl,0,0,2);const w=mesh(new T3.PlaneGeometry(30,9),M(wall,{roughness:.9}),0,4.5,-3.5);g.add(w,box(30,.2,.08,skirt,0,.1,-3.44,.02));for(let i=-9;i<10;i++)plane(.02,14,'#8a5a33',i*1.2,.004,2).material=M('#8a5a33',{transparent:true,opacity:.16});
    const lit=night?'#ffe9b0':sk[0],panel=night||time==='evening'?sk[0]:sk[1];
    if(pid==='home'){const s=grp(box(2.1,.4,.85,'#e4572e',0,.3,0,.12),box(2.1,.7,.26,'#e4572e',0,.72,-.34,.12),box(.26,.6,.88,'#cf4722',-1.05,.42,0,.1),box(.26,.6,.88,'#cf4722',1.05,.42,0,.1),rot(box(.42,.42,.14,'#ffd23f',-.65,.75,-.12,.06),-.25));g.add(at(s,-2.3,0,-1.8),tableM(1.2,-1.7,1.6,'#c98a4b'),at(ITEM3.cake(),1.2,.86,-1.7,0,1.2),win(-.2,2,-3.42,panel),shelf(3.1,-3.2,1.7,2.3,7,['#7a2f3c','#23408f','#2f6b4f','#5b3620','#e5ae45']));const r=mesh(new T3.CircleGeometry(1.7,40),M('#8fb8ff',{roughness:.95}),0,.012,.7);r.rotation.x=-Math.PI/2;r.castShadow=false;g.add(r,cyl(.03,.03,1.5,'#3b4058',-3.95,.75,-2.4),cyl(.18,.34,.36,'#ffe9a8',-3.95,1.6,-2.4))}
    if(pid==='school'){g.add(box(3.4,1.5,.1,'#ffffff',.4,1.85,-3.44,.05),box(3.2,1.3,.12,'#2f7d5d',.4,1.85,-3.43,.03),tableM(-2.1,-1.6,1.4,'#e0a458'),at(ITEM3.book(),-2.3,.86,-1.5),box(1.05,2.1,.1,'#c9763a',3.7,1.05,-3.43,.05),sph(.06,'#ffd23f',3.35,1.05,-3.34),win(-3.4,2.1,-3.42,panel));const q=document.createElement('canvas');q.width=512;q.height=208;const a=q.getContext('2d');a.fillStyle='#fff';a.font='700 92px Fredoka,Assistant,Arial';a.textAlign='center';a.direction='rtl';a.fillText('א ב ג ד ה',256,132);const t=new T3.CanvasTexture(q);t.colorSpace=T3.SRGBColorSpace;const b=new T3.Mesh(new T3.PlaneGeometry(3,1.22),new T3.MeshBasicMaterial({map:t,transparent:true}));b.position.set(.4,1.85,-3.36);g.add(b);g.add(at(grp(box(.56,.08,.52,'#2f7fe0',0,.42,0,.03),box(.56,.5,.07,'#2f7fe0',0,.8,-.24,.03),...[-1,1].flatMap(x=>[-1,1].map(z=>cyl(.03,.03,.4,'#3b4058',x*.22,.2,z*.2)))),1.5,0,-1))}
    if(pid==='shop'){g.add(box(2.3,.95,.75,'#2fa566',-2.2,.48,-1.8,.07),box(2.4,.08,.85,'#fff',-2.2,.98,-1.8,.03),box(.46,.32,.4,'#3b4058',-2.7,1.17,-1.8,.05),box(.36,.12,.05,'#bfe6ff',-2.7,1.2,-1.58,.02),shelf(.6,-3.2,3,2.4,11,'shop','#ffffff'));[['#d8352c',2.45],['#f2a81d',3.35]].forEach(([q,x])=>{g.add(rot(box(.82,.4,.7,'#c98a4b',x,.5,-1.9,.04),.18));for(let i=0;i<9;i++)g.add(sph(.12,q,x-.24+(i%3)*.24,.74-Math.floor(i/3)*.035,-2.1+Math.floor(i/3)*.2))});for(const x of[2.45,3.35])g.add(box(.8,.32,.6,'#a86c32',x,.16,-1.9,.03));for(let i=0;i<14;i++)g.add(box(.62,.3,.5,i%2?'#ffffff':'#2fa566',-4.1+i*.62,3.1,-3.2,.08))}
    if(pid==='beit'){const cs=['#7a2f3c','#4a2d1c','#23305e','#2f4f3f','#8a5a33'];g.add(shelf(-2.35,-3.2,2.05,2.7,3,cs),shelf(-.25,-3.2,2.05,2.7,23,cs),tableM(1.6,-1.75,2,'#96602f'),bench(1.6,-1),win(2.6,2,-3.42,panel),at(ITEM3.book(),1.4,.88,-1.7,.3),at(ITEM3.book(),2,.88,-1.8,-.3));g.add(at(grp(box(.5,1.05,.1,'#96602f',0,.52,0,.03),box(.6,.08,.5,'#7d4f25',0,.04,0,.03),rot(box(.66,.06,.52,'#96602f',0,1.1,.06,.02),.45),rot(box(.4,.05,.3,'#fffaf0',0,1.17,.06,.02),.45)),-3,0,-1.5));g.add(cyl(.02,.02,1,'#e5ae45',.7,3.9,-1.6),sph(.2,'#ffe9a8',.7,3.3,-1.6))}
  }
  return{g,bg,sk,P}}

/* חלקים של חדר הבריחה: כיתובים, חפצים שנפתחים, מנעולים, מפתחות, ידיות ופסל. כל חלק נבנה כשהוא פונה לציר z החיובי */
const FNT='"Fredoka","Rubik","Assistant",Arial,sans-serif',COL5=['#e0453a','#2f6fd1','#22a05a','#f2c230','#8a4fd0'],KEYC={r:'#e0453a',b:'#2f6fd1'},LEVC=['#e0453a','#2f6fd1','#22a05a','#f2c230'];
const GLD='#f0b429',DRK='#2a2f45',PAP='#fff6d8',txs=[];
/* כיתוב על לוח. o: רקע, צבע, גודל, רוחב הקנבס */
function label(t,w,h,o={}){
  const cv=document.createElement('canvas'),px=o.px||256,k=px/w;cv.width=px;cv.height=Math.max(16,Math.round(h*k));const c=cv.getContext('2d'),tx=new T3.CanvasTexture(cv);tx.colorSpace=T3.SRGBColorSpace;tx.anisotropy=8;txs.push(tx);
  const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:tx,transparent:!o.bg,toneMapped:false}));
  m.set=s=>{c.clearRect(0,0,cv.width,cv.height);if(o.bg){c.fillStyle=o.bg;c.fillRect(0,0,cv.width,cv.height)}c.fillStyle=o.c||'#1b2a63';c.textAlign='center';c.textBaseline='middle';c.direction=o.ltr?'ltr':'rtl';
    let f=Math.round(cv.height*(o.f||.72)),L=[s];const mw=cv.width*.92,fit=()=>{c.font=(o.wt||700)+' '+f+'px '+FNT};fit();
    if(o.wrap){for(;f>10;f-=2){fit();L=[];let q='';for(const w of String(s).split(' ')){const n=q?q+' '+w:w;if(c.measureText(n).width>mw&&q){L.push(q);q=w}else q=n}L.push(q);if(L.length*f*1.18<cv.height*.94&&L.every(x=>c.measureText(x).width<=mw))break}}
    else while(f>8&&c.measureText(s).width>mw){f-=2;fit()}
    L.forEach((x,i)=>c.fillText(x,cv.width/2,cv.height/2+(i-(L.length-1)/2)*f*1.18+f*.05));tx.needsUpdate=true;m.txt=s};
  m.set(t);return m}
const lay=(o,x,y,z)=>{o.position.set(x,y,z);return o};
const ownM=(c,o)=>new T3.MeshStandardMaterial({color:c,roughness:.34,metalness:0,...o});
const tor=(r,t,c,arc=Math.PI*2)=>mesh(G('tor'+[r,t,arc],()=>new T3.TorusGeometry(r,t,12,32,arc)),c);

/* תגית עם מספר המנעול */
const badge=n=>{const g=grp(rot(cyl(.13,.13,.035,GLD),Math.PI/2),rot(cyl(.105,.105,.04,'#fffaf0'),Math.PI/2));g.add(lay(label(String(n),.17,.17,{px:96}),0,0,.024));return g};
/* לוחית הספרה: הספרה גדולה, ומספר המנעול בפינה */
const tileM=(d,no)=>{const g=grp(box(.27,.33,.05,GLD,0,0,0,.03),box(.22,.28,.03,'#fffaf0',0,0,.018,.02));g.add(lay(label(String(d),.2,.2,{px:128,f:.95}),0,.035,.037),lay(label('מנעול '+no,.2,.06,{px:128,f:.8,c:'#7a4b00'}),0,-.1,.037));return g};
const keyM=k=>{const c=KEYC[k],g=grp(tor(.085,.03,c),cyl(.024,.024,.3,c,0,-.22,0),box(.09,.045,.04,c,.05,-.34,0,.012),box(.07,.045,.04,c,.04,-.26,0,.012));g.children[0].rotation.set(0,0,0);return g};
const padlock=c=>{const s=grp(rot(tor(.085,.022,'#cfd4da',Math.PI),0,0,0),cyl(.022,.022,.09,'#cfd4da',-.085,-.04,0),cyl(.022,.022,.09,'#cfd4da',.085,-.04,0)),g=grp(box(.3,.26,.13,c,0,-.17,0,.05),lay(rot(cyl(.03,.03,.02,DRK),Math.PI/2),0,-.15,.066),box(.022,.07,.02,DRK,0,-.19,.066,.004));g.add(s);g.sh=s;return g};
/* שרשרת בין שתי נקודות */
function chainM(x1,y1,x2,y2){const g=grp(),n=Math.max(4,Math.round(Math.hypot(x2-x1,y2-y1)/.105)),a=Math.atan2(y2-y1,x2-x1);for(let i=0;i<=n;i++){const t=i/n,l=tor(.062,.02,'#c3cad6');l.position.set(x1+(x2-x1)*t,y1+(y2-y1)*t-Math.sin(t*Math.PI)*.06,(i%2)*.012);l.rotation.set(i%2?1.25:0,0,a);l.scale.set(1.15,.8,1);g.add(l)}return g}
const paperM=(w=.34,h=.42)=>{const g=grp(box(w,h,.014,PAP,0,0,0,.006));for(let i=0;i<4;i++)g.add(box(w*.7,.016,.004,'#c9a96a',i===3?w*.1:0,h*.25-i*h*.16,.009,.001));return g};

/* החפצים שעל המדפים. open(k) פותח מ-0 עד 1 */
function shelfObj(t,ci){
  const c=COL5[ci],g=grp();let open=()=>{};
  if(t===0){const cv=grp(box(.34,.46,.03,c,-.17,0,0,.012),box(.22,.07,.012,'#fffaf0',-.17,.1,.017,.004),box(.16,.025,.012,GLD,-.17,-.12,.017,.004));cv.position.set(.17,.24,.075);g.add(box(.34,.46,.03,c,0,.24,-.075,.012),box(.31,.42,.12,'#fffaf0',-.005,.24,0,.01),box(.03,.46,.17,c,.17,.24,0,.012),cv);open=k=>{cv.rotation.y=k*2}}
  if(t===1){const f=grp(rot(cyl(.185,.185,.03,'#fffaf0'),Math.PI/2),box(.018,.12,.012,DRK,0,.05,.022,.004),rot(box(.018,.09,.012,DRK,.035,0,.022,.004),0,0,-1.3),rot(cyl(.02,.02,.02,GLD,0,0,.024),Math.PI/2));for(let i=0;i<12;i++)f.add(sph(.012,DRK,Math.sin(i*.5236)*.15,Math.cos(i*.5236)*.15,.016,1,1,.5));f.children.forEach(o=>o.position.x-=.185);const h=grp(f);h.position.set(.185,.27,.085);
    g.add(lay(rot(cyl(.22,.22,.15,c),Math.PI/2),0,.27,0),h,sph(.075,c,-.14,.48,0,1,.8,1),sph(.075,c,.14,.48,0,1,.8,1),cyl(.012,.012,.07,GLD,0,.5,0),sph(.03,GLD,0,.55,0),rot(cap(.022,.09,GLD,-.12,.05,0),0,0,-.35),rot(cap(.022,.09,GLD,.12,.05,0),0,0,.35));open=k=>{h.rotation.y=k*1.9}}
  if(t===2){const l=grp(box(.42,.09,.36,c,0,.045,.18,.03),box(.08,.095,.37,'#fffaf0',0,.046,.18,.01));l.position.set(0,.27,-.18);g.add(box(.4,.27,.34,c,0,.135,0,.03),box(.08,.272,.35,'#fffaf0',0,.137,0,.01),box(.08,.09,.03,GLD,0,.25,.18,.012),l);open=k=>{l.rotation.x=-k*1.75}}
  if(t===3){const gm=ownM(c,{transparent:true,opacity:.82,roughness:.12}),b=mesh(G('jar',()=>new T3.LatheGeometry([[0,0],[.15,0],[.185,.04],[.19,.22],[.17,.3],[.125,.34],[.125,.38]].map(p=>new T3.Vector2(...p)),30)),gm);const l=grp(cyl(.145,.145,.06,GLD,0,.03,0),sph(.035,GLD,0,.08,0));l.position.y=.38;g.add(b,box(.2,.11,.01,'#fffaf0',0,.18,.185,.004),l);open=k=>{l.position.y=.38+k*.28;l.position.x=k*.16;l.rotation.z=-k*.9}}
  g.open=open;return g}

/* קוביית אות: ארבע אותיות על ארבע פאות, מתגלגלת כלפי מעלה */
function dieM(L){const g=grp(box(.2,.2,.2,'#fffaf0',0,0,0,.028));L.forEach((c,i)=>{const p=label(c,.16,.16,{px:112,f:.86});const a=i*Math.PI/2;p.position.set(0,Math.sin(a)*-.1015,Math.cos(a)*.1015);p.rotation.x=a;g.add(p)});return g}

function leverM(c,n){const g=grp(box(.3,.16,.34,'#5b6480',0,.08,0,.05),box(.06,.03,.24,DRK,0,.165,0,.01)),a=grp(cap(.026,.4,'#cfd4da',0,.25,0),sph(.095,c,0,.52,0));a.position.y=.12;a.rotation.x=-.45;g.add(a);g.arm=a;g.no=n;return g}

/* הפסל שמקשיב */
function statue(kind){
  const g=grp(),pd=grp(box(.95,.12,.75,'#e9e2d2',0,.06,0,.04),box(.8,.62,.6,'#f6f0e2',0,.42,0,.05),box(.95,.1,.75,'#e9e2d2',0,.77,0,.04),box(.5,.44,.03,'#3a2f28',0,.42,.295,.01));g.add(pd);
  const dr=grp(box(.5,.44,.04,GLD,.25,0,0,.02),sph(.028,'#fffaf0',.42,0,.03),box(.34,.05,.015,'#fffaf0',.25,.1,.024,.004),box(.34,.05,.015,'#fffaf0',.25,-.1,.024,.004));dr.position.set(-.25,.42,.32);g.add(dr);g.hatch=k=>{dr.rotation.y=-k*2};
  const b=grp(),eye=ownM('#fffdf4',{emissive:'#ffd23f',emissiveIntensity:0});b.position.y=.82;g.add(b);
  if(kind==='robot'){b.add(box(.62,.5,.42,'#6fb7c4',0,.32,0,.09),box(.34,.22,.03,'#fffaf0',0,.34,.21,.03),box(.52,.4,.4,'#8fd0d8',0,.8,0,.1),cyl(.02,.02,.16,DRK,0,1.07,0),sph(.05,'#e0453a',0,1.17,0),box(.24,.05,.03,DRK,0,.7,.2,.01));for(const s of[-1,1])b.add(lay(rot(cyl(.075,.075,.04,eye),Math.PI/2),s*.12,.84,.2),sph(.03,DRK,s*.12,.84,.225),rot(cap(.055,.3,'#6fb7c4',s*.38,.32,0),0,0,s*.25),sph(.075,DRK,s*.43,.12,.02),lay(rot(cyl(.05,.05,.06,GLD),0,0,Math.PI/2),s*.28,.8,0));for(let i=0;i<3;i++)b.add(sph(.03,LEVC[i],-.09+i*.09,.34,.235))}
  else if(kind==='lion'){const c='#e8a94a',m='#a9602a';b.add(sph(.32,c,0,.32,0,1,1.05,.9),sph(.2,'#ffe3ae',0,.3,.16,1,1.1,.7));for(let i=0;i<14;i++){const a=i*Math.PI/7;b.add(sph(.13,m,Math.cos(a)*.27,.82+Math.sin(a)*.27,-.03))}b.add(sph(.28,c,0,.82,.05),sph(.12,'#ffe3ae',0,.73,.27,1.2,.8,.8),sph(.045,DRK,0,.79,.35,1.3,.8,.8));for(const s of[-1,1])b.add(sph(.055,eye,s*.11,.88,.27),sph(.028,DRK,s*.11,.88,.315),sph(.08,c,s*.21,1.05,.02),cap(.075,.2,c,s*.17,.14,.22),sph(.09,'#ffe3ae',s*.17,.04,.29,1,.7,1.2));b.add(rot(cap(.03,.4,c,.36,.25,-.12),0,0,-.6),sph(.08,m,.52,.45,-.12))}
  else{const P=kind==='parrot',c=P?'#e0453a':'#b07a42',c2=P?'#ffd23f':'#f3dfb8',w=P?'#2f6fd1':'#8a5a33';b.add(sph(.34,c,0,.42,0,1,1.25,.9),sph(.25,c2,0,.36,.14,1,1.2,.75),sph(.28,c,0,.88,.02,1.1,.95,1));for(const s of[-1,1])b.add(sph(.125,P?'#fffaf0':c2,s*.13,.92,.2,1,1,.5),sph(.085,eye,s*.13,.92,.245,1,1,.5),sph(.045,DRK,s*.13,.92,.285,1,1,.6),rot(sph(.2,w,s*.33,.42,-.02,.4,1.35,.9),0,0,s*.14),...[-.05,.05].map(q=>sph(.05,GLD,s*.13+q,.03,.2,1,.7,1.3)));
    const bk=mesh(G('owb',()=>new T3.ConeGeometry(P?.085:.06,P?.2:.13,16)),GLD,0,.82,.31);bk.rotation.x=P?2.6:2.2;b.add(bk);if(P)for(let i=0;i<3;i++)b.add(rot(cap(.035,.14,['#ffd23f','#22a05a','#2f6fd1'][i],(i-1)*.08,1.2,-.05),-.35,0,-(i-1)*.4));else for(const s of[-1,1]){const e=mesh(G('owe',()=>new T3.ConeGeometry(.08,.2,12)),c,s*.19,1.13,.02);e.rotation.z=-s*.4;b.add(e)}}
  g.body=b;g.eyes=k=>{eye.emissiveIntensity=k};return g}

/* חמשת החדרים: צבעים, חלון ואביזרים */
const TH={
  lib:{w:'#b5714a',w2:'#a5633f',f:'#c98a55',t:'#6e4024',c:'#8a5334',rug:'#a8323a',rug2:'#f0c45c',st:'owl',lamp:'#f2c230',ground:'#7ed069',sky:'#8fd0f7'},
  lab:{w:'#8ccfd6',w2:'#7dc2ca',f:'#c4d2d8',t:'#4d7f8c',c:'#dff2f4',rug:'#2f6fd1',rug2:'#bfe6ff',st:'robot',lamp:'#3fc7b0',ground:'#7ed069',sky:'#8fd0f7'},
  ship:{w:'#83b5e8',w2:'#74a8de',f:'#d9a566',t:'#8a5a33',c:'#c98a4b',rug:'#23408f',rug2:'#ffffff',st:'parrot',lamp:'#f0b429',ground:'#3aa8dd',sky:'#9fdcff'},
  obs:{w:'#6f62b5',w2:'#6256a8',f:'#8d86c9',t:'#3f3680',c:'#2c2560',rug:'#ffd86b',rug2:'#5a4fa8',st:'owl',lamp:'#ffd86b',ground:'#7ed069',sky:'#8fd0f7'},
  cave:{w:'#a39a8c',w2:'#958c7e',f:'#c4ae8c',t:'#6f6658',c:'#7d7567',rug:'#c98a4b',rug2:'#6b3f22',st:'lion',lamp:'#ff9a2a',ground:'#f0d79a',sky:'#8fd0f7'}
};
const shelfBooks=(w,n,seed=1)=>{const g=grp();let x=-w/2,i=0;while(x<w/2-.08&&i<n){const a=.07+((i*7+seed)%4)*.018,h=.28+((i*5+seed)%4)*.03;g.add(box(a,h,.2,COL5[(i*3+seed)%5],x+a/2,h/2,0,.012));x+=a+.006;i++}return g};
const crystal=(c,x,z,s)=>{const m=ownM(c,{emissive:c,emissiveIntensity:.35,roughness:.12}),g=grp();for(const[a,b,h,r]of[[0,0,.6,0],[.17,.05,.4,-.35],[-.17,.03,.46,.35],[.05,.16,.3,.2]]){const q=mesh(G('cry'+h,()=>new T3.CylinderGeometry(.02,.1,h,6)),m,a,h/2,b);q.rotation.z=r;g.add(q)}return at(g,x,0,z,0,s)};
const plant=(x,z,s=1)=>{const g=grp(cyl(.2,.15,.3,'#e4572e',0,.15,0),cyl(.21,.21,.05,'#cf4722',0,.3,0));for(let i=0;i<7;i++){const a=i*.9;g.add(rot(sph(.2,i%2?'#4fb04a':'#5dc057',Math.cos(a)*.16,.58+(i%3)*.13,Math.sin(a)*.16,.45,1.3,.45),Math.sin(a)*.5,0,-Math.cos(a)*.5))}return at(g,x,0,z,0,s)};
const flask=(c,x,y,z,s=1)=>{const g=grp(sph(.13,ownM(c,{transparent:true,opacity:.85,roughness:.1}),0,.12,0),cyl(.04,.04,.17,ownM('#e8fbff',{transparent:true,opacity:.6}),0,.29,0),cyl(.055,.055,.03,'#c98a4b',0,.38,0));return at(g,x,y,z,0,s)};
/* האביזר הגדול של החדר, במקום התחנה שאינה במשחק הזה. an = דברים שזזים */
function bigProp(id,an){
  const g=grp();
  if(id==='lib'){const t=tableM(0,0,1.5,'#d98f45');t.position.z=.55;g.add(t,winP('#1d2a6b',an,1),at(shelfBooks(.5,5,2),.35,.77,.55));const c=candle();g.add(at(c,-.45,.77,.55));an.push(c.fl)}
  if(id==='lab'){const t=tableM(0,0,1.6,'#e9f1f4');t.position.z=.55;g.add(t,flask('#3fe0c0',-.5,.77,.5,1.2),flask('#ff8ac8',-.05,.77,.62,1),flask('#ffd23f',.36,.77,.5,1.3));const w=grp(rot(tor(.34,.06,GLD),0),cyl(.001,.001,.001,GLD));g.add(lay(rot(cyl(.34,.34,.06,'#fffaf0'),Math.PI/2),0,1.95,.06),lay(tor(.34,.05,'#4d7f8c'),0,1.95,.08));const h=grp(box(.03,.26,.02,'#e0453a',0,.11,0,.008));h.position.set(0,1.95,.11);g.add(h);an.push(t=>{h.rotation.z=Math.sin(t*.9)*.9});for(let i=0;i<9;i++)g.add(sph(.02,DRK,Math.cos(i*.4)*.27,1.95+Math.sin(i*.4)*.27,.1))}
  if(id==='ship'){g.add(lay(rot(cyl(.62,.62,.06,ownM('#9fe3ff',{emissive:'#7fc8ee',emissiveIntensity:.35})),Math.PI/2),0,1.95,.03),lay(tor(.62,.1,GLD),0,1.95,.07));for(let i=0;i<8;i++)g.add(sph(.035,'#b9781a',Math.cos(i*.785)*.62,1.95+Math.sin(i*.785)*.62,.17));const s=sph(.4,'#2f86d1',0,1.62,.02,1.25,.4,.15);g.add(s);an.push(t=>{s.position.y=1.62+Math.sin(t)*.03;s.rotation.z=Math.sin(t*.8)*.06});
    const w=grp(tor(.36,.05,'#c98a4b'),sph(.09,GLD,0,0,.02));for(let i=0;i<4;i++)w.add(rot(cap(.028,.94,'#8a5a33',0,0,0),0,0,i*Math.PI/4));w.position.set(0,.72,.75);g.add(w,cyl(.07,.12,.72,'#8a5a33',0,.36,.6));an.push(t=>{w.rotation.z=Math.sin(t*.5)*.5})}
  if(id==='obs'){g.add(winP('#141d4d',an,2));const tl=grp(rot(cyl(.15,.12,.8,'#b5a5e8'),Math.PI/2),lay(rot(cyl(.17,.17,.08,GLD),Math.PI/2),0,0,-.4),lay(rot(cyl(.07,.09,.28,'#5a4fa8'),Math.PI/2),0,0,.5));tl.rotation.x=.5;tl.position.set(0,1.05,.7);g.add(tl);for(const[a,b]of[[-.3,.3],[.3,.3],[0,-.35]])g.add(rot(cap(.03,.95,'#e9edf5',a*.55,.48,.7+b*.55),-b*.55,0,a*.55));an.push(t=>{tl.rotation.y=Math.sin(t*.35)*.35})}
  if(id==='cave'){g.add(crystal('#3fd0ff',-.5,.35,1.5),crystal('#ff5ab0',.55,.3,1.25),crystal('#ffcf3a',.05,.7,.8));const r=grp(rock(-.1,0,1),rock(.7,.1,.7));g.add(r);const f=torch();g.add(at(f,0,1.75,.12));an.push(f.fl)}
  return g}
const flameM=()=>{const m=new T3.MeshBasicMaterial({color:'#ffb32e'}),g=grp(new T3.Mesh(G('flm',()=>new T3.SphereGeometry(.055,16,12)),m),new T3.Mesh(G('flm2',()=>new T3.SphereGeometry(.03,12,10)),new T3.MeshBasicMaterial({color:'#fff3b8'})));g.children[0].scale.set(1,1.8,1);g.children[1].position.set(0,-.02,.035);return g};
const candle=()=>{const f=flameM(),g=grp(cyl(.15,.12,.03,GLD,0,.015,0),cyl(.05,.05,.28,'#fffaf0',0,.16,0),lay(f,0,.4,0));g.fl=t=>{f.scale.set(1+Math.sin(t*9)*.06,1+Math.sin(t*11)*.12,1)};return g};
const torch=()=>{const f=flameM(),g=grp(rot(cap(.045,.4,'#8a5a33',0,0,0),.35),cyl(.1,.06,.12,DRK,0,.27,.1),lay(f,0,.42,.1));f.scale.setScalar(2);g.fl=t=>{f.scale.set(2+Math.sin(t*9)*.14,2+Math.sin(t*11)*.3,2)};return g};
function winP(sky,an,k){const g=grp(box(1.35,1.2,.1,'#d98f45',0,0,0,.05),box(1.15,1,.11,ownM(sky,{roughness:.8}),0,0,.004,.02),sph(.16,'#fff6c8',.28,.2,.06,1,1,.2));for(const[x,y]of[[-.35,.3],[-.2,-.1],[.1,-.3],[-.42,-.32],[.4,-.2]].slice(0,k*2+1))g.add(sph(.028,GLD,x,y,.06,1,1,.4));g.add(box(.05,1.02,.05,'#d98f45',0,0,.07,.02),box(1.17,.05,.05,'#d98f45',0,0,.07,.02));return lay(g,0,1.95,.05)}
/* פינות החדר */
function corner(id,i,an){
  if(id==='lib'){if(i%2){const g=grp(box(.95,2.5,.4,'#8a5334',0,1.25,0,.04));for(let r=0;r<4;r++)g.add(box(.82,.5,.1,'#5a3018',0,.38+r*.58,.17,.02),at(shelfBooks(.74,8,r+i),0,.15+r*.58,.2));return g}const g=plant(0,0,1.25);return g}
  if(id==='lab'){if(i%2){const g=grp(cyl(.34,.38,.2,'#4d7f8c',0,.1,0),cyl(.3,.3,1.6,ownM('#bff3ff',{transparent:true,opacity:.45,roughness:.08}),0,1,0),cyl(.34,.34,.16,'#4d7f8c',0,1.85,0));for(let k=0;k<5;k++){const b=sph(.05+.012*(k%3),LEVC[k%4],Math.sin(k*2)*.13,.4,Math.cos(k*2)*.13);g.add(b);an.push(t=>{b.position.y=.3+((t*.22+k*.29)%1.35)})}return g}return plant(0,0,1.2)}
  if(id==='ship'){const g=grp();if(i%2){for(const[x,z]of[[0,0],[.5,.12]]){g.add(cyl(.24,.24,.62,'#c98a4b',x,.33,z),cyl(.275,.275,.3,'#b9773a',x,.33,z),cyl(.262,.262,.05,DRK,x,.13,z),cyl(.262,.262,.05,DRK,x,.53,z))}}else g.add(box(.6,.6,.6,'#c98a4b',0,.3,0,.03),box(.62,.09,.62,'#8a5a33',0,.3,0,.02),rot(tor(.2,.05,'#e9d3a0'),Math.PI/2),rot(tor(.2,.05,'#e9d3a0'),Math.PI/2)),g.children[2].position.y=.65,g.children[3].position.y=.73;return g}
  if(id==='obs'){if(i%2){const p=grp(sph(.3,'#e4a04a',0,0,0),rot(tor(.44,.035,'#ffe9b0'),1.2,.2,0));p.position.y=1.7;an.push(t=>{p.rotation.y=t*.3;p.position.y=1.7+Math.sin(t*.8)*.05});return grp(p,cyl(.02,.02,1.4,GLD,0,.7,0),cyl(.22,.26,.08,GLD,0,.04,0))}return plant(0,0,1.2)}
  return i%2?grp(rock(0,0,1.1),crystal('#3fd0ff',.1,.35,1.1)):grp(rock(0,0,.9),crystal('#8a4fd0',-.1,.4,1.3))}

/* החדר: ארבעה קירות סביב השחקן. החדר יודע לבנות את עצמו מן המצב S שבתוכנה, ומחזיר לתוכנה רק על מה לחצו.
   קיר 0 = הדלת, 1 = המדפים (מימין), 2 = התיבה והכספת (מאחור), 3 = הפסל והידיות (משמאל) */
const Room3D=(()=>{
const HF=3,HT=3.2,FOV=50,V3=(x,y,z)=>new T3.Vector3(x,y,z);
const WALL={door:0,note:1,word:2,num:2,voice:3,quest:3},HP=Math.PI/2;
let R,cam,scene,env,hemi,sun,pt,el=null,ready=false,raf=0,last=0,W=0,H=0,key=null,o=null,S=null,root=null,wallG=[],ST={},an=[],T=0,lit=1,rack=null,lamp=null,slots=[],doorG=null,ring=null,box0=null,hsBox=null;
let tws=[],view='room',yaw=0,pit=0,pad=0,drag=null,hov=null,idle=0,pulseId=null,cg={p:V3(0,1.6,2),t:V3(0,1.3,-3)},extra=null;
const ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,out=k=>1-Math.pow(1-k,3),bnc=k=>{const c=1.70158*1.4;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const api={fast:false,speed:1};
const tw=(d,f,e=ez)=>new Promise(r=>{if(api.fast||!d){f(1);r();return}tws.push({t:0,d:d/api.speed,f,r,e})});
const wait=s=>tw(s,()=>{});
const wp=(q,x=0,y=0,z=0)=>{q.updateWorldMatrix(true,false);return V3(x,y,z).applyMatrix4(q.matrixWorld)};
const lerp=(a,b,k)=>a+(b-a)*k;

function init(){el=document.createElement('canvas');el.setAttribute('aria-hidden','true');R=new T3.WebGLRenderer({canvas:el,antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.toneMapping=T3.NoToneMapping;
  scene=new T3.Scene();cam=new T3.PerspectiveCamera(FOV,1.6,.05,60);hemi=new T3.HemisphereLight('#fff','#d9bf9d',1.35);sun=new T3.DirectionalLight('#fff4e0',1.75);sun.position.set(1.4,8,2);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:12});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;
  pt=new T3.PointLight('#ffd9a0',6,9,1.6);scene.add(hemi,sun,sun.target,pt,cam);
  const e=new T3.Scene();e.background=new T3.Color('#8b95ab');for(const[x,y,z,w,h]of[[0,6,3,7,3],[-6,3,3,2,5],[6,2,4,2,4]]){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:'#fff',side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
  env=new T3.PMREMGenerator(R).fromScene(e,.03).texture;scene.environment=env;
  el.addEventListener('webglcontextlost',e=>{e.preventDefault();const f=o&&o.lost;ready=false;stop();el=null;key=null;f&&f()});
  el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{drag=null});el.addEventListener('pointerleave',()=>{hov=null});ready=true}

/* ---------- בנייה ---------- */
function clear(){tws=[];an=[];ST={};slots=[];wallG=[];lamp=rack=doorG=extra=null;if(root){scene.remove(root);const keep=new Set(geos.values()),km=new Set(mats.values());root.traverse(q=>{if(q.geometry&&!keep.has(q.geometry))q.geometry.dispose();if(q.material&&!km.has(q.material))q.material.dispose()});txs.splice(0).forEach(t=>t.dispose())}root=null}
const hs=(q,id)=>{q.userData.hs=id;return q};
function build(){clear();const t=TH[o.room]||TH.lib;root=grp();scene.add(root);T=0;
  const pl=(w,h,c,x,y,z,rx=0)=>{const m=mesh(new T3.PlaneGeometry(w,h),M(c,{roughness:.85}),x,y,z);m.rotation.x=rx;m.castShadow=false;return m};
  root.add(pl(6,6,t.f,0,0,0,-HP),pl(6,6,t.c,0,HT,0,HP));for(let i=-4;i<5;i++)root.add(box(.014,.004,6,t.t,i*.6,.002,0,.001));for(const z of[-1.5,0,1.5])root.add(box(6,.16,.22,t.t,0,HT-.08,z,.04));
  for(let i=0;i<4;i++){const g=grp();g.rotation.y=-i*HP;root.add(g);wallG[i]=g;
    if(i)g.add(pl(6,HT,t.w,0,HT/2,-HF));else g.add(pl(2.15,HT,t.w,-1.925,HT/2,-HF),pl(2.15,HT,t.w,1.925,HT/2,-HF),pl(1.7,HT-2.45,t.w,0,(HT+2.45)/2,-HF));
    for(let k=-4;k<5;k++)if(i||Math.abs(k*.66)>.9)g.add(box(.03,HT,.02,t.w2,k*.66,HT/2,-HF+.005,.008));
    if(i)g.add(box(6,.18,.06,t.t,0,.09,-HF+.03,.02));else for(const s of[-1,1])g.add(box(2.1,.18,.06,t.t,s*1.94,.09,-HF+.03,.02));
    g.add(at(corner(o.room,i,an),2.5,0,-2.55))}
  outside(t);theDoor(t);theLamp(t);
  const has=k=>S.items.find(x=>x.k===k);
  shelf(t,has('note'));listen(t,has('voice'));
  const prop=(w,x)=>wallG[w].add(at(bigProp(o.room,an),x,0,-2.98));
  has('word')?chest(t,has('word')):prop(2,-1.3);has('num')?safe(t,has('num')):prop(2,1.35);has('quest')?levers(t,has('quest')):prop(3,1.25);
  ring=new T3.Mesh(new T3.TorusGeometry(.2,.022,10,40),new T3.MeshBasicMaterial({color:'#ffe36b',transparent:true,opacity:.9,depthTest:false}));ring.renderOrder=9;ring.visible=false;scene.add(ring);
  lit=S.lit?1:0;light();view=o.view||'room';yaw=0;pit=0;goal(true);tick(.001)}
function light(){const k=lerp(.27,1,lit);hemi.intensity=1.5*k;sun.intensity=1.75*lit*lit;pt.intensity=lerp(1.1,6,lit);pt.color.set(lit>.5?'#ffd9a0':'#7f9be8');hemi.color.set(lit>.6?'#ffffff':'#9fb4f0');if(root)root.traverse(q=>{const m=q.material;if(m&&m.isMeshStandardMaterial)m.envMapIntensity=.5*k});if(lamp){lamp.sh.emissiveIntensity=lit*.75;pt.position.copy(wp(lamp.g,0,1.7,.55))}}
function outside(t){const g=grp();const sk=new T3.Mesh(new T3.PlaneGeometry(26,14),new T3.MeshBasicMaterial({color:t.sky}));sk.position.set(0,4,-15);const p=mesh(new T3.PlaneGeometry(26,12),M(t.ground,{roughness:.9}),0,-.02,-9);p.rotation.x=-HP;const w=mesh(new T3.PlaneGeometry(1.7,11.5),M('#efd9a8',{roughness:.9}),0,0,-8.8);w.rotation.x=-HP;
  g.add(sk,p,w,cloud(-3,4.6,-13,1.1),cloud(2.6,5.2,-13.5,1.3),sph(.7,ownM('#ffe14d',{emissive:'#ffd23f',emissiveIntensity:.9}),3.6,5.6,-14));if(o.room!=='ship')g.add(tree(-2.4,-7.5,1),tree(2.7,-8.6,1.15),tree(-3.6,-10.5,1.2),...[[-1.3,-5,'#ef5da8'],[1.25,-5.6,'#ffd23f'],[-1.5,-6.4,'#8a4fd0'],[1.5,-7.2,'#e4572e']].map(a=>flower(...a)));else g.add(sph(1,'#f0d79a',0,-.35,-12.5,3.4,.9,1.6),tree(.8,-12.4,.9));
  g.visible=false;root.add(g);root.out=g}
function theDoor(t){const g=grp();g.position.z=-HF;wallG[0].add(g);g.userData.st='door';doorG=g;
  g.add(box(.16,2.55,.3,t.t,-.86,1.275,.05,.05),box(.16,2.55,.3,t.t,.86,1.275,.05,.05),box(1.9,.18,.32,t.t,0,2.54,.05,.05));
  const d=grp(box(1.5,2.4,.12,'#c9763a',.77,1.2,0,.05),box(1.2,.62,.05,'#b5642c',.77,.48,.05,.04),box(1.2,.42,.05,'#b5642c',.77,2.05,.05,.04),box(1.42,.5,.07,DRK,.77,1.5,.05,.05));d.position.set(-.77,0,0);g.add(d);g.d=d;
  for(let i=0;i<4;i++){const s=hs(grp(box(.3,.38,.03,'#4a5272',0,0,0,.03),box(.25,.32,.03,'#1b2036',0,0,.006,.02)),'slot:'+i);s.position.set(.77-.495+i*.33,1.5,.09);d.add(s);slots[i]=s}
  const h=hs(grp(rot(cyl(.075,.075,.05,GLD),HP),rot(cap(.028,.18,GLD,.0,0,.06),0,0,HP),sph(.04,GLD,-.12,0,.06),sph(.04,GLD,.12,0,.06),mesh(new T3.SphereGeometry(.2,8,6),new T3.MeshBasicMaterial({visible:false}))),'handle');h.position.set(1.32,1.02,.09);d.add(h);g.h=h;
  g.bolts=[.75,1.75].map(y=>{const b=cyl(.03,.03,.3,'#cfd4da',.74,y,.13);b.rotation.z=HP;g.add(b);return b});
  const k=grp(box(.86,1,.06,'#d98f45',0,0,0,.05),box(.76,.9,.03,'#8a5334',0,0,.025,.03));k.position.set(1.5,1.55,.06);g.add(k);rack=k;k.t=[];
  const lb=label('הלוחיות שמצאתם',.7,.12,{c:'#fffaf0',px:256,f:.85});lb.position.set(0,.36,.05);k.add(lb);
  for(let i=0;i<4;i++)k.add(box(.29,.35,.02,'#6e4024',i%2?-.18:.18,i<2?.12:-.26,.035,.02))}
const rackPos=i=>[i%2?-.18:.18,i<2?.12:-.26,.075];
function theLamp(t){const g=grp(cyl(.24,.28,.06,DRK,0,.03,0),cyl(.025,.025,1.6,DRK,0,.85,0)),sh=ownM(t.lamp,{emissive:t.lamp,emissiveIntensity:0,side:2});g.add(mesh(G('lsh',()=>new T3.CylinderGeometry(.17,.32,.38,30,1,true)),sh,0,1.75,0),sph(.09,ownM('#fffdf0',{emissive:'#fff2b8',emissiveIntensity:.35}),0,1.7,0));
  const c=grp(cyl(.007,.007,.42,'#fffaf0',0,-.21,0),sph(.055,'#e0453a',0,-.45,0));c.position.set(.2,1.6,.12);g.add(c);const hit=mesh(new T3.BoxGeometry(.8,2.1,.7),new T3.MeshBasicMaterial({visible:false}),0,1.05,0);hit.castShadow=hit.receiveShadow=false;g.add(hit);g.position.set(-1.5,0,-2.6);wallG[0].add(hs(g,'lamp'));lamp={g,sh,c}}
/* תחנה: קבוצה על הקיר, מספר, ושרשרת אם היא נעולה */
function station(k,it,x,V,bx,by,bz=.1){const g=grp();g.position.set(x,0,-HF);g.userData.st=k;wallG[WALL[k]].add(g);const s=ST[k]={g,it,V};s.bd=lay(badge(it.no),bx,by,bz);const hp=mesh(new T3.PlaneGeometry(V.w*.9,V.h*.95),new T3.MeshBasicMaterial({visible:false}),V.c[0],V.c[1],.012);hp.castShadow=hp.receiveShadow=false;g.add(s.bd,hp);return s}
function chained(s,w,y1,y2,z){if(s.it.free||s.it.ok)return;const g=grp(chainM(-w/2,y1,w/2,y2),chainM(-w/2,y2,w/2,y1)),p=hs(padlock(KEYC[s.it.kc]),'lock:'+s.it.k);p.scale.setScalar(1.5);p.position.set(0,(y1+y2)/2+.14,.1);g.add(p);g.position.z=z;s.g.add(g);s.ch=g;s.pl=p}
function shelf(t,it){const s=station('note',it,0,{c:[0,1.42,.25],w:3.05,h:2.05,u:.1},-1.36,2.62,.5),g=s.g,c=t.t;
  g.add(box(3,.09,.5,c,0,.93,.27,.03),box(3,.09,.5,c,0,1.72,.27,.03),box(3,.09,.5,c,0,2.47,.27,.03),box(.1,1.65,.5,c,-1.5,1.7,.27,.03),box(.1,1.65,.5,c,1.5,1.7,.27,.03),box(2.9,1.55,.04,t.w2,0,1.7,.04,.02),box(2.9,.8,.42,c,0,.48,.25,.04));for(const q of[-.72,.72])g.add(box(1.3,.62,.04,t.w2,q,.47,.47,.03),sph(.045,GLD,q-.5*Math.sign(q),.5,.51));
  s.ob=it.o.map((b,i)=>{const m=hs(shelfObj(b.t,b.c),'obj:'+i);m.position.set(1.05-b.x*.7,b.sh?.975:1.765,.3);m.scale.setScalar(1.12);g.add(m);return m});if(it.ok)s.ob[it.a].open(1);
  const rg=grp(),ru=grp(box(1.7,.03,1.05,t.rug,-.0,.016,0,.014),box(1.4,.032,.8,t.rug2,0,.018,0,.012),box(1.2,.034,.62,t.rug,0,.02,0,.01));for(let i=0;i<9;i++)for(const q of[-1,1])ru.add(box(.05,.02,.12,t.rug2,-.8+i*.2,.012,q*.56,.006));
  rg.add(hs(ru,'cover:note'));const pp=paperM(.3,.38);pp.rotation.set(-HP,0,.3);pp.position.set(.95,.012,.42);pp.visible=!it.found;rg.add(pp);rg.position.set(0,0,1.35);g.add(rg);s.ru=ru;s.pp=pp;if(it.found)rugUp(s,1);
  s.V2={c:[0,.25,1.3],w:2.6,h:1.7,u:.85};chained(s,2.7,1.05,2.35,.62)}
function rugUp(s,k){s.ru.position.set(-.95*k,.0,-.05*k);s.ru.rotation.z=0;s.ru.scale.set(1-.72*k,1+4*k,1)}
function chest(t,it){const n=it.wh.length,w=Math.max(1.25,n*.215+.35),s=station('word',it,-1.3,{c:[0,.62,.6],w:Math.max(1.75,w+.3),h:1.35,u:.35},-w/2-.02,1.12,.55),g=s.g;
  const c='#c9763a',lid=grp(box(w,.36,.8,c,0,.14,.4,.12),box(w+.02,.08,.82,GLD,0,.02,.4,.02));for(const q of[-1,1]){lid.add(box(.09,.38,.83,GLD,q*(w/2-.18),.145,.4,.03));g.add(box(.09,.66,.83,GLD,q*(w/2-.18),.34,.62,.02))}lid.position.set(0,.68,.22);
  g.add(box(w,.64,.8,c,0,.34,.62,.05),box(w-.14,.02,.66,'#3a2012',0,.665,.62,.01),box(n*.215+.1,.27,.05,DRK,0,.42,1.03,.04),lid);s.lid=lid;
  s.di=it.wh.map((q,i)=>{const d=hs(dieM(q.o),'die:'+i);d.position.set(((n-1)/2-i)*.215,.42,1.03);d.rotation.x=-q.p*HP;g.add(d);return d});
  const la=hs(grp(box(.22,.2,.06,GLD,0,0,0,.03),tor(.055,.018,'#fffaf0')),'latch');la.children[1].position.set(0,-.02,.04);la.position.set(0,.74,1.05);g.add(la);s.la=la;
  const bk=hs(grp(cyl(.17,.24,.4,'#2f6fd1',0,.2,0),cyl(.245,.245,.05,'#1c4fa0',0,.025,0),rot(tor(.17,.014,'#e9edf5',Math.PI),0,0,0)),'cover:word');bk.children[2].position.y=.38;bk.position.set(w/2+.38,0,.95);const pp=paperM(.26,.3);pp.rotation.set(-HP,0,.2);pp.position.set(w/2+.38,.02,.95);pp.visible=!it.found;g.add(pp,bk);s.bk=bk;s.pp=pp;if(it.found)bk.position.set(w/2+.5,0,.45);s.V2={c:[.35,.45,.8],w:2.3,h:1.35,u:.4};if(it.ok)lid.rotation.x=-1.7;chained(s,w,.12,1.0,1.1)}
function safe(t,it){const s=station('num',it,1.35,{c:[0,1.55,.4],w:1.65,h:1.5,u:.04},-.78,2.35),g=s.g,c='#8d97b5';
  g.add(box(1.4,1.35,.34,'#6b7694',0,1.55,.17,.07),box(1.2,1.15,.05,'#23283c',0,1.55,.325,.02));const d=grp(box(1.22,1.17,.1,c,.61,0,0,.06));d.position.set(-.61,1.55,.39);g.add(d);s.d=d;
  const sc=label('',.66,.17,{bg:'#13281b',c:'#5dff9a',ltr:1,f:.86,px:256});sc.position.set(.42,.42,.063);d.add(sc,box(.72,.23,.03,DRK,.42,.42,.045,.02));s.sc=sc;s.lt=ownM('#e0453a',{emissive:'#e0453a',emissiveIntensity:.5});d.add(sph(.045,s.lt,.98,.42,.06));
  s.ky={};['1','2','3','4','5','6','7','8','9','x','0'].forEach((k,i)=>{const b=hs(grp(box(.19,.17,.07,k==='x'?'#e0453a':'#fffaf0',0,0,0,.03)),'key:'+k);b.add(lay(label(k==='x'?'✕':k,.14,.14,{px:80,c:k==='x'?'#fff':'#1b2a63'}),0,0,.037));b.position.set(.2+(i%3)*.22,.2-Math.floor(i/3)*.2,.07);d.add(b);s.ky[k]=b});
  const w=hs(grp(tor(.15,.026,GLD),sph(.055,GLD,0,0,.02),mesh(new T3.CircleGeometry(.18,20),new T3.MeshBasicMaterial({visible:false}))),'wheel');for(let i=0;i<3;i++)w.add(rot(cap(.018,.26,GLD),0,0,i*Math.PI/3));w.position.set(.99,-.05,.11);d.add(w);s.w=w;
  const pc=hs(grp(box(1.62,1.5,.07,'#d98f45',.81,0,0,.05)),'cover:num');pc.add(lay(picM(),.81,0,.04));pc.position.set(-.81,1.55,.5);g.add(pc);s.pc=pc;const nt=paperM(.3,.26);nt.position.set(.5,2.36,.3);g.add(nt);
  if(it.found)pc.rotation.y=-2.95;if(it.ok){d.rotation.y=-2.5;s.lt.color.set('#22c06a')}chained(s,1.7,.95,2.15,.62);s.V2=s.V}
function picM(){const cv=document.createElement('canvas');cv.width=384;cv.height=352;const c=cv.getContext('2d');c.fillStyle='#bfe6ff';c.fillRect(0,0,384,352);c.fillStyle='#ffd23f';c.beginPath();c.arc(290,80,38,0,7);c.fill();c.fillStyle='#8fb7e8';c.beginPath();c.moveTo(0,250);c.lineTo(110,90);c.lineTo(210,230);c.lineTo(290,140);c.lineTo(384,250);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(110,90);c.lineTo(80,134);c.lineTo(110,124);c.lineTo(138,130);c.fill();c.fillStyle='#7ed069';c.fillRect(0,236,384,116);c.fillStyle='#efd9a8';c.beginPath();c.moveTo(170,352);c.quadraticCurveTo(230,290,190,236);c.lineTo(204,236);c.quadraticCurveTo(270,290,250,352);c.fill();c.fillStyle='#fff6e0';c.fillRect(60,210,70,56);c.fillStyle='#e0453a';c.beginPath();c.moveTo(50,212);c.lineTo(95,172);c.lineTo(140,212);c.fill();c.fillStyle='#8a5a33';c.fillRect(86,234,20,32);const tx=new T3.CanvasTexture(cv);tx.colorSpace=T3.SRGBColorSpace;txs.push(tx);return mesh(new T3.PlaneGeometry(1.42,1.3),new T3.MeshStandardMaterial({map:tx,roughness:.7}))}
function listen(t,it){const s=station('voice',it,-1.45,{c:[0,1.35,.5],w:2.25,h:2.45,u:.06},-.72,.45,.5),g=s.g,m=statue(t.st);m.position.z=.62;g.add(m);s.m=m;const n=it.w.length;
  s.bu=it.w.map((_,i)=>{const a=n===1?HP:lerp(.12,Math.PI-.12,i/(n-1)),mt=ownM('#8f8b80'),q=grp(sph(.075,mt,0,.02,0),cyl(.035,.035,.05,GLD,0,-.07,0));q.position.set(Math.cos(a)*1.0,1.72+Math.sin(a)*.78,.2);g.add(q);q.mt=mt;return q});g.add(lay(tor(1,.02,DRK,Math.PI),0,1.64,.12));g.children[g.children.length-1].scale.y=.78;
  const cl=hs(grp(mesh(G('clo',()=>{const q=new T3.CylinderGeometry(.3,.68,1.6,40,8,true),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.sin(a*9)*.07*(1-(p.getY(i)+.8)/1.6);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}q.computeVertexNormals();return q}),'#e9edf5',0,.8,0,{side:2}),sph(.3,'#e9edf5',0,1.6,0,1,.75,1)),'cover:voice');cl.position.set(0,.72,.62);cl.visible=!it.found;g.add(cl);s.cl=cl;
  const pq=box(1.05,.16,.03,GLD,0,.06,1.0,.03);g.add(pq);s.V2=s.V;if(it.ok)m.hatch(1);bulbs(it.got,it.ok);if(it.alt)altLev(s);chained(s,1.7,.5,2.0,1.1)}
function bulbs(got,all){const s=ST.voice;if(!s)return;s.bu.forEach((b,i)=>{const on=all||(got&&got[i]);if(on===b.on)return;b.on=on;b.mt.color.set(on?'#ffd84a':'#8f8b80');b.mt.emissive.set(on?'#ffb800':'#000000');b.mt.emissiveIntensity=on?.9:0;if(on)tw(.35,k=>b.scale.setScalar(1+Math.sin(k*Math.PI)*.5))})}
function mkLev(s,n,ys,z,x0,step,texts,pre){s.lv=[];s.bo=[];for(let i=0;i<n;i++){const x=x0-i*step,l=hs(leverM(LEVC[i],i),pre+i);l.position.set(x,0,z);const p=hs(grp(box(step-.04,.4,.05,'#fffaf0',0,0,0,.03),box(step-.04,.07,.055,LEVC[i],0,.17,0,.02)),pre+i);const lb=label(texts?texts[i]:'?',step-.1,.29,{wrap:1,f:.45,px:320});lb.position.set(0,-.04,.03);p.add(lb);p.lb=lb;p.position.set(x,1.0,z-.24);p.add(cyl(.02,.02,.8,DRK,0,-.6,-.02));s.g.add(l,p);s.lv[i]=l;s.bo[i]=p}}
function altLev(s){if(s.lv)return;mkLev(s,s.it.alt.o.length,0,1.5,.62,.62,['1','2','3'],'alt:');s.lv.forEach((l,i)=>{if(s.it.alt.bad.indexOf(i)>=0)l.arm.rotation.x=.75});s.V={c:[0,1.05,1.2],w:2.3,h:2.3,u:.2}}
function levers(t,it){const n=it.q.o.length,step=Math.min(.62,2.2/n),s=station('quest',it,1.3,{c:[0,1.2,.6],w:2.45,h:2.35,u:.1},-1.02,2.62),g=s.g;mkLev(s,n,0,1.0,(n-1)/2*step,step,it.found?it.q.o:null,'lev:');it.bad.forEach(i=>{s.lv[i].arm.rotation.x=.75});if(it.ok)s.lv[it.q.a].arm.rotation.x=.75;
  g.add(box(1.02,1.02,.06,t.t,-.55,1.95,.03,.04),box(.86,.86,.04,'#1b2036',-.55,1.95,.05,.02));const pn=box(.9,.9,.07,t.w2,-.55,1.95,.1,.04);for(const[a,b]of[[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]])pn.add(sph(.04,GLD,a,b,.045,1,1,.5));g.add(pn);s.pn=pn;if(it.ok)pn.position.x=.3;
  const sc=grp(rot(cap(.045,1.02,'#8a5a33',0,0,0),0,0,HP),sph(.06,GLD,-.58,0,0),sph(.06,GLD,.58,0,0)),pa=mesh(new T3.PlaneGeometry(.96,1),M(PAP,{side:2}),0,-.5,0),ro=rot(cyl(.07,.07,.98,PAP),0,0,HP),bt=grp(ro,rot(cap(.035,1.02,'#8a5a33'),0,0,HP)),cd=grp(cyl(.007,.007,.3,'#e0453a',0,-.15,.05),sph(.045,'#e0453a',0,-.32,.05));bt.add(cd);sc.add(pa,bt);for(let i=0;i<7;i++)pa.add(box(i===6?.4:.74,.022,.004,'#c9a96a',i===6?.17:0,.36-i*.115,.004,.001));
  s.roll=k=>{const L=lerp(.1,1.0,k);pa.scale.y=L;pa.position.y=-L/2;bt.position.y=-L};s.roll(it.found?1:0);sc.position.set(.6,2.62,.16);s.sc=sc;g.add(hs(sc,'cover:quest'));s.V2=s.V;chained(s,2.1,.5,2.2,1.35)}

/* ---------- מצלמה ---------- */
function pose(V,w){const g=ST[w]?ST[w].g:doorG,asp=W*(1-pad)/H||1,th=Math.tan(FOV*Math.PI/360),d=Math.max(V.h/2/th,V.w/2/(th*asp))*1.06,u=V.u||0,c=wp(g,...V.c),q=wp(g,V.c[0],V.c[1]+d*Math.sin(u),V.c[2]+d*Math.cos(u));return{p:q,t:c}}
const DV=()=>({c:[W*(1-pad)/H<.9?.42:.45,1.42,.1],w:3,h:2.25,u:.05});
function goal(now){let q;
  if(extra)q=extra;
  else if(view==='room'){const d=1.95,s=Math.sin(yaw),c=Math.cos(yaw);q={p:V3(-s*d,1.62,c*d),t:V3(s*HF,1.42+Math.tan(pit)*4.9,-c*HF)}}
  else if(view==='door')q=pose(DV(),'door');
  else{const s=ST[view];const l=!s.it.free&&!s.it.ok,v=l||s.it.found||s.it.ok?s.V:s.V2;q=pose(l||(view==='num'&&!s.it.found)?{...v,w:v.w*1.3,h:v.h*1.3}:v,view)}
  if(now){cg.p.copy(q.p);cg.t.copy(q.t)}return q}
function camera(dt){const q=goal(),k=api.fast?1:1-Math.exp(-(view==='room'?7:4.6)*dt);cg.p.lerp(q.p,k);cg.t.lerp(q.t,k);cam.position.copy(cg.p);cam.lookAt(cg.t);
  const asp=W/H||1,f=view==='room'&&!extra?Math.min(74,Math.max(FOV,2*Math.atan(Math.tan(31*Math.PI/180)/asp)*180/Math.PI)):FOV;cam.fov=lerp(cam.fov,f,k);cam.aspect=asp;cam.p0=lerp(cam.p0||0,view==='room'?0:pad,k);if(cam.p0>.002)cam.setViewOffset(W,H,-cam.p0*W/2,0,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix()}

/* ---------- על מה אפשר ללחוץ עכשיו ---------- */
function active(){const A={},add=(id,q)=>{if(q)A[id]=q};if(!S||extra||api.busy)return A;
  if(view==='room'){if(!S.lit)add('lamp',lamp.g);else{for(const k in ST)add('st:'+k,ST[k].g);add('st:door',doorG)}return A}
  if(view==='door'){if(S.items.slice(0,4).every(x=>x.ok)&&!S.items[4].ok){rack.t.forEach((q,i)=>{if(q)add((S.placed.indexOf(i)<0?'tile:':'back:')+i,q)});add('handle',doorG.h)}return A}
  const s=ST[view],it=s.it;if(it.ok)return A;if(!it.free){add('lock:'+view,s.pl);return A}
  if(!it.found){add('cover:'+view,{note:s.ru,word:s.bk,num:s.pc,voice:s.cl,quest:s.sc}[view]);return A}
  if(view==='note')s.ob.forEach((q,i)=>add('obj:'+i,q));
  if(view==='word'){s.di.forEach((q,i)=>add('die:'+i,q));add('latch',s.la)}
  if(view==='num'){for(const k in s.ky)add('key:'+k,s.ky[k]);add('wheel',s.w)}
  if(view==='quest')s.lv.forEach((q,i)=>{if(it.bad.indexOf(i)<0)add('lev:'+i,q)});
  if(view==='voice'&&it.alt)s.lv.forEach((q,i)=>{if(it.alt.bad.indexOf(i)<0)add('alt:'+i,q)});
  return A}
const ray=new (typeof THREE!=='undefined'?THREE:T3).Raycaster(),mv=new T3.Vector2();
function pick(e){const r=el.getBoundingClientRect(),A=active();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);cam.updateMatrixWorld();ray.setFromCamera(mv,cam);
  for(const h of ray.intersectObject(root,true)){let q=h.object,id=null;while(q){const u=q.userData;if(u.hs&&A[u.hs]){id=u.hs;break}if(u.tile!=null){const a='tile:'+u.tile,b='back:'+u.tile;if(A[a]||A[b]){id=A[a]?a:b;break}}if(view==='room'&&u.st&&A['st:'+u.st]){id='st:'+u.st;break}if(view!=='room'&&u.st===view&&A['cover:'+view]&&view==='quest'){id='cover:quest';break}q=q.parent}if(id)return id;if(view==='room')return null;if(h.object.userData.block)return null}
  return null}
function down(e){if(!S)return;idle=0;pulse(null);drag={x:e.clientX,y:e.clientY,yaw,pit,m:0,id:e.pointerId}}
function move(e){if(!S)return;if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.abs(dx)+Math.abs(dy));if(view==='room'&&!extra&&drag.m>7){try{el.setPointerCapture(drag.id)}catch(x){}yaw=drag.yaw-dx/W*1.7;pit=Math.max(-.3,Math.min(.22,drag.pit+dy/H*.6));o.turn&&o.turn(wallNo())}return}if(e.pointerType==='mouse')hov=[e.clientX,e.clientY]}
function up(e){if(!S||!drag)return;const m=drag.m;drag=null;if(m>9)return;const id=pick(e);if(id)o.tap(id);else o.miss&&o.miss()}
const wallNo=()=>((Math.round(yaw/HP)%4)+4)%4;
function turn(d){yaw=(Math.round(yaw/HP)+d)*HP;pit=0;idle=0;o.turn&&o.turn(wallNo())}
function pulse(id){pulseId=id;if(ring)ring.visible=false}
/* כפתורים שקופים מעל החפצים: למקלדת ולקורא מסך */
let hsN='';
function hotspots(){if(!hsBox)return;const A=active(),n=view+Object.keys(A).join();if(n!==hsN){hsN=n;const f=document.activeElement,fid=f&&f.getAttribute&&f.getAttribute('data-hs');hsBox.textContent='';for(const id in A){const b=document.createElement('button');b.type='button';b.setAttribute('data-hs',id);b.setAttribute('aria-label',o.label(id));b.addEventListener('click',()=>{idle=0;pulse(null);o.tap(id)});hsBox.append(b);if(fid===id)b.focus({preventScroll:true})}}
  const v=V3(0,0,0),bx=new T3.Box3();for(const b of hsBox.children){const q=A[b.getAttribute('data-hs')];if(!q)continue;if(!q.bx||view==='room'){bx.setFromObject(q);q.bx=bx.getCenter(V3(0,0,0))}v.copy(q.bx).project(cam);const on=v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;b.style.transform='translate('+Math.round((v.x+1)/2*W)+'px,'+Math.round((1-v.y)/2*H)+'px)';b.classList.toggle('off',!on)}}
function tick(dt){T+=dt;idle+=dt;for(const t of tws.slice()){t.t+=dt;const k=Math.min(1,t.t/t.d);t.f(t.e(k));if(k>=1){tws.splice(tws.indexOf(t),1);t.r()}}
  if(!api.still)an.forEach(f=>f(T));if(lamp&&!S.lit)lamp.c.rotation.z=Math.sin(T*2.2)*.14;if(S.items&&ST.voice&&ST.voice.m)ST.voice.m.eyes(o.listening&&o.listening()?.55+Math.sin(T*6)*.35:0);
  camera(dt);
  if(!pulseId&&idle>16&&o.next){pulseId=o.next();if(pulseId)idle=8}
  if(pulseId){const q=active()[pulseId];if(q){new T3.Box3().setFromObject(q).getCenter(ring.position);const k=(T*.8)%1;ring.visible=true;ring.quaternion.copy(cam.quaternion);const s=(view==='room'?2.1:.8)*(.7+k*.8);ring.scale.setScalar(s);ring.material.opacity=1-k}else ring.visible=false}}
function loop(t){raf=0;if(!S||!ready)return;if(!document.contains(el)){return}raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;fit();if(!W||!H)return;tick(dt);R.render(scene,cam);hotspots();if(hov&&!drag){const h=pick({clientX:hov[0],clientY:hov[1]});el.style.cursor=h?'pointer':(view==='room'?'grab':'default');hov=null}}
function fit(){const p=el.parentNode;if(!p)return;const w=p.clientWidth,h=p.clientHeight;if(w&&h&&(w!==W||h!==H)){W=w;H=h;R.setPixelRatio(Math.min(window.devicePixelRatio||1,W>900?1.5:2));R.setSize(w,h,false)}}

/* ---------- תנועות ---------- */
const S2=(n)=>o.sfx&&o.sfx(n);
async function run(f){api.busy=true;pulse(null);try{await f()}finally{api.busy=false;hsN='';if(ST)for(const k in ST)ST[k].g.traverse(q=>{q.bx=null});if(rack)rack.t.forEach(q=>{if(q)q.bx=null})}}
/* לוחית ומפתח יוצאים מן המנעול, נראים מקרוב ועפים למקומם */
async function reward(from,it,kc){const d=S.D[it.no-1],q=tileM(d,it.no);root.add(q);const items=[q];if(kc){const k=keyM(kc);root.add(k);items.push(k)}
  const cp=cam.position.clone(),dir=V3(0,0,-1).applyQuaternion(cam.quaternion),rt=V3(1,0,0).applyQuaternion(cam.quaternion),up=V3(0,1,0).applyQuaternion(cam.quaternion),dist=1.25,asp=W*(1-(cam.p0||0))/H,gap=Math.min(.2,asp*.22);
  const to=items.map((_,i)=>cp.clone().addScaledVector(dir,dist).addScaledVector(rt,items.length>1?(i?-gap:gap):0));items.forEach(m=>{m.position.copy(from);m.scale.setScalar(.01)});S2('chime');
  await tw(.9,k=>items.forEach((m,i)=>{m.position.lerpVectors(from,to[i],k);m.position.y+=Math.sin(k*Math.PI)*.12;m.scale.setScalar(Math.max(.01,k)*.85);m.quaternion.copy(cam.quaternion);m.rotateY((1-k)*6.283)}),out);await wait(1.1);
  const dn=to.map(v=>v.clone().addScaledVector(up,-.75));await tw(.5,k=>items.forEach((m,i)=>{m.position.lerpVectors(to[i],dn[i],k);m.scale.setScalar(.85*(1-k*.7))}));
  items.forEach(m=>root.remove(m));setRack()}
function setRack(){rack.t.forEach(q=>q&&q.parent&&q.parent.remove(q));rack.t=[];S.items.slice(0,4).forEach(it=>{if(!it.ok)return;const i=it.no-1,q=tileM(S.D[i],it.no);q.userData.tile=i;const p=S.placed.indexOf(i);if(p>=0)inSlot(q,p);else{q.position.set(...rackPos(i));rack.add(q)}rack.t[i]=q})}
const inSlot=(q,p)=>{q.position.set(0,0,.035);q.scale.setScalar(1);slots[p].add(q)};
async function fly(q,par,x,y,z,d=.45){const a=wp(q),b=wp(par,x,y,z),qa=q.getWorldQuaternion(new T3.Quaternion());root.add(q);q.quaternion.copy(qa);await tw(d,k=>{q.position.lerpVectors(a,b,k);q.position.addScaledVector(V3(0,0,1),Math.sin(k*Math.PI)*.25)});par.add(q);q.position.set(x,y,z);q.rotation.set(0,0,0)}
async function toCam(q){const a=wp(q),qa=q.getWorldQuaternion(new T3.Quaternion());root.add(q);q.quaternion.copy(qa);const b=cam.position.clone().add(V3(0,-.12,-1).applyQuaternion(cam.quaternion));await tw(.6,k=>{q.position.lerpVectors(a,b,k);q.quaternion.slerpQuaternions(qa,cam.quaternion,k)});await wait(.35);const s=q.scale.x;await tw(.3,k=>q.scale.setScalar(s*(1-k)+.001));root.remove(q)}
const shake=(q,ax='x',a=.03)=>{const p=q.position[ax];return tw(.4,k=>{q.position[ax]=p+Math.sin(k*28)*a*(1-k)},k=>k).then(()=>{q.position[ax]=p})};
async function puff(q){const g=grp();for(let i=0;i<6;i++)g.add(sph(.05,'#dfe3ec',0,0,0));g.position.copy(wp(q,0,.35,.15));root.add(g);await tw(.5,k=>g.children.forEach((s,i)=>{const a=i*1.047;s.position.set(Math.cos(a)*.22*k,.15*k+Math.sin(a)*.14*k,.1*k);s.scale.setScalar(Math.max(.01,1-k))}),out);root.remove(g)}
const D={
  lightOn:()=>run(async()=>{const c=lamp.c;S2('click');await tw(.22,k=>{c.position.y=1.6-.16*k});await tw(.2,k=>{c.position.y=1.44+.16*k});S2('switch');await tw(.7,k=>{lit=k;light()})}),
  enter:()=>run(async()=>{const d=doorG.d;root.out.visible=true;d.rotation.y=1.7;await wait(.35);S2('creak');await tw(.9,k=>{d.rotation.y=1.7*(1-k)},k=>k*k);S2('thud');root.out.visible=false;await shake(d,'z',.02);S2('bolt')}),
  unlock:k=>run(async()=>{const s=ST[k],q=keyM(s.it.kc);q.quaternion.copy(cam.quaternion);const a=cam.position.clone().add(V3(0,-.35,-.9).applyQuaternion(cam.quaternion)),b=wp(s.pl,0,-.2,.32);root.add(q);const qe=s.pl.getWorldQuaternion(new T3.Quaternion()).multiply(new T3.Quaternion().setFromEuler(new T3.Euler(HP,0,0))),qs=q.quaternion.clone();
    await tw(.7,t=>{q.position.lerpVectors(a,b,t);q.quaternion.slerpQuaternions(qs,qe,t)});const b2=wp(s.pl,0,-.16,.2);await tw(.2,t=>q.position.lerpVectors(b,b2,t));S2('click');const ax=new T3.Quaternion();await tw(.35,t=>{ax.setFromAxisAngle(V3(0,1,0),t*HP);q.quaternion.copy(qe).multiply(ax)});S2('bolt');
    await tw(.25,t=>{s.pl.sh.position.y=.08*t;s.pl.sh.rotation.y=t*.9},bnc);await wait(.2);S2('chain');const y=s.ch.position.y;await tw(.75,t=>{s.ch.position.y=y-2.6*t;s.ch.rotation.x=.5*t;q.position.y=b2.y-2.6*t},t=>t*t);s.g.remove(s.ch);root.remove(q);s.ch=null}),
  shakeLock:k=>run(async()=>{S2('chain');await shake(ST[k].pl,'x',.04)}),
  reveal:k=>run(async()=>{const s=ST[k];
    if(k==='note'){S2('slide');await tw(.8,t=>rugUp(s,t));await toCam(s.pp)}
    if(k==='word'){const q=s.bk,x=q.position.x;S2('slide');await tw(.5,t=>{q.position.y=.75*t;q.rotation.z=-.5*t});await toCam(s.pp);await tw(.55,t=>{q.position.set(x+.12*t,.75*(1-t),.95-.5*t);q.rotation.z=-.5*(1-t)});S2('click')}
    if(k==='num'){S2('creak');await tw(1,t=>{s.pc.rotation.y=-2.95*t},bnc)}
    if(k==='voice'){S2('slide');await tw(.95,t=>{s.cl.position.set(1.3*t,.72+1.5*Math.sin(t*1.9),.62+.5*t);s.cl.rotation.z=-1.1*t;s.cl.scale.set(1-.35*t,1-.55*t,1-.35*t)});s.cl.visible=false}
    if(k==='quest'){S2('slide');await tw(.9,t=>s.roll(t),bnc);for(let i=0;i<s.bo.length;i++){const b=s.bo[i];S2('click');await tw(.13,t=>{b.rotation.y=HP*t});b.lb.set(s.it.q.o[i]);await tw(.13,t=>{b.rotation.y=HP*(1-t)})}}}),
  objBad:i=>run(async()=>{const q=ST.note.ob[i],z=q.position.z;S2('slide');await tw(.35,t=>{q.position.z=z+.3*t});await tw(.4,t=>q.open(t));S2('empty');await puff(q);await tw(.3,t=>q.open(1-t));await tw(.3,t=>{q.position.z=z+.3*(1-t)})}),
  roll:i=>{const q=ST.word.di[i],n=q.n=(q.n||0)+1,a=q.rotation.x;S2('click');let b=-ST.word.it.wh[i].p*HP;while(b>a-.01)b-=2*Math.PI;return tw(.22,t=>{if(q.n===n)q.rotation.x=lerp(a,b,t)}).then(()=>{if(q.n===n)q.rotation.x=-ST.word.it.wh[i].p*HP})},
  latchBad:()=>run(async()=>{S2('empty');await shake(ST.word.la,'y',.025);await shake(ST.word.lid,'x',.012)}),
  key:(k,v)=>{const s=ST.num,b=s.ky[k];S2('click');s.sc.set(v);return tw(.16,t=>{b.position.z=.07-.035*Math.sin(t*Math.PI)})},
  safeBad:()=>run(async()=>{const s=ST.num;S2('empty');s.lt.emissiveIntensity=2;await tw(.35,t=>{s.w.rotation.z=.35*Math.sin(t*Math.PI*2)});await shake(s.d,'x',.015);s.lt.emissiveIntensity=.5;s.sc.set('')}),
  levBad:i=>run(async()=>{const s=ST[view],a=s.lv[i].arm;S2('bolt');await tw(.35,t=>{a.rotation.x=lerp(-.45,.75,t)});S2('empty');await puff(s.lv[i])}),
  alt:()=>run(async()=>{const s=ST.voice;altLev(s);S2('slide');[...s.lv,...s.bo].forEach(q=>{q.y0=q.position.y});await tw(.6,t=>[...s.lv,...s.bo].forEach(q=>{q.position.y=q.y0-1.2*(1-t)}),out)}),
  /* המנעול נפתח */
  open:(it,kc)=>run(async()=>{const s=ST[it.k],g=s.g;let f;
    if(it.k==='note'){const q=s.ob[it.a],z=q.position.z;S2('slide');await tw(.35,t=>{q.position.z=z+.3*t});await tw(.5,t=>q.open(t),bnc);f=wp(q,0,.3,.1)}
    if(it.k==='word'){S2('bolt');await tw(.3,t=>{s.la.rotation.x=-1.1*t});S2('creak');s.lid.add(s.la);s.la.position.set(0,.06,.83);await tw(.9,t=>{s.lid.rotation.x=-1.7*t},bnc);f=wp(g,0,.7,.7)}
    if(it.k==='num'){s.lt.color.set('#22c06a');s.lt.emissive.set('#22c06a');S2('bolt');await tw(.7,t=>{s.w.rotation.z=-t*5});S2('creak');await tw(.9,t=>{s.d.rotation.y=-2.5*t},bnc);f=wp(g,0,1.5,.35)}
    if(it.k==='voice'){bulbs(null,1);if(it.alt){const a=s.lv[it.alt.a].arm;S2('bolt');await tw(.35,t=>{a.rotation.x=lerp(-.45,.75,t)})}await tw(.5,t=>{s.m.body.position.y=.82+Math.abs(Math.sin(t*Math.PI*2))*.12});S2('creak');await tw(.7,t=>s.m.hatch(t),bnc);f=wp(s.m,0,.42,.35)}
    if(it.k==='quest'){const a=s.lv[it.q.a].arm;S2('bolt');await tw(.4,t=>{a.rotation.x=lerp(-.45,.75,t)});S2('slide');await tw(.9,t=>{s.pn.position.x=lerp(-.55,.3,t)});f=wp(g,-.55,1.9,.15)}
    await reward(f,it,kc)}),
  place:(i,p)=>run(async()=>{const q=rack.t[i];S2('click');await fly(q,slots[p],0,0,.035);S2('bolt')}),
  back:i=>run(async()=>{const q=rack.t[i];S2('click');await fly(q,rack,...rackPos(i))}),
  doorBad:()=>run(async()=>{const h=doorG.h;S2('empty');await tw(.3,t=>{h.rotation.z=.5*Math.sin(t*Math.PI)});await shake(doorG.d,'x',.02);await Promise.all(rack.t.map((q,i)=>fly(q,rack,...rackPos(i))))}),
  escape:()=>run(async()=>{const h=doorG.h,d=doorG.d;root.out.visible=true;await tw(.4,t=>{h.rotation.z=-1.1*t});S2('bolt');await tw(.35,t=>doorG.bolts.forEach(b=>{b.position.x=.74+.3*t}));S2('creak');extra={p:V3(0,1.5,1.2),t:V3(0,1.35,-4)};
    await tw(1.4,t=>{d.rotation.y=1.75*t});S2('win');extra={p:V3(0,1.5,-3.6),t:V3(0,1.55,-9)};await wait(1.8);
    if(api.still)return;const cf=grp();for(let i=0;i<46;i++)cf.add(box(.09,.09,.02,COL5[i%5],(Math.sin(i*7.7))*2.2,3.2+(i%9)*.32,-6-(i%5)*.5,.008));root.add(cf);an.push(()=>{});tw(4,t=>cf.children.forEach((c,i)=>{c.position.y=Math.max(.05,3.2+(i%9)*.32-t*(5+(i%4)));c.rotation.set(t*9+i,t*7,i)}),t=>t).then(()=>root&&root.remove(cf));await wait(1)})
};
function sync(){/* משווה את החדר למצב: מסך הכספת, קוביות אחרי רמז, לוחיות */if(!S)return;const n=ST.num,w=ST.word;if(n&&n.sc.txt!==(n.it.val||''))n.sc.set(n.it.val||'');if(w)w.di.forEach((d,i)=>{d.rotation.x=-w.it.wh[i].p*HP});if(ST.voice)bulbs(ST.voice.it.got,ST.voice.it.ok)}
/* q: key, room, S, tap, label, turn, next, listening, sfx, lost, pad */
function mount(b,q){if(!ready)init();const same=key===q.key&&root;o=q;S=q.S;pad=q.pad||0;box0=b;b.textContent='';b.append(el);hsBox=document.createElement('div');hsBox.className='er3-hs';b.append(hsBox);hsN='';W=H=0;if(!same){key=q.key;fit();build();setRack()}last=performance.now();idle=0;if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;S=null;if(el&&el.parentNode)el.remove();if(root&&ready)clear();key=null}
function go(v){view=v;extra=null;idle=0;pulse(null);hsN='';if(v!=='room'&&(ST[v]||v==='door')){const w=WALL[v];const c=Math.round(yaw/HP);let b=c;for(const k of[0,1,-1,2])if((((c+k)%4)+4)%4===w){b=c+k;break}yaw=b*HP;pit=0;if(o.turn)o.turn(w)}}
return Object.assign(api,{mount,stop,go,turn,pulse,sync,bulbs,do:D,setPad:p=>{pad=p},acts:()=>Object.keys(active()),wall:()=>wallNo(),look:y=>{yaw=y*HP}})})();
window.Room3D=Room3D;

})();
