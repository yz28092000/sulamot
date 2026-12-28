/* ספריית הקולות: קול מהשרת או הקלטה של התלמיד, עם שינוי גובה. כשאין, קול של המכשיר */
const VOX={kid:['קול ילדותי','Puck',5,1,1.5],tiny:['קול של ילד קטן','Puck',8,1,1.85],teen:['קול של נער','Puck',2.5,1,1.2],happy:['קול צעיר ונעים','Puck',0,1.04,1.05],man:['קול מבוגר','Charon',0,1,.85],deep:['קול עבה','Charon',-3.5,.96,.5],old:['קול של סבא','Charon',-1.5,.86,.7],funny:['קול מצחיק','Puck',11,1.08,2]};
const voxOf=id=>{const d=CHARS[id];return!d?'man':d.k==='a'?'funny':d.k==='v'?'deep':['saba','zaken','rav','ohasid','tokea','shamash','watchman','cobbler'].includes(id)?'old':d.s<.9?'tiny':d.s<1.05?'kid':d.s<1.22?'teen':'man'};
const RFX={0:'הקול שלי, בלי שינוי',5:'ילדותי יותר',9:'מצחיק וגבוה','-4':'עבה יותר'};
const AU=(()=>{let ctx=null,out=null,cur=new Set(),host=null,limited=false;const buf=new Map(),wait=new Map();
  const C=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();out=ctx.createGain();out.connect(ctx.destination)}return ctx};
  /* מתיחה בזמן בלי לשנות את הגובה, ואז ניגון מהיר או איטי: כך הגובה משתנה והאורך נשמר */
  function stretch(b,f){if(Math.abs(f-1)<.01)return b;const sr=b.sampleRate,x=b.getChannelData(0),W=Math.round(sr*.042),H=W>>1,S=Math.round(sr*.011),n=Math.floor(x.length*f),y=new Float32Array(n+W),w=new Float32Array(W);for(let i=0;i<W;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/W);
    let prev=0;for(let o=0;o+W<n+W;o+=H){let p=Math.round(o/f);if(o){const want=prev+H;let best=-1e9,bi=p;for(let k=-S;k<=S;k+=6){const q=p+k;if(q<0||q+W>=x.length||want+W>=x.length)continue;let c=0;for(let i=0;i<H;i+=5)c+=x[q+i]*x[want+i];if(c>best){best=c;bi=q}}p=bi}if(p<0||p+W>=x.length)break;for(let i=0;i<W;i++)y[o+i]+=x[p+i]*w[i];prev=p}
    const r=ctx.createBuffer(1,y.length,sr);r.copyToChannel(y,0);return r}
  const dec=ab=>new Promise((ok,no)=>{const p=C().decodeAudioData(ab,ok,no);p&&p.catch&&p.catch(no)});
  const keyOf=(x,vox,l)=>l&&l.r?'r|'+l.r+'|'+(l.rf||0):x.trim()+'|'+vox;
  function prep(x,vox,l,make){const k=keyOf(x,vox,l);if(buf.has(k))return Promise.resolve(buf.get(k));if(wait.has(k))return wait.get(k);if(!C()||!host)return Promise.resolve(null);
    const V=VOX[vox]||VOX.man,semi=l&&l.r?+(l.rf||0):V[2],tempo=l&&l.r?1:V[3],f=Math.pow(2,semi/12);
    const src=l&&l.r?host.recGet(l.r).then(b=>b.arrayBuffer()):host.voice?host.voice(x.trim(),V[1],!!make&&!limited).catch(e=>{if(String(e)==='rate_limited')limited=true;return null}):Promise.resolve(null);
    const p=src.then(ab=>ab?dec(ab):null).then(b=>{wait.delete(k);if(!b)return null;const r={b:stretch(b,f/tempo),f};buf.set(k,r);return r}).catch(()=>{wait.delete(k);return null});wait.set(k,p);return p}
  function play(r){const c=C();if(c.state==='suspended')c.resume();const s=c.createBufferSource(),h={done:false,dur:r.b.duration/r.f};s.buffer=r.b;s.playbackRate.value=r.f;s.connect(out);s.onended=()=>{h.done=true;cur.delete(s)};s.start();cur.add(s);return h}
  const syn=window.speechSynthesis;let VO=null;const findV=()=>{VO=syn?.getVoices?.().find(v=>/^(he|iw)/i.test(v.lang))||null};if(syn){findV();syn.addEventListener?.('voiceschanged',findV)}
  function device(x,vox){if(!VO)return null;const V=VOX[vox]||VOX.man,u=new SpeechSynthesisUtterance(x),h={done:false,u};u.voice=VO;u.lang=VO.lang;u.rate=.92*V[3];u.pitch=V[4];u.raw=true;u.onend=u.onerror=()=>{h.done=true};syn.speak(u);return h}
  return{set host(h){host=h},prep,play,device,get(x,vox,l){return buf.get(keyOf(x,vox,l))},drop(id){for(const k of buf.keys())if(k.startsWith('r|'+id+'|'))buf.delete(k)},
    stop(){cur.forEach(s=>{try{s.onended=null;s.stop()}catch(e){}});cur.clear();try{syn?.cancel()}catch(e){}if(ctx&&ctx.state==='suspended')ctx.resume()},
    pause(p){if(ctx)p?ctx.suspend():ctx.resume();try{p?syn?.pause():syn?.resume()}catch(e){}},wake(){const c=C();if(c&&c.state==='suspended')c.resume()},
    tap(){const c=C();if(!c||!c.createMediaStreamDestination)return null;const d=c.createMediaStreamDestination();out.connect(d);return{stream:d.stream,off(){try{out.disconnect(d)}catch(e){}}}},
    get hasDevice(){return!!VO},get limited(){return limited},honk(){const c=C();if(!c)return;[330,415].forEach(q=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.07,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.6);o.connect(g).connect(out);o.start();o.stop(c.currentTime+.6)})}}})();
