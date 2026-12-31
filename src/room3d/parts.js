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
