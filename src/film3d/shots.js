// node shots.js <out dir> [film scene] : plays every scene headless; T=duration; saves frames
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const out=process.argv[2],only=process.argv[3]!=null?[+process.argv[3],+(process.argv[4]??-1)]:null,FR=(process.env.FR||'.22,.55,.9').split(',').map(Number),W=+(process.env.W||400),H=Math.round(W*.65);
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));
const root=path.resolve(__dirname,'../..');fs.writeFileSync('/tmp/f3.html','<meta charset=utf8><style>@font-face{font-family:Fredoka;src:url(file:///home/claude/studio/fonts/fredoka.ttf);font-weight:300 700}body{margin:0;font-family:Fredoka}#b{position:relative;width:'+W+'px;height:'+H+'px;overflow:hidden}canvas{display:block;width:100%;height:100%}.f3-bub{position:absolute;inset:0}.f3-b{position:absolute;background:#fff;color:#16214F;border-radius:18px;padding:6px 12px;font-weight:700;font-size:'+W*.045+'px;direction:rtl}</style><div id=b></div><script src="file://'+root+'/three.min.js"></script><script src="file://'+root+'/film3d.js"></script>');
await p.goto('file:///tmp/f3.html#film3keep');
const n=await p.evaluate(()=>Film3D.films.map(f=>f.length));
for(let f=0;f<n.length;f++)for(let s=0;s<n[f];s++){if(only&&(only[0]!==f||(only[1]>=0&&only[1]!==s)))continue;
 const T=await p.evaluate(([f,s])=>{Film3D.hold(true);Film3D.mount(document.getElementById('b'),{film:f,scene:s,restart:1});const D=Film3D.Dir;let t=0;try{while(D.playing&&t<60){D.tick(1/30);t+=1/30}}catch(e){return 'ERR '+f+','+s+' '+e.stack}return t},[f,s]);
 if(typeof T==='string'){console.log(T);continue}console.log(f,s,T.toFixed(1)+'s');
 await p.evaluate(([f,s])=>Film3D.mount(document.getElementById('b'),{film:f,scene:s,restart:1}),[f,s]);let at=0;
 for(let k=0;k<FR.length;k++){const to=Math.round(T*FR[k]*30);await p.evaluate(n=>{const D=Film3D.Dir;for(let i=0;i<n;i++)D.tick(1/30);D.render()},to-at);at=to;await p.screenshot({path:`${out}/f${f}_${s}_${k}.png`})}}
await b.close()})();
