/* מסיפור כתוב לתסריט: מזהה מי, איפה, מתי, מה עשו ומה הרגישו, רק מתוך המאגר */
const canV=p=>PLACES[p].out&&!['yard','field','play'].includes(p);
const bareW=w=>w.replace(/[\u0591-\u05C7]/g,'').replace(/[^\u05D0-\u05EA]/g,'');
const preW=w=>{const o=[w];let s=w;while(s.length>2&&'והבלמכש'.includes(s[0])){s=s.slice(1);o.push(s)}return o};
const hitW=(w,name)=>{const n=name.split(' ').map(bareW),k=n[0].replace(/^ה/,'');return preW(w).some(q=>q===n[0]||(k.length>2&&q===k))};
const BOYN='דוד יונתן אברהם שמואל אהרן שמעון יצחק ברל מוטי שלמה אריה אלי רפי רפאל גדי אורי יהודה לוי בני אבי מאיר צבי ישראל נחום עמוס ברוך עקיבא הלל יואל זלמן אשר יוסף אליהו ראובן בנימין שלום גבריאל אפרים יאיר איתן'.split(' ');
const GROWN={הדוור:'postman',הנהג:'driver',הנגר:'carpenter',השומר:'police',השכן:'dod',דודו:'dod',אביו:'aba',סבו:'saba',המוכר:'seller',האופה:'baker',הנחתום:'baker',הסנדלר:'carpenter',השען:'zaken',הזקן:'zaken',ילד:'shmuli',אחיו:'chaim',חבר:'chaim',חברו:'chaim',גור:'dog',הגור:'dog',עיזים:'goat',העיזים:'goat',פרות:'cow',כבשים:'sheep',חתולה:'cat',הקטר:'train',רועה:'shepherd',הרועה:'shepherd'};
const PL={הלכו:'הלך',הולכים:'הולך',רצו:'',רצים:'רץ',ישבו:'ישב',יושבים:'יושב',נכנסו:'נכנס',הגיעו:'הגיע',באו:'בא',חזרו:'חזר',יצאו:'יצא',קפצו:'קפץ',רקדו:'רקד',שרו:'שר',אכלו:'אכל',שתו:'שתה',בנו:'בנה',תיקנו:'תיקן',ראו:'ראה',הסתכלו:'הסתכל',צחקו:'צחק',בכו:'בכה',מצאו:'מצא',חיפשו:'חיפש',נתנו:'נתן',הביאו:'הביא',לקחו:'לקח',מחאו:'מחא',טיפסו:'טיפס',שתלו:'שתל',ישנו:'ישן',עמדו:'עמד',נופפו:'נופף',חיבקו:'חיבק',כתבו:'כתב',קראו:'קרא',התפללו:'התפלל',נסעו:'נסע',שיחקו:'שיחק',משחקים:'משחק',ירדו:'ירד',שמחים:'שמח',שמחו:'שמח',שיחק:'קפץ',משחק:'קפץ',תפס:'הרים',החזיק:'הרים',דפק:'דופק',בחר:'לקח',הגיש:'נתן',הושיט:'נתן',ניגש:'הלך',צעד:'הלך',מיהר:'רץ',נבהל:'מפחד',פחד:'מפחד',נבהלו:'מפחד',דאג:'מודאג',דואג:'מודאג',הופתע:'מופתע',כעס:'כועס',התבייש:'מתבייש',התאכזב:'עצוב',נעצב:'עצוב',התעייף:'עייף',נרגע:'רגוע',חייך:'צחק',בנתה:'בנה'};
const sents=t=>{const o=[];let c='',q=false;for(const ch of t.replace(/\r/g,'')){if('"״”“'.includes(ch))q=!q;if(ch==='\n'){if(c.trim())o.push(c.trim());c='';q=false;continue}c+=ch;if(!q&&'.!?'.includes(ch)){if(c.trim())o.push(c.trim());c=''}else if(!q&&'"״”'.includes(ch)&&/[.!?]["״”]$/.test(c)){o.push(c.trim());c=''}}if(c.trim())o.push(c.trim());return o.filter(x=>/[א-ת]/.test(x)&&!/^["״”.!?]+$/.test(x))};
function Script(film,free){
  const MAX=8,has=id=>film.cast.some(c=>c.id===id),add=(id,n)=>{if(has(id))return id;if(film.cast.length>=MAX)return null;film.cast.push({id,n:n||CHARS[id].n,v:voxOf(id)});return id};
  const kids=['yossi','dani','moshe','yaakov','menachem','natan','chaim','shmuli'];let last=null;
  /* מילה -> דמות. שם פרטי שאינו במאגר מקבל ילד פנוי מהמאגר */
  const who=(w,next)=>{const c=film.cast.find(c=>preW(w).some(q=>q===bareW(c.n))||hitW(w,c.n));if(c)return c.id;
    for(const q of preW(w).slice(0,3)){if(GROWN[q])return add(GROWN[q],q.startsWith('ה')||['אביו','סבו','דודו','אחיו','חברו'].includes(q)?undefined:undefined)}
    const k=Object.entries(CHARS).find(([id,d])=>(!d.np||free&&!['ספר','צבע','שומר','מלח','מנקה'].includes(d.n))&&(preW(w).slice(0,3).includes(bareW(d.n))||(d.n[0]==='ה'&&d.n.length>3&&preW(w).slice(0,3).includes(bareW(d.n).slice(1)))));if(k){if(k[0]==='natan'&&last&&!/^(הלך|ישב|רץ|אמר|היה|קם|בא|ראה)/.test(next||''))return null;return add(k[0])}
    const b=BOYN.find(n=>w===n||w==='ו'+n||w==='ל'+n||w==='של'+n);if(b){const free=kids.find(i=>!has(i));return free?add(free,b):null}return null};
  const verbOf=(w,c)=>{const kd=CHARS[c]?.k||'p',f=[w];if(/^[וש]/.test(w)&&w.length>2)f.push(w.slice(1));if(/^(וש|כש)/.test(w)&&w.length>3)f.push(w.slice(2));for(let q of f){q=PL[q]??q;for(const[a,d]of Object.entries(ACTS))if(d.k.includes(kd)&&d.w.split(' ').includes(q)&&q!=='שם')return a}return null};
  const emoOf=w=>{for(const q0 of preW(w)){const q=PL[q0]??q0;const e=Object.entries(EMO).find(([,n])=>n===q);if(e)return e[0]}return''};
  function line(s,pt){const out=[];let txt=s,x='',m='say',sp=null;
    const A=txt.match(/^(.*?)\s*[,:]?\s*["״“„]([^"״”]+)["״”]\s*,?\s*(.*)$/),B=!A&&txt.match(/^(.*?\s?(?:אומר|אמר|אמרו|צעק|שאל|קרא|ענה|לחש|חשב|חושב|צועק|שואל|עונה)[^:]{0,24}):\s*(.+)$/);
    if(A){x=A[2];txt=A[1]+' '+A[3]}else if(B){x=B[2];txt=B[1]}if(x){m=/חשב|חושב|אמר לעצמו|היה אומר לעצמו/.test(txt)?'think':'say';x=x.trim().replace(/,$/,'')}
    const ws=txt.split(/\s+/).map(bareW).filter(Boolean);let subj=null,acts=[],cur=null,emo='';const seen=[];
    ws.forEach((w,i)=>{const pv=ws[i-1]||'',id=who(w,ws[i+1]);
      if(id){seen.push(id);const obj=/^(את|אל|עם|על|ליד|אצל|של|לידו)$/.test(pv)||(w[0]==='ל'&&!bareW(CHARS[id].n).startsWith('ל')&&!film.cast.some(c=>bareW(c.n)===w));if(obj&&cur){cur.who=id;return}if(!subj||!cur){subj=id;if(cur&&!cur.c)cur.c=id;else if(cur&&cur.auto){cur.c=id;cur.auto=0}}else if(cur&&cur.i===i-1&&cur.auto){cur.c=id;cur.auto=0;subj=id}else if(!/^ו/.test(w))cur.who=cur.who||id;else subj=subj||id;return}
      const e=emoOf(w);if(e){if(cur)cur.e=e;else emo=e;return}
      const v=pv!=='לא'&&!(x&&/^(קרא|קורא)$/.test(w))?verbOf(w,subj||last||film.cast[0]?.id):null;if(v){cur={a:v,c:subj||last,auto:!subj,i};acts.push(cur);return}
      const it=Object.entries(ITEMS).find(([,n])=>hitW(w,n)),sp0=Object.entries(PLACES[pt.p].spots).find(([,q])=>hitW(w,q.n)||(q.al||[]).some(n=>hitW(w,n)));if(cur){if(it&&!cur.it)cur.it=it[0];if(sp0&&!cur.sp)cur.sp=sp0[0]}});
    subj=subj||last;
    for(const q of acts.slice(0,3)){const c=q.c||subj||film.cast[0]?.id;if(!c||!CHARS[c])continue;if(CHARS[c].k==='v'&&!canV(pt.p))continue;let a=q.a;const l=L(c,a,'',q.e||emo);const T=ACTS[a].t;
      if(T==='give'){l.t=q.who||film.cast.find(z=>z.id!==c&&CHARS[z.id].k!=='v')?.id||'';l.i=q.it||'gift';if(!l.t)l.a=a='pick',l.t=l.i}
      else if(T==='item')l.t=q.it||'key';else if(T==='pick'){l.t=q.it||(q.who&&CHARS[q.who].k==='a'?q.who:'');if(!l.t){l.a='stand'}}
      else if(T==='who'){l.t=q.who||'';if(!l.t)l.a='stand'}else if(T==='climb')l.t='tree';else if(T==='sit')l.t=q.sp&&PLACES[pt.p].spots[q.sp].s?q.sp:Object.entries(PLACES[pt.p].spots).find(([,z])=>z.s)?.[0]||'floor';
      else if(T){l.t=q.sp||q.who||'';if(!l.t){if(a==='go')l.a='enter';else if(a==='run'||a==='look'||a==='point'||a==='hide')l.t=Object.keys(PLACES[pt.p].spots)[0];else l.a='stand'}}
      if(l.t===c){l.a='stand';l.t=''}if(l.a==='climb'&&!PLACES[pt.p].spots.tree)l.a='jump',l.t='';out.push(l)}
    if(x){const c=subj||film.cast.find(z=>CHARS[z.id].k==='p')?.id;const t=out.length&&out[out.length-1].c===c?out[out.length-1]:null;if(c){if(t)t.x=x,t.m=m;else out.push(L(c,CHARS[c].k==='v'?'stop':'stand','',emo,m,x))}}
    else if(!out.length&&subj&&seen.length)out.push(L(subj,CHARS[subj].k==='v'?'stop':(CHARS[subj].k==='a'?'look':'stand'),CHARS[subj].k==='a'?Object.keys(PLACES[pt.p].spots)[0]:'',emo));
    else if(!out.length&&emo&&last)out.push(L(last,'stand','',emo));
    if(subj)last=subj;const hs=t=>/[א-ת]/.test(t||'');if(A){const a=A[1].trim(),z=A[3].trim().replace(/^[,.\s]+/,'');return[...(hs(a)&&a.split(/\s+/).length>2?[N(a.replace(/[,:]*$/,':'))]:[]),...out,...(hs(z)&&z.split(/\s+/).length>3?[N(z)]:[])]}if(B)return txt.split(/\s+/).length<4?out:[N(txt.trim()+':'),...out];return[N(s),...out]}
  const place=t=>{const ws=t.split(/\s+/).map(bareW);if(/מעיין|שמורה|הסלעים/.test(t))return'forest';if(/בית הספר|לכיתה|בכיתה|הכיתה|בשיעור/.test(t))return/דרך לבית הספר|ליד בית הספר/.test(t)?'schoolst':'school';if(/בית הכנסת/.test(t))return'shul';if(/בית המדרש|ישיבה/.test(t))return'beit';if(/מטבח|הביתה|בבית|בחדר|במיטה|בסלון|בעליית/.test(t))return'home';if(/חנות|מכולת|שוק|מאפייה|מדף/.test(t))return'shop';if(/סוכה/.test(t))return'yard';if(/שדה|חווה|מטע|כרם|ערוגה|זרעים/.test(t))return'field';if(/(^|[^א-ת])(ו?(ה|ב|ל|מה)?הר|[והבלמכש]{0,2}(?:יער|מערה|מחנה))(?![א-ת])/.test(t))return'forest';if(/(^|[^א-ת])(ו?(ה|ב|ל|מה|שב|של)?ים|[והבלמכש]{0,2}חוף|[והבלמכש]{0,2}(?:סירה|דייג|גלים))(?![א-ת])/.test(t))return'sea';if(/תחנה|אוטובוס|רחוב|כביש|שכונה|מכונית|לעיר/.test(t))return'street';if(/משחקים|נדנדה|מגלשה|מגרש/.test(t))return'play';if(/(^|[^א-ת])[והבלמכש]{0,2}(גינה|חצר|עץ|העצים|פארק)(?![א-ת])/.test(t))return'garden';return''};
  const time=t=>/גשם|סערה/.test(t)?'rain':/עננים|מעונן/.test(t)?'cloudy':/לילה|חצות/.test(t)?'night':/ערב/.test(t)&&!/ערב שבת/.test(t)?'evening':/צהריים/.test(t)?'noon':/בוקר|שחר|זריחה/.test(t)?'morning':'';
  const mood=t=>/שמח|צחק|חייך|תודה|הצליח/.test(t)?'happy':/עצוב|בכה|דמעות|נאנח|התאכזב/.test(t)?'sad':/פחד|נבהל|רעד/.test(t)?'scared':/דאג|חיפש|אבד|לא מצא|שבור|נשבר/.test(t)?'worried':/כעס/.test(t)?'angry':'';
  return{line,place,time,mood,add,
    scene(text,pt){const r=[];for(const s of sents(text))r.push(...line(s,pt));return r},
    set last(v){last=v}}}
/* סיפור שלם -> סצנות. groups: רשימות משפטים, סצנה לכל רשימה */
function fromText(title,groups){const film={v:3,t:title,cast:[],nv:'happy',cc:1,parts:[]};let p='garden',t='noon';const all=groups.flat().join(' ');const S=Script(film);p=S.place(groups[0].join(' ')+' ')||S.place(all+' ')||'garden';
  groups.forEach((g,i)=>{const tx=g.join(' ')+' ';p=S.place(tx)||p;t=S.time(tx)||(t==='rain'?'noon':t);const pt={p,t,e:S.mood(tx)||(i?'calm':'calm'),l:[],txt:g.join(' ')};pt.l=S.scene(tx,pt);film.parts.push(pt)});
  if(!film.cast.length)film.cast.push({id:'yossi',n:CHARS.yossi.n,v:'kid'});return film}
const splitStory=ss=>{const n=ss.length,k=Math.max(3,Math.min(5,Math.round(n/2)));const g=Array.from({length:Math.min(k,n)},()=>[]);ss.forEach((s,i)=>g[Math.min(g.length-1,Math.floor(i*g.length/n))].push(s));return g};
const actsIn=f=>f.parts.reduce((a,p)=>a+p.l.filter(l=>l.c!=='_n').length,0);
