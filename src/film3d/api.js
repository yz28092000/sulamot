/* החיבור לתוכנה: במה אחת, סצנה אחת בכל פעם */
let el=null,ready=false,raf=0,last=0,state=null,held=false;
function bub(bs){const w=state&&state.bub;if(!w)return;if(!bs.length){if(w.firstChild)w.textContent='';return}
  const b=bs[0];let d=w.firstChild;if(!d||d.dataset.t!==b.t){w.textContent='';d=document.createElement('div');d.className='f3-b'+(b.th?' th':'');d.dataset.t=b.t;const s=document.createElement('span');s.textContent=b.t;d.append(s,document.createElement('i'));w.append(d)}
  const W=w.clientWidth,H=w.clientHeight,bw=d.offsetWidth,bh=d.offsetHeight,px=b.x*W,x=Math.max(6,Math.min(W-bw-6,px-bw/2)),y=Math.max(6,Math.min(H-bh-14,b.y*H-bh-16));d.style.left=x+'px';d.style.top=y+'px';d.lastChild.style.left=Math.max(18,Math.min(bw-18,px-x))+'px'}
const cbs={bubble:bub,caption(){},card(){},part(){},fade(){},capOn:()=>!!(state&&state.cap),keep:/film3keep/.test(location.hash)};
function start(){if(!ready){el=document.createElement('canvas');el.setAttribute('aria-hidden','true');Dir.init(el,cbs);el.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;const s=state;stop();el=null;s&&s.lost&&s.lost()});ready=true}}
function fit(){if(!el||!el.parentNode)return;const w=el.parentNode.clientWidth,h=el.parentNode.clientHeight;if(w&&h&&(w!==state.w||h!==state.h)){state.w=w;state.h=h;Dir.size(w,h)}}
function loop(t){raf=0;if(!state)return;if(!document.contains(el)){stop();return}raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(held)return;fit();if(state.pause){if(!state.draw)return;state.draw=false}Dir.pause(!!state.pause);Dir.tick(dt);Dir.render();if(!Dir.playing&&!state.done){state.done=true;state.end&&state.end()}}
/* o: film, scene, cap (יש כתובית), pause, end, lost. אותה סצנה בתיבה חדשה ממשיכה מאיפה שהייתה */
function mount(box,o){start();const same=state&&state.film===o.film&&state.scene===o.scene&&!o.restart;const old=state;state={...o,done:same?old.done:false,draw:true};box.textContent='';box.append(el);state.bub=document.createElement('div');state.bub.className='f3-bub';box.append(state.bub);
  if(!same){fit();Dir.scene(FILM3[o.film][o.scene])}else fit();last=performance.now();if(!raf)raf=requestAnimationFrame(loop)}
function stop(){state=null;if(raf)cancelAnimationFrame(raf);raf=0;if(ready)Dir.stop();if(el&&el.parentNode)el.remove()}
window.Film3D={mount,stop,pause(p){if(state){state.pause=p;state.draw=true}},get at(){return state&&{film:state.film,scene:state.scene,done:state.done}},films:FILM3,hold(v){held=v},Dir};
