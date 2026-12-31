import re
s=open('new.html').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(a[:80],c); s=s.replace(a,b)
rep('<!doctype html><html><head>', "<!doctype html><html lang=\"he\" dir=\"rtl\"><head><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' data: blob: https://*.supabase.co; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-src 'self' blob: data: https://docs.google.com https://drive.google.com https://*.supabase.co https://view.officeapps.live.com https://www.youtube-nocookie.com https://www.youtube.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests\"><meta name=\"referrer\" content=\"strict-origin-when-cross-origin\">")
cfg='''<script>
/* =====================================================================
   הגדרות החיבור ל־Supabase: ממלאים את שתי השורות הראשונות
   (Supabase ← Project Settings ← API)
   ===================================================================== */
window.SB_CFG = {
  url: "https://YOUR-PROJECT.supabase.co",   // SUPABASE_URL  (Project URL)
  anon: "YOUR-ANON-KEY",                      // SUPABASE_ANON_KEY  (anon public key)
  admin: "yz28092000@gmail.com"               // המייל של המנהל: רק הוא רואה את לוח הניהול
};
</script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js" integrity="sha384-0w2KAL2YHP6wKOkUDzkCDGgVvfmHnj02DHeQ6XcHOgTfFsGyonKOpShMH1x6nk9o" crossorigin="anonymous"></script>
'''
rep('<script type="application/json" id="claude-artifacts-manifest">{"permissions": []}</script>\n', cfg)
sb=open('supabase/sb.js').read()+'\n'+open('supabase/sb2.js').read()+'\n'+open('supabase/sb3.js').read()+'\n'+open('supabase/sb4.js').read()+'\n'+open('supabase/sb5.js').read()+'\n'+open('supabase/sb6.js').read()+'\n'+open('supabase/sb7.js').read()+'\n'+open('supabase/sb8.js').read()+'\n'+open('supabase/sb10.js').read()+'\n'+open('supabase/sb9.js').read()+'\n'+open('supabase/sb11.js').read()+'\n'+open('supabase/sb12.js').read()+'\n'+open('supabase/sb13.js').read()+'\n'+open('supabase/sb14.js').read()+'\n'+open('supabase/sb15.js').read()+'\n'+open('supabase/sb16.js').read()
rep('\nstart();\n</script>', '\n'+sb+'\nif (window.SB_CFG) sbStart(); else start();\n</script>')
# routing
rep('function render(keepScroll) {\n', '''function render(keepScroll) {
  if (window.SB_CFG && V.view !== "load" && !(typeof DEMO !== "undefined" && DEMO.on)) {
    if (!SB.on && SB.wait && V.view !== "sbfb") V.view = "sbwait";
    else if (!SB.on && ["sbauth", "sbfb", "door", "front", "slogin", "role"].indexOf(V.view) < 0 && !frOn() && !RM.on) V.view = "sbauth";
    else if (SB.on && V.view === "sbauth") V.view = "role";
    if (V.view === "admin") V.view = SB.admin ? "sbadmin" : "role";
    if (V.view === "sbadmin" && !SB.admin) V.view = "role";
    if (V.view === "sbmsg" && (!SB.on || SB.ro)) V.view = "role";
    sbFootLogos(); try { sbTrack(V.view); } catch (e) {}
    if (SB.ro && V.view !== "stats" && V.view !== "wstats") { sbViewEnd(); return; }
  }
''')
rep('var NOCUR = { load: 1,', 'var NOCUR = { sbauth: 1, sbwait: 1, sbadmin: 1, sbmsg: 1, sbfb: 1, load: 1,')
rep('if (ROLE === "teacher" && V.view !== "tdash" && V.view !== "plan" && V.view !== "group" && V.view !== "stats"', 'if (ROLE === "teacher" && V.view !== "sbadmin" && V.view !== "sbmsg" && V.view !== "sbfb" && V.view !== "tdash" && V.view !== "plan" && V.view !== "group" && V.view !== "stats"')
rep('add("מסך", "הודעות", "", "הודעות צוות", function () { curId = null; SEC = null; TD.tab = "msg"; go("tdash"); });', 'add("מסך", "הודעות", "כתיבה למנהל האתר ותשובות", "הודעות צוות מנהל", function () { sbMsgOpen(); }); add("מסך", "המוסדות שלי", "הצטרפות למוסד", "מוסד ישיבה בית ספר צוות", function () { meTab("inst"); });')
rep('  else if (v === "films") renderFilms();', '  else if (v === "films") renderFilms();\n  else if (v === "sbauth") renderSbAuth();\n  else if (v === "sbadmin") renderSbAdmin();\n  else if (v === "sbmsg") renderSbMsg();\n  else if (v === "sbfb") renderSbFb();\n  else if (v === "sbwait") renderSbWait();')
rep('function gateOn() { return CFG.reqReg', 'function gateOn() { if (window.SB_CFG) return false; return CFG.reqReg')
rep('function isRegistered() { return ', 'function isRegistered() { if (window.SB_CFG && SB.on) return true; return ')
# header
rep('''  var h = '<div class="brand"><span class="slm-badge">' + slmLogo("h")''', '''  if (window.SB_CFG && SB.ro) {
    $("hdr").innerHTML = '<div class="brand"><span class="slm-badge">' + slmLogo("h") + '</span><span class="org-badge">' + orgLogo("org-h") + '</span></div><div class="sbro"><span>לוח ניהול · צפייה בלבד בנתוני <b>' + esc(SB.roWho || "") + '</b></span><button class="btn sm" id="sbroback">‹ חזרה ללוח הניהול</button></div>';
    $("sbroback").addEventListener("click", sbViewEnd); return;
  }
  var h = '<div class="brand"><span class="slm-badge">' + slmLogo("h")''')
