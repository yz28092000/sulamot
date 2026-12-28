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
