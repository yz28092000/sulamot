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