rep('''  $("hdr").innerHTML = h;
  var br = $("hdr").querySelector(".brand");''', '''  if (window.SB_CFG && SB.on) h += '<div class="sbbar"><span class="sbme" dir="auto" title="' + esc(SB.user.email || "") + '">' + esc(String(sbName() || "").trim().split(/\\s+/)[0]) + (SB.admin ? '' : '<span class="mbadge" id="sbmb" title="הודעות חדשות"' + (SB.unread ? '' : ' hidden') + '>' + (SB.unread || '') + '</span>') + '</span><span id="sbst" class="sbst ' + SB.st + '">' + (SB.st === "saving" ? "שומר…" : (SB.st === "err" ? "השמירה נכשלה, מנסה שוב" : "נשמר ✓")) + '</span>' + (SB.admin ? '<button class="btn sm" id="sbadm">לוח ניהול <span class="mbadge" id="sbadmb"' + ((SB.pendN || 0) + (SB.unread || 0) ? '' : ' hidden') + '>' + ((SB.pendN || 0) + (SB.unread || 0) || '') + '</span></button>' : '') + '<button class="btn sm quiet" id="sbout">התנתקות</button></div>';
  $("hdr").innerHTML = h;
  if ($("sbout")) $("sbout").addEventListener("click", sbLogout);
  if ($("sbadm")) $("sbadm").addEventListener("click", function () { SB.adm = null; go("sbadmin"); });
  var br = $("hdr").querySelector(".brand");''')
# role screen and teacher login go straight to the account's own dashboard
rep('''  $("rtea").addEventListener("click", function () { TL.mode = "in"; TL.msg = ""; go("tlogin"); });
  $("rstu").addEventListener("click", function () { SL.step = "code"; SL.msg = ""; go("slogin"); });''', '''  $("rtea").addEventListener("click", function () { if (window.SB_CFG && SB.on) { teacherIn(sbTeacher()); return; } TL.mode = "in"; TL.msg = ""; go("tlogin"); });
  $("rstu").addEventListener("click", function () { if (window.SB_CFG && SB.on) { var t = sbTeacher(); SL.t = t; SL.step = "sec"; SL.msg = ""; ROLE = null; tSession(null); classLoad(t.id, function () { go("slogin"); }); return; } SL.step = "code"; SL.msg = ""; go("slogin"); });''')
rep('function renderTLogin() {\n', 'function renderTLogin() {\n  if (window.SB_CFG && SB.on) { teacherIn(sbTeacher()); return; }\n')
rep('''var tabs = [["stu", "התלמידים שלי"], ["grp", "שיעור קבוצתי"], ["att", "יומן נוכחות"], ["msg", "הודעות"], ["asm", "הערכות"], ["code", "כניסת תלמידים"], ["acc", "החשבון שלי"]];''', '''var tabs = [["stu", "התלמידים שלי"], ["grp", "שיעור קבוצתי"], ["att", "יומן נוכחות"], ["msg", "הודעות"], ["asm", "הערכות"], ["code", "כניסת תלמידים"], ["acc", "החשבון שלי"]].filter(function (x) { return !(window.SB_CFG && (x[0] === "msg" || x[0] === "acc")); });''')
css='''/* supabase accounts */
.sbme { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }
.sbdelbox { border: 2px solid #e0a4a4; background: #fff6f6; border-radius: 14px; padding: 12px 16px; margin: 6px 0; } .sbdelbox h3 { margin: 0 0 6px; color: #9b1c1c; }
.btn.sbdanger { background: #b42318; color: #fff; border-color: #b42318; } .btn.sbdanger:disabled { opacity: .45; }
.sbauth { max-width: 460px; margin: 18px auto; display: grid; gap: 10px; }
.sbauth h1 { margin: 4px 0 0; font-size: 1.7rem; }
.sbauth-logos { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.sbauth-logos .slm { width: 210px; height: auto; } .sbauth-logos img { height: 56px; }
.sbauth form { display: grid; gap: 10px; }
.sbmsg { margin: 0; min-height: 1.4em; } .sberr { color: #b42318; font-weight: 700; } .sbok { color: #1e7b3a; font-weight: 700; }
.sbsw { margin: 0; }
.sbbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: .9rem; }
.sbme { background: rgba(255,255,255,.9); color: #222d50; border-radius: 999px; padding: 4px 12px; font-weight: 700; }
.sbst { color: #fff; font-size: .85rem; } .sbst.err { color: #ffe3de; font-weight: 700; }
.sbbar .btn { background: rgba(255,255,255,.92); color: #222d50; }
.sbro { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; background: #fff6d6; color: #5a3a00; border-radius: 14px; padding: 8px 14px; }
.sbtiles { margin: 12px 0; }
tr.sbsel > td { background: #f3f5fc; }
.sbbar .mbadge { margin-inline-start: 4px; }
.sbthread { max-height: 420px; overflow-y: auto; display: grid; gap: 6px; padding: 14px 12px; align-content: start; background: #ffffff; border: 1px solid #e3e3e3; border-radius: 16px; color: #000; }
.sbthread-big { max-height: min(60vh, 560px); min-height: 220px; }
.sbm-empty { color: #555; text-align: center; margin: 30px 0; }
.sbm-day { text-align: center; margin: 8px 0 2px; } .sbm-day span { display: inline-block; background: #f2f2f2; color: #333; font-size: .78rem; border-radius: 99px; padding: 2px 10px; }
.sbm { position: relative; border-radius: 18px; padding: 8px 13px 6px; max-width: min(80%, 520px); color: #000; font-size: 1rem; line-height: 1.5; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
.sbm-me { background: #dcf8c6; justify-self: end; border-bottom-left-radius: 5px; } .sbm-they { background: #f0f0f0; justify-self: start; border-bottom-right-radius: 5px; }
.sbm-who { font-size: .78rem; font-weight: 700; color: #333; margin-bottom: 1px; } .sbm-t { white-space: pre-wrap; overflow-wrap: anywhere; color: #000; }
.sbm-f { font-size: .72rem; color: #666; text-align: end; margin-top: 2px; } .sbm-f .linkbtn { font-size: .72rem; color: #888; }
.sbm-tick { color: #888; letter-spacing: -2px; } .sbm-tick.r { color: #34b7f1; }
.sbm-aud { display: flex; align-items: center; gap: 6px; } .sbm-aud audio { width: 250px; max-width: 100%; height: 40px; } .sbm-mic { font-size: 1.1rem; }
.sbm-f .linkbtn.armed { color: #b3261e; font-weight: 700; }
.sbm-lock { font-size: .7rem; } .sbm-dur { font-size: .8rem; color: #333; font-weight: 700; } .sbm-open { font-size: .68rem; color: #8a5a00; } .sbm-x { color: #555; font-style: italic; }
.sbe2e { display: inline-block; background: #e8f5e9; color: #1b5e20; border-radius: 99px; padding: 1px 10px; font-weight: 700; font-size: .8rem; }
.e2egate { max-width: 520px; margin: 10px auto; display: flex; flex-direction: column; gap: 10px; color: #000; }
.e2egate .e2eh { display: flex; align-items: center; gap: 10px; color: #1b5e20; } .e2egate h2 { margin: 0; color: #000; } .e2egate p { margin: 0; line-height: 1.6; }
.sbtool { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 0; background: transparent; color: #555; font-size: 1.35rem; display: grid; place-items: center; cursor: pointer; }
.sbtool:hover { background: #f1f1f1; } .sbtool:focus-visible { outline: 3px solid #ffb800; outline-offset: 1px; } .sbtool:disabled { opacity: .4; }
.sbemop { display: grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap: 2px; margin-top: 6px; padding: 8px; background: #fff; border: 1px solid #ddd; border-radius: 16px; max-height: 190px; overflow: auto; }
.sbemop button { border: 0; background: transparent; font-size: 1.4rem; height: 44px; border-radius: 10px; cursor: pointer; } .sbemop button:hover, .sbemop button:focus-visible { background: #eff2fb; outline: none; }
.sbrec { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 6px; padding: 8px 14px; background: #fff3f2; border: 1px solid #f3c4c0; border-radius: 16px; color: #000; font-weight: 700; }
.sbrecdot { width: 12px; height: 12px; border-radius: 50%; background: #d93025; animation: sbpulse 1s infinite; } .sbrec span[role=timer] { flex: 1; min-width: 120px; }
@keyframes sbpulse { 50% { opacity: .25; } }
@media (prefers-reduced-motion: reduce) { .sbrecdot { animation: none; } }
.sbsend.sbrecing textarea { opacity: .5; }
.sbsend { display: flex; align-items: flex-end; gap: 8px; margin-top: 10px; background: #fff; border: 1px solid #ddd; border-radius: 26px; padding: 6px 6px 6px 8px; }
.sbsend textarea { flex: 1; min-width: 0; border: 0; outline: 0; resize: none; background: transparent; color: #000; font: inherit; font-size: 1rem; line-height: 1.45; padding: 8px 10px; max-height: 160px; }
.sbsend:focus-within { border-color: #7b93e0; box-shadow: 0 0 0 3px rgba(106,79,214,.15); }
.sbsendbtn { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 0; background: #25a244; color: #fff; display: grid; place-items: center; cursor: pointer; }
.sbsendbtn:disabled { opacity: .5; } .sbsendbtn:focus-visible { outline: 3px solid #ffb800; outline-offset: 2px; }
.sbsendnote { margin: 4px 6px 0; min-height: 1em; }
.vh { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sbmform { display: grid; gap: 8px; margin-top: 10px; } .sbmform textarea { width: 100%; }
.sbmgrid { display: grid; grid-template-columns: minmax(220px, 1fr) 2fr; gap: 12px; }
.sbmgrid > * { min-width: 0; }
.sbmrows { display: grid; gap: 6px; max-height: 480px; overflow-y: auto; align-content: start; }
.sf-links { display: none !important; }
.org-badge:empty { display: none !important; }
.sbagree { display: flex; gap: 8px; align-items: flex-start; font-size: .95rem; line-height: 1.5; cursor: pointer; }
.sbagree input { width: 20px; height: 20px; margin-top: 3px; flex: none; }
.sblegal { margin: 0; text-align: center; }
.sffb { font: inherit; color: inherit; text-decoration: underline; }
.sbfb { max-width: 720px; margin: 18px auto; } .sbfb h1 { margin: 0 0 4px; font-size: 1.7rem; }
.sbfb form { display: grid; gap: 12px; }
.sbfbgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; } .sbfbgrid > * { min-width: 0; }
@media (max-width: 560px) { .sbfbgrid { grid-template-columns: 1fr; } }
.sbrate { border: 0; padding: 0; margin: 0; } .sbrate legend { font-weight: 700; margin-bottom: 8px; padding: 0; }
.sbfaces { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; }
.sbfacebtn { flex: 1 1 0; min-width: 62px; display: grid; justify-items: center; gap: 4px; padding: 8px 4px; border: 2px solid #dde2f3; border-radius: 16px; background: #fff; cursor: pointer; font: inherit; font-size: .85rem; color: #222d50; transition: transform .15s; }
.sbfacebtn .sbface { filter: grayscale(.55); opacity: .75; transition: filter .15s, opacity .15s; }
.sbfacebtn:hover .sbface, .sbfacebtn.on .sbface { filter: none; opacity: 1; }
.sbfacebtn.on { border-color: #3f61d1; background: #f3f5fc; transform: translateY(-2px); font-weight: 700; }
.sbfbsum { display: flex; flex-wrap: wrap; gap: 18px 30px; align-items: center; margin-top: 12px; }
.sbfbavg { display: flex; gap: 12px; align-items: center; } .sbfbavg b { font-size: 2rem; }
.sbfbbars { display: grid; gap: 6px; flex: 1 1 260px; min-width: 0; }
.sbfbbar { display: grid; grid-template-columns: 24px 1fr 28px; gap: 8px; align-items: center; }
.sbfbtrack { height: 12px; background: #eaedf8; border-radius: 99px; overflow: hidden; } .sbfbtrack > span { display: block; height: 100%; border-radius: 99px; min-width: 2px; }
.sbfbfilter { margin-bottom: 10px; }
.sbfblist { display: grid; gap: 14px; background: #fff; border: 1px solid #e3e3e3; border-radius: 16px; padding: 14px 12px; color: #000; }
.sbfbitem { display: grid; gap: 4px; justify-items: start; }
.sbfbhead { font-size: .85rem; color: #222; } .sbfbbub { max-width: min(92%, 620px); } .sbfbrate { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: .9rem; margin-bottom: 2px; }
.sbfbact { margin-top: 2px; }
.sbfbitem.done .sbfbbub { opacity: .65; }
.sbfbface { display: grid; justify-items: center; align-content: start; gap: 2px; text-align: center; }
.sbfbbody { white-space: pre-wrap; overflow-wrap: anywhere; margin: 6px 0; }
.sbumine { display: inline-flex; gap: 6px; align-items: center; font-size: .9rem; }
.sbugrid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .sbugrid > * { min-width: 0; } .sbugrid > .card { display: block; }
@media (max-width: 760px) { .sbugrid { grid-template-columns: 1fr; } }
.sbtiles2 { margin: 0; }
.sbubars { display: grid; gap: 7px; }
.sbubar { display: grid; grid-template-columns: minmax(90px, 38%) 1fr auto auto; gap: 8px; align-items: center; font-size: .92rem; }
.sbulab { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sbutrack { height: 12px; background: #eaedf8; border-radius: 99px; overflow: hidden; } .sbutrack > span { display: block; height: 100%; background: #3f61d1; border-radius: 99px; }
.sbucols { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 3px; align-items: end; height: 170px; padding-top: 14px; overflow-x: auto; }
.sbucol { display: grid; grid-template-rows: 14px 1fr 18px; height: 100%; align-items: end; justify-items: center; min-width: 0; }
.sbucolv { font-size: .7rem; color: #565d75; } .sbucolb { width: 100%; max-width: 26px; background: #6f89dd; border-radius: 5px 5px 0 0; min-height: 0; align-self: end; }
.sbucoll { font-size: .7rem; color: #565d75; white-space: nowrap; }
.sbwel { text-align: center; } .sbwel h1 { font-size: clamp(1.8rem, 5vw, 2.6rem); margin: 6px 0 4px; }
.sbwel-lead { font-size: 1.12rem; line-height: 1.6; max-width: 34em; margin: 0 auto 18px; color: #384160; }
.sbwel-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 8px 0 16px; }
@media (max-width: 520px) { .sbwel-btns { grid-template-columns: 1fr; } }
.sbwel-btn { display: grid; gap: 4px; justify-items: center; padding: 20px 16px; border-radius: 20px; font: inherit; cursor: pointer; border: 2px solid transparent; transition: transform .12s; min-height: 96px; }
.sbwel-btn b { font-size: 1.5rem; } .sbwel-btn span { font-size: .95rem; }
.sbwel-btn.up { background: #ffd23f; color: #172656; box-shadow: 0 6px 0 #c99a00; } .sbwel-btn.in { background: #fff; color: #2949b1; border-color: #4f6fd6; box-shadow: 0 6px 0 #d2daf5; }
.sbwel-btn:hover { transform: translateY(-2px); } .sbwel-btn:focus-visible { outline: 3px solid #ffb800; outline-offset: 3px; }
.sbor { display: flex; align-items: center; gap: 10px; color: #656c85; font-size: .9rem; } .sbor::before, .sbor::after { content: ""; flex: 1; height: 1px; background: #dde2f3; }
.sbgoogle { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; background: #fff; border: 1.5px solid #d3d8ea; color: #1f1f1f; font-weight: 700; }
.sbgnote { margin: 0; text-align: center; }
.sbpend { border: 2px solid #ffb347; } .sbst2 { font-size: .8rem; border-radius: 99px; padding: 1px 8px; white-space: nowrap; } .sbst2.p { background: #ffe0b8; color: #7a3a00; } .sbst2.b { background: #ffd9d9; color: #8a1c1c; } .sbst2.a { background: #dff3e4; color: #1e6b37; }
.sbann-wrap { margin: 0 0 14px; } .sbann-wrap .hmsgs { margin-bottom: 12px; }
.sbann-row { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(260px, 46%); gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; }
.sbann-row.one { grid-auto-columns: 100%; }
.sbann-row { align-items: start; }
@media (max-width: 640px) { .sbann-row { grid-auto-columns: 88%; } }
.sbann-card { scroll-snap-align: start; background: #fff; color: #111; border-radius: 18px; overflow: hidden; box-shadow: 0 4px 16px rgba(60,40,140,.10); display: flex; flex-direction: column; min-width: 0; }
.sbann-row.one .sbann-card { flex-direction: row; } .sbann-row.one .sbann-media { width: 42%; flex: none; }
@media (max-width: 640px) { .sbann-row.one .sbann-card { flex-direction: column; } .sbann-row.one .sbann-media { width: 100%; } }
.sbann-media { position: relative; overflow: hidden; background: #f3f5fc; display: flex; align-items: center; justify-content: center; min-height: 140px; }
.sbann-media::before { content: ""; position: absolute; inset: -24px; background-image: var(--annbg); background-size: cover; background-position: center; filter: blur(22px) saturate(1.2); opacity: .55; }
.sbann-img { position: relative; display: block; width: auto; height: auto; max-width: 100%; max-height: 420px; object-fit: contain; margin: 0 auto; }
.sbann-row.one .sbann-img { max-height: 380px; }
.sbann-card.imgonly .sbann-media, .sbann-row.one .sbann-card.imgonly .sbann-media { width: 100%; flex: 1 1 auto; min-height: 220px; }
.sbann-card.imgonly .sbann-img, .sbann-row.one .sbann-card.imgonly .sbann-img { width: 100%; height: auto; max-height: min(72vh, 620px); object-fit: contain; }
.sbann-card.imgonly .sbann-media::before { inset: -40px; opacity: .85; }
/* the frame follows the size of the announcement image */
.sbann-card.imgonly { width: fit-content; max-width: 100%; justify-self: center; background: transparent; }
.sbann-card.imgonly .sbann-media, .sbann-row.one .sbann-card.imgonly .sbann-media { width: auto; min-height: 0; display: block; background: none; }
.sbann-card.imgonly .sbann-media::before { display: none; }
.sbann-card.imgonly .sbann-img, .sbann-row.one .sbann-card.imgonly .sbann-img { width: auto; max-width: min(1040px, calc(100vw - 32px)); height: auto; max-height: min(72vh, 620px); margin: 0; object-fit: initial; display: block; }
.sbann-row:not(.one) .sbann-card.imgonly .sbann-img { max-width: 100%; }
.sbann-row.one .sbann-card.imgonly .sbann-img { max-width: calc(min(1040px, 100vw - 32px) * min(var(--anns, 1), 1)); max-height: min(90vh, calc(min(72vh, 620px) * var(--anns, 1))); }
.sbprevd .sbann-row.one .sbann-card.imgonly .sbann-img { max-width: 100%; max-height: min(90vh, calc(420px * var(--anns, 1))); }
.sbprevm .sbann-row.one .sbann-card.imgonly .sbann-img { max-width: 100%; max-height: calc(360px * var(--anns, 1)); }
.subnote { background: #fff4d6; border: 2px solid #f0c64a; border-radius: 14px; padding: 10px 14px; margin: 0 0 12px; } .subnote.bad { background: #fde8e6; border-color: #e08a80; }
.subform { display: grid; gap: 10px; } .subform textarea { font: inherit; padding: 8px 10px; border-radius: 12px; border: 2px solid #e0e3ef; min-height: 64px; width: 100%; box-sizing: border-box; } .subgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; } .subgrid .field { margin: 0; }
.subsw { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; background: #f4f6fc; border-radius: 12px; padding: 10px 12px; }
.subfeat { border: 1px solid #e1e6f5; border-radius: 12px; padding: 8px 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 6px; } .subfeat legend { font-weight: 700; padding: 0 6px; }
.subedit { border: 2px solid #dee4f7; border-radius: 16px; padding: 12px 14px; margin: 10px 0; background: #fbfcfe; }
.subplans { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-top: 10px; }
.subplan, .subplanw { border: 2px solid #e1e6f5; border-radius: 16px; padding: 12px 14px; background: #fff; } .subplanw .subplan { border: 0; padding: 0; } .subplanw.off { opacity: .6; }
.subplan h3 { margin: 0 0 4px; } .subprice b { font-size: 1.5rem; color: #3f56a0; } .subplan ul { padding-inline-start: 18px; margin: 6px 0; }
.substat { padding: 2px 10px; border-radius: 999px; font-size: .85rem; font-weight: 700; background: #eef0f5; } .substat.s-active { background: #e3f6ec; color: #17603d; } .substat.s-trial { background: #e8f0ff; color: #2b4fa0; } .substat.s-expired, .substat.s-cancelled { background: #fde8e6; color: #9b231a; } .substat.s-paused { background: #fff3e0; color: #8a4b00; }
.demorow { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 6px; } .demorow input { flex: 1 1 140px; min-width: 0; } .demorow select { flex: 0 0 auto; }
#demobar { position: sticky; top: 0; z-index: 9000; display: flex; justify-content: center; align-items: center; gap: 12px; flex-wrap: wrap; background: #222d50; color: #fff; padding: 8px 14px; font-weight: 600; }
.sbwel-btn.demo { border-style: dashed; }
.cttsbox { border: 2px solid #dee4f7; border-radius: 16px; padding: 10px 12px; margin: 8px 0 12px; background: #fbfcfe; } .cttsbox h3 { margin: 0 0 6px; }
.sbannszrow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; } .sbannszrow input[type=range] { flex: 1 1 180px; accent-color: #6e88dd; }
.sbann-media picture { display: contents; }
.sbann-row .sbann-card.imgonly { align-self: start; }
.sbann-img { z-index: 0; }
.sbann-card.imgonly .sbann-img { animation: annKB 16s ease-in-out infinite alternate; transform-origin: 50% 40%; }
@keyframes annKB { from { transform: scale(1); } to { transform: scale(1.07) translateY(-1%); } }
.sbann-shine { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.42) 50%, transparent 65%); transform: translateX(-130%); animation: annShine 7s ease-in-out 1.2s infinite; }
@keyframes annShine { 0% { transform: translateX(-130%); } 35%, 100% { transform: translateX(130%); } }
.sbann-fx { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; }
.sbann-fx i { position: absolute; width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle, #fff 0 18%, rgba(255,214,110,.9) 30%, rgba(255,214,110,0) 70%); opacity: 0; animation: annSpark 3.4s ease-in-out infinite; }
.sbann-fx i::before, .sbann-fx i::after { content: ""; position: absolute; left: 50%; top: 50%; width: 22px; height: 2px; margin: -1px 0 0 -11px; background: linear-gradient(90deg, transparent, rgba(255,240,190,.95), transparent); border-radius: 2px; }
.sbann-fx i::after { transform: rotate(90deg); }
.sbann-fx i:nth-child(1) { top: 8%; left: 12%; animation-delay: 0s; } .sbann-fx i:nth-child(2) { top: 18%; left: 82%; animation-delay: .6s; }
.sbann-fx i:nth-child(3) { top: 36%; left: 6%; animation-delay: 1.3s; } .sbann-fx i:nth-child(4) { top: 46%; left: 90%; animation-delay: 2s; }
.sbann-fx i:nth-child(5) { top: 70%; left: 16%; animation-delay: .9s; } .sbann-fx i:nth-child(6) { top: 82%; left: 74%; animation-delay: 2.6s; }
.sbann-fx i:nth-child(7) { top: 12%; left: 48%; animation-delay: 1.7s; } .sbann-fx i:nth-child(8) { top: 60%; left: 56%; animation-delay: 3s; }
.sbann-fx i:nth-child(9) { top: 28%; left: 30%; animation-delay: 2.3s; } .sbann-fx i:nth-child(10) { top: 90%; left: 40%; animation-delay: .3s; }
.sbann-fx i:nth-child(11) { top: 52%; left: 28%; animation-delay: 1.1s; } .sbann-fx i:nth-child(12) { top: 6%; left: 66%; animation-delay: 2.8s; }
@keyframes annSpark { 0%, 100% { opacity: 0; transform: scale(.3) rotate(0deg); } 45% { opacity: 1; transform: scale(1.15) rotate(45deg); } 60% { opacity: .8; transform: scale(.9) rotate(60deg); } }
.sbann-full { position: absolute; z-index: 2; top: 10px; inset-inline-end: 10px; width: 42px; height: 42px; border-radius: 12px; border: 0; background: rgba(20,14,50,.55); color: #fff; display: grid; place-items: center; cursor: pointer; }
.sbann-full svg { width: 22px; height: 22px; } .sbann-full:hover, .sbann-full:focus-visible { background: rgba(20,14,50,.8); outline: 3px solid #fff; outline-offset: 1px; }
.sbannfs { position: fixed; inset: 0; z-index: 10000; background: radial-gradient(circle at 50% 40%, rgba(60,40,140,.75), rgba(8,6,24,.94)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 3vmin; animation: annIn .35s ease-out both; cursor: pointer; }
.sbannfs.out { animation: annOut .25s ease-in both; }
@keyframes annIn { from { opacity: 0; } to { opacity: 1; } } @keyframes annOut { to { opacity: 0; } }
.sbannfs-box { position: relative; border-radius: 22px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.5); animation: annPop .6s cubic-bezier(.2,1.3,.4,1) both; max-width: 100%; }
.sbannfs-box img { display: block; width: auto; height: auto; max-width: 94vw; max-height: 86vh; animation: annKB 14s ease-in-out infinite alternate; }
@keyframes annPop { from { transform: scale(.82); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.sbannfs-x { position: fixed; top: 14px; inset-inline-start: 14px; width: 48px; height: 48px; border-radius: 50%; border: 0; background: #fff; color: #222; font-size: 1.3rem; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.35); }
.sbannfs-x:focus-visible { outline: 3px solid #ffd76a; outline-offset: 2px; }
.sbannfs-txt { background: #fff; color: #111; border-radius: 16px; padding: 12px 18px; max-width: min(94vw, 640px); text-align: center; cursor: default; }
.sbannfs-txt h3 { margin: 0 0 4px; } .sbannfs-txt p { margin: 0 0 8px; white-space: pre-wrap; }
.sbannfs-bar { position: fixed; bottom: 0; inset-inline-start: 0; height: 4px; width: 100%; background: #ffd76a; transform-origin: right; animation: annBar 10s linear both; }
@keyframes annBar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .sbann-card.imgonly .sbann-img, .sbannfs-box img, .sbann-shine, .sbann-fx i, .sbannfs-box, .sbannfs, .sbannfs-bar { animation: none !important; } .sbann-fx, .sbann-shine { display: none; } }
.sbann-txt { padding: 12px 16px 14px; display: grid; gap: 6px; align-content: start; flex: 1; min-width: 0; }
.sbann-txt h3 { margin: 0; font-size: 1.15rem; color: #111; } .sbann-txt p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: #222; }
.sbann-txt .btn { justify-self: start; }
.sbannedit form { display: grid; gap: 10px; } .sbannimg { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; } .sbannimg img { max-height: 110px; max-width: 200px; border-radius: 10px; object-fit: cover; }
.sbannopts { display: grid; gap: 6px; } .sbannopts label { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.sbannprev { max-width: 520px; }
.sbannimgs { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.sbannimgf { border: 1px dashed #c6d0ef; border-radius: 14px; padding: 10px; }
.sbannprev2 { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 16px; align-items: start; }
.sbprevd, .sbprevm { display: grid; gap: 6px; min-width: 0; }
.sbprevm .sbann-card { flex-direction: column !important; } .sbprevm .sbann-media { width: 100% !important; }
@media (max-width: 760px) { .sbannprev2 { grid-template-columns: 1fr; } .sbprevm { max-width: 300px; } }
.sbannlist { display: grid; gap: 8px; } .sbannli { display: grid; grid-template-columns: 72px 1fr auto; gap: 12px; align-items: center; border: 1px solid #e1e6f5; border-radius: 14px; padding: 8px; background: #fff; }
.sbannli.off { opacity: .6; } .sbannli img { width: 72px; height: 54px; object-fit: cover; border-radius: 8px; } .sbannnoimg { width: 72px; text-align: center; font-size: 1.6rem; }
.sbannlit { display: grid; min-width: 0; } @media (max-width: 640px) { .sbannli { grid-template-columns: 56px 1fr; } .sbannli .nav-row { grid-column: 1 / -1; } .sbannli img { width: 56px; height: 44px; } }
.sbalerts { display: flex; flex-wrap: wrap; gap: 8px; } .sbalert { border: 0; border-radius: 12px; padding: 10px 14px; background: #fff1dc; color: #6b3500; font: inherit; font-weight: 700; cursor: pointer; }
.sbrecent { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; } .sbrecent li { display: flex; justify-content: space-between; gap: 10px; border-bottom: 1px solid #eee; padding-bottom: 4px; }
.sbreps { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; } .sbrep { text-align: start; border: 1px solid #dde2f3; border-radius: 14px; background: #fff; padding: 12px 14px; display: grid; gap: 4px; font: inherit; cursor: pointer; color: inherit; } .sbrep:hover { border-color: #4f6fd6; background: #f8f9fd; }
.sbfilters { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; } .sbfilters .field { margin: 0; flex: 1 1 220px; } .sbsort { flex: 0 1 160px !important; }
td.sbidle { color: #b42318; }
.asm-rep h3 { margin-top: 18px; }
.sbfbtag { font-size: .75rem; border-radius: 99px; padding: 1px 8px; background: #e6e6ea; } .sbfbtag.new { background: #ffe0b8; color: #7a3a00; } .sf-legal { margin: 6px 0 0; font-size: .9rem; } .sf-legal a { color: inherit; }
.sbmrow { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: start; border: 1px solid #d4daee; border-radius: 12px; padding: 8px 10px; background: #fff; cursor: pointer; font: inherit; }
.sbmrow.on { background: #f3f5fc; border-color: #4f6fd6; }
@media (max-width: 720px) { .sbmgrid { grid-template-columns: 1fr; } }
table.sbinner { margin: 6px 0; }
'''
rep('.cgcv:focus-visible { outline: 4px solid #ffd000; outline-offset: -4px; }\n', '.cgcv:focus-visible { outline: 4px solid #ffd000; outline-offset: -4px; }\n'+css)
rep('לא ניתנה הרשאה להקלטה. אפשר לשנות זאת בתפריט ההרשאות של הדף, ואז לנסות שוב.','לא ניתנה הרשאה למיקרופון. לוחצים על סמל המנעול שבשורת הכתובת, מאשרים את המיקרופון, ואז מנסים שוב.')
rep('ההקלטה עם זיהוי טעויות פועלת בדפדפן כרום ובאפליקציית Claude למחשב. כאן מודדים זמן ומסמנים את הטעויות ידנית.','ההקלטה עם זיהוי טעויות פועלת בדפדפן כרום. כאן מודדים זמן ומסמנים את הטעויות ידנית.')
SITE = "https://yz28092000.github.io/sulamot/"
seo = ('<title>סולמאות – לימוד קריאה וכתיבה בעברית, שלב אחר שלב</title>'
  '<meta name="description" content="סולמאות היא תוכנה לתרגול קריאה וכתיבה בעברית, שבנויה כמו סולם: סיפורים, הבנת הנקרא, שורשים, משחקים, סרטונים ודפי עבודה שמותאמים לרמה של כל לומד. מתאימה לחינוך המיוחד, למורים ולהורים.">'
  '<meta name="keywords" content="סולמאות, לימוד קריאה, הבנת הנקרא, כתיבה, שורשים, דפי עבודה, חינוך מיוחד, הוראה מותאמת, עברית">'
  '<meta name="robots" content="index, follow">'
  '<link rel="canonical" href="' + SITE + '">'
  '<meta property="og:type" content="website"><meta property="og:locale" content="he_IL">'
  '<meta property="og:title" content="סולמאות – לימוד קריאה וכתיבה בעברית"><meta property="og:url" content="' + SITE + '">'
  '<meta property="og:description" content="תוכנה לתרגול קריאה וכתיבה שבנויה כמו סולם: כל שלב קטן וברור, וכל הצלחה מעלה עוד שלב.">'
  '<meta property="og:site_name" content="סולמאות"><meta property="og:image" content="' + SITE + 'share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="הלוגו של סולמאות">'
  '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + SITE + 'share.png">'
  '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"סולמאות","alternateName":"Sulamot","url":"' + SITE + '","inLanguage":"he"},'
  '{"@type":"Organization","name":"סולמאות","url":"' + SITE + '","logo":"' + SITE + 'icons/icon-512.png","image":"' + SITE + 'share.png"}]}</script>'
  '<!-- GOOGLE_VERIFY -->')
assert 0 < s.find('</style></head><body>') < s.find('<main')
s = s.replace('</style></head><body>', '</style>' + seo + '</head><body>', 1)
rep('(mode === "db" ? "" : " · הנתונים נשמרים במכשיר הזה בלבד.")', '(mode === "db" || window.SB_CFG ? "" : " · הנתונים נשמרים במכשיר הזה בלבד.")')
rep('ok ? (local ? "נשמר במכשיר הזה."', 'ok ? (local && !window.SB_CFG ? "נשמר במכשיר הזה."')
open('supabase/sulamot-supabase.html','w').write(s)
print(len(s))
