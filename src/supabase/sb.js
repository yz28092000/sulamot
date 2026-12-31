/* =====================================================================
   Supabase: email + password accounts, every account sees only its own data,
   and an admin dashboard (read only) for the admin email.
   The app keeps working on its local store; this layer loads the account's
   rows into it after sign-in and saves every change back to Supabase.
   ===================================================================== */
var SB = { on: false, cli: null, user: null, admin: false, ro: false, last: {}, q: {}, t: null, busy: false, st: "ok", mode: "welcome", msg: "", ok: "", prev: null, adm: null };
var SBMAP = /^(kx-profiles-v2|kx-class-[^#]+)$/, SBSYNC = /^(kx-|slm_teachers$|slm_asm|slm_stu$|slm_sch_)/;
var LSO = { get: Storage.prototype.getItem, set: Storage.prototype.setItem, rm: Storage.prototype.removeItem };
/* a new password: at least 8 characters, with letters and digits */
function sbPwBad(pw) { if (pw.length < 8) return "הסיסמה צריכה להכיל לפחות 8 תווים."; if (!/\d/.test(pw) || !/[^\d\s]/.test(pw)) return "הסיסמה צריכה לכלול גם אותיות וגם ספרות."; return ""; }
function sbIsLS(s) { try { return s === window.localStorage; } catch (e) { return false; } }
function sbHook() {
  Storage.prototype.setItem = function (k, v) { LSO.set.call(this, k, v); if (SB.on && !SB.ro && sbIsLS(this) && SBSYNC.test(k)) sbDirty(k); };
  Storage.prototype.removeItem = function (k) { LSO.rm.call(this, k); if (SB.on && !SB.ro && sbIsLS(this) && SBSYNC.test(k)) sbDirty(k); };
}
function sbOwnerKey(rk) { var i = rk.indexOf("#"); return i > 0 && SBMAP.test(rk.slice(0, i)) ? rk.slice(0, i) : rk; }
function sbRows(k, raw) {
  var out = {}; if (raw === null || raw === undefined) return out;
  if (SBMAP.test(k)) { var m = {}; try { m = JSON.parse(raw) || {}; } catch (e) {} Object.keys(m).forEach(function (id) { if (m[id] && typeof m[id] === "object") out[k + "#" + id] = m[id]; }); return out; }
  out[k] = { __s: String(raw) }; return out;
}
function sbDirty(k) { SB.q[k] = 1; clearTimeout(SB.t); SB.t = setTimeout(sbFlush, 1200); sbStat("saving"); }
function sbStat(s) { SB.st = s; var e = document.getElementById("sbst"); if (e) { e.className = "sbst " + s; e.textContent = s === "saving" ? "שומר…" : (s === "err" ? "השמירה נכשלה, מנסה שוב" : "נשמר ✓"); } }
function sbFlush() {
  if (!SB.on || SB.ro) return Promise.resolve();
  if (SB.busy) { clearTimeout(SB.t); SB.t = setTimeout(sbFlush, 800); return Promise.resolve(); }
  var keys = Object.keys(SB.q); SB.q = {}; if (!keys.length) { sbStat("ok"); return Promise.resolve(); }
  var ups = [], dels = [], snap = {}, uid = SB.user.id;
  keys.forEach(function (k) {
    var now = sbRows(k, LSO.get.call(localStorage, k));
    Object.keys(now).forEach(function (rk) { var s = JSON.stringify(now[rk]); if (SB.last[rk] !== s) { ups.push({ owner_id: uid, k: rk, v: now[rk] }); snap[rk] = s; } });
    Object.keys(SB.last).forEach(function (rk) { if (sbOwnerKey(rk) === k && !(rk in now)) dels.push(rk); });
  });
  if (!ups.length && !dels.length) { sbStat("ok"); return Promise.resolve(); }
  SB.busy = true; sbStat("saving");
  var chain = Promise.resolve();
  for (var i = 0; i < ups.length; i += 20) (function (part) { chain = chain.then(function () { return SB.cli.from("user_data").upsert(part, { onConflict: "owner_id,k" }).then(function (r) { if (r.error) throw r.error; part.forEach(function (x) { SB.last[x.k] = snap[x.k]; }); }); }); })(ups.slice(i, i + 20));
  if (dels.length) chain = chain.then(function () { return SB.cli.from("user_data").delete().eq("owner_id", uid).in("k", dels).then(function (r) { if (r.error) throw r.error; dels.forEach(function (rk) { delete SB.last[rk]; }); }); });
  return chain.then(function () { SB.busy = false; if (Object.keys(SB.q).length) { SB.t = setTimeout(sbFlush, 300); } else sbStat("ok"); },
    function () { SB.busy = false; keys.forEach(function (k) { SB.q[k] = 1; }); sbStat("err"); clearTimeout(SB.t); SB.t = setTimeout(sbFlush, 5000); });
}
function sbAll(build) {
  var out = [], size = 1000;
  function page(from) { return build().range(from, from + size - 1).then(function (r) { if (r.error) throw r.error; out = out.concat(r.data || []); return (r.data || []).length === size ? page(from + size) : out; }); }
  return page(0);
}
function sbClearLocal() { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && SBSYNC.test(k)) ks.push(k); } ks.forEach(function (k) { LSO.rm.call(localStorage, k); }); }
function sbLoad() {
  return sbAll(function () { return SB.cli.from("user_data").select("k,v,updated_at").eq("owner_id", SB.user.id).order("k"); }).then(function (rows) {
    sbClearLocal(); SB.last = {}; SB.vers = {}; var maps = {};
    rows.forEach(function (r) {
      SB.last[r.k] = JSON.stringify(r.v); SB.vers[r.k] = r.updated_at;
      var ok = sbOwnerKey(r.k);
      if (ok !== r.k) { (maps[ok] = maps[ok] || {})[r.k.slice(ok.length + 1)] = r.v; }
      else if (r.v && typeof r.v.__s === "string") LSO.set.call(localStorage, r.k, r.v.__s);
    });
    Object.keys(maps).forEach(function (k) { LSO.set.call(localStorage, k, JSON.stringify(maps[k])); });
  });
}
function sbName() { var u = SB.user || {}, m = u.user_metadata || {}; return (m.full_name || "").trim() || String(u.email || "").split("@")[0]; }
function sbTeacher() {
  var m = tLocal(), id = SB.user.id;
  if (!m[id]) { m[id] = { n: sbName(), h: "", code: tCode(), t: Date.now(), e: SB.user.email }; lsSet("slm_teachers", JSON.stringify(m)); }
  return { id: id, n: m[id].n, code: m[id].code };
}
/* a device that is already signed in opens on the main screen; a teacher or a learner who only refreshed the page stays where he was */
function frEnter() {
  var t = sbTeacher(), boot = SB.boot, stu = null; SB.boot = false; try { stu = sessionStorage.getItem("fr_stu"); } catch (e) {}
  if (!boot || tSaved()) { teacherIn(t); return; }
  if (!stu) { doorGo(); return; }
  SL.t = t; ROLE = null; classLoad(t.id, function () { if (P[stu]) studentIn(t, stu); else Promise.resolve(sbShareLoad()).then(function () { if (P[stu]) studentIn(t, stu); else doorGo(); }, doorGo); });
}
function sbEnter(user) {
  SB.user = user; SB.admin = String(user.email || "").toLowerCase() === String(SB_CFG.admin).toLowerCase(); SB.msg = ""; SB.ok = ""; SB.wait = null;
  V.view = "load"; render();
  SB.cli.from("profiles").update({ last_seen: new Date().toISOString() }).eq("id", user.id).then(function () {}, function () {});
  SB.job = "";
  var chk = SB.cli.from("profiles").select("status,job").eq("id", user.id).then(function (r) { if (r.error) { if (SB.admin) return "approved"; throw r.error; } var x = (r.data && r.data[0]) || {}; SB.job = x.job || ""; if (!SB.job && user.user_metadata && JOBS[user.user_metadata.job]) { SB.job = user.user_metadata.job; sbSetJob(SB.job); } return SB.admin ? "approved" : (x.status || "pending"); }, function (e) { if (SB.admin) return "approved"; throw e; });
  chk.then(function (st) {
    if (st === "new") { SB.wait = null; SB.mode = "gjoin"; SB.gj = null; V.view = "sbauth"; render(); window.scrollTo(0, 0); return; }
    if (st !== "approved") { SB.wait = st; V.view = "sbwait"; render(); window.scrollTo(0, 0); return; }
    return sbLoad().then(function () {
      SB.on = true; SB.wait = null; mode = "local"; NOTE = ""; P = {}; PA = P; SEC = null; curId = null;
      try { useStart(); } catch (e) {} try { cfgLoad(); } catch (e) {}
      frEnter(); sbMsgPoll(); sbCfgLoad(); try { sbShareLoad(); } catch (e) {} try { sbAiInit(); } catch (e) {}
    });
  }).then(null, function (e) { SB.msg = "לא הצלחתי לטעון את הנתונים מהשרת. בודקים את החיבור לאינטרנט ונכנסים שוב. (" + ((e && e.message) || "") + ")"; SB.cli.auth.signOut(); SB.user = null; SB.wait = null; V.view = "sbauth"; render(); });
}
function renderSbWait() {
  var bl = SB.wait === "blocked", u = SB.user || {};
  $("main").innerHTML = '<section class="card sbauth sbwait"><div class="sbauth-logos">' + slmLogo("full") + '</div>' +
    (bl ? '<h1>החשבון אינו פעיל</h1><p>הגישה לחשבון הזה נחסמה על ידי מנהל האתר. אם לדעתך מדובר בטעות, אפשר לפנות אליו.</p>'
        : '<h1>הבקשה התקבלה ✓</h1><p>תודה שנרשמת לסולמאות! הבקשה שלך נשלחה למנהל האתר, ותוכל להיכנס מיד אחרי שהיא תאושר.' + (sbGoogle() ? ' כשהיא תאושר יגיע אליך מייל, ואז נכנסים שוב עם Google.' : '') + '</p><p class="small">נרשמת עם <b dir="ltr">' + esc(u.email || "") + '</b>. אפשר לחזור לכאן בכל זמן ולבדוק אם הבקשה אושרה.</p>') +
    '<div class="nav-row">' + (bl ? '' : '<button class="btn primary" id="sbwchk">בדיקה אם אושרתי</button>') + '<button class="btn" data-sbfb="1">פנייה למנהל</button><button class="btn quiet" id="sbwout">יציאה</button></div><p class="sbmsg" id="sbwmsg" role="status"></p></section>';
  if ($("sbwchk")) $("sbwchk").addEventListener("click", function () { $("sbwmsg").textContent = "בודק…"; sbEnter(SB.user); });
  $("sbwout").addEventListener("click", function () { SB.wait = null; SB.cli.auth.signOut().then(function () {}, function () {}); SB.user = null; SB.mode = "in"; SB.ok = ""; V.view = "sbauth"; render(); });
}
function sbLogout() {
  var go2 = function () {
    try { Object.keys(SHARED).forEach(function (k) { delete SHARED[k]; }); } catch (e) {}
    SB.on = false; SB.ro = false; if (typeof SBAI !== "undefined" && SBAI.on) { SMP = null; SBAI.on = false; SBAI.asked = false; } SB.prev = null; SB.adm = null; SB.admTab = null; SB.unread = 0; SBA.items = SBA.items.filter(function (x) { return x.public_too; }); SBA.all = null; SBSET = null; sbClearLocal(); SB.last = {};
    try { tSession(null); } catch (e) {} ROLE = null; STU = null; P = {}; PA = P; curId = null; SEC = null; NAVH = [];
    try { if (typeof e2eForget === "function") e2eForget(); } catch (x) {}
    SB.cli.auth.signOut().then(function () {}, function () {}); SB.user = null; SB.mode = "welcome"; SB.ok = SB.bye || "יצאת מהחשבון."; SB.bye = ""; doorGo();
  };
  clearTimeout(SB.t); var tf = typeof sbTrackFlush === "function" ? sbTrackFlush() : Promise.resolve(); Promise.all([sbFlush(), tf]).then(go2, go2);
}
function sbAuthErr(e) {
  var m = String((e && e.message) || "");
  if (/Invalid login credentials/i.test(m)) return "האימייל או הסיסמה לא נכונים.";
  if (/Email not confirmed/i.test(m)) return "צריך קודם לאשר את כתובת המייל: לוחצים על הקישור שנשלח אליכם במייל, ואז נכנסים.";
  if (/already registered|already been registered/i.test(m)) return "כבר יש חשבון עם המייל הזה. נכנסים איתו, או בוחרים ׳שכחתי סיסמה׳.";
  if (/at least|Password should be|weak/i.test(m)) return "הסיסמה צריכה להכיל לפחות 8 תווים, ובהם אותיות וספרות.";
  if (/rate limit|too many/i.test(m)) return "יותר מדי ניסיונות. מחכים כמה דקות ומנסים שוב.";
  if (/Failed to fetch|NetworkError|network/i.test(m)) return "אין חיבור לשרת. בודקים את האינטרנט ומנסים שוב.";
  return "משהו השתבש: " + m;
}
/* ---------- Google: one button for a person who has an account and for one who does not. The button shows only after Google was turned on in Supabase ---------- */
function ggCheck() {
  var C = window.SB_CFG || {}; if (!window.fetch) return;
  fetch(C.url + "/auth/v1/settings", { headers: { apikey: C.anon } }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.external && d.external.google) document.documentElement.setAttribute("data-gg", "1"); }).then(null, function () {});
}
/* back from Google? the mark is left before leaving; a page that was only refreshed has none */
function ggBack() { var g = null; try { g = sessionStorage.getItem("slm_gg"); sessionStorage.removeItem("slm_gg"); } catch (e) {} if (g && /[?&#]error(_code)?=/.test(location.href)) history.replaceState(null, "", location.pathname); return !!g; }
function ggBtn(t) { return '<button type="button" class="ggbtn ggb" data-gg="1"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg><span>' + t + '</span></button>'; }
function ggBind() { each(".ggbtn", function (b) { b.addEventListener("click", function () {
  var err = function (e) { b.disabled = false; SB.mode = "in"; SB.ok = ""; SB.msg = /provider is not enabled|Unsupported provider/i.test((e && e.message) || "") ? "הכניסה עם Google עוד לא הופעלה באתר. בינתיים נכנסים עם מייל וסיסמה." : sbAuthErr(e); V.view = "sbauth"; render(); };
  b.disabled = true; try { sessionStorage.setItem("slm_gg", "1"); } catch (e) {}
  SB.cli.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } }).then(function (r) { if (r && r.error) err(r.error); }, err);
}); }); }
/* chose a Google account that has no account here: the registration form, without a password */
function renderGJoin() {
  var u = SB.user || {}, mt = u.user_metadata || {}, J = SB.gj = SB.gj || { name: mt.full_name || mt.name || "" }, goog = ((u.app_metadata || {}).providers || [(u.app_metadata || {}).provider]).indexOf("google") >= 0;
  var head = '<section class="card sbauth"><div class="sbauth-logos">' + slmLogo("full") + '</div>', out = function (m) { SB.cli.auth.signOut().then(function () {}, function () {}); SB.user = null; SB.gj = null; SB.mode = m || "welcome"; SB.msg = ""; SB.ok = ""; if (m) { V.view = "sbauth"; render(); } else doorGo(); };
  if (!goog) {
    $("main").innerHTML = head + '<h1>ההרשמה לא הושלמה</h1><p>לחשבון הזה אין עדיין הרשמה מאושרת. אפשר לשלוח בקשת הצטרפות, או לפנות למנהל האתר.</p><div class="nav-row"><button class="btn primary" id="gjx">יציאה</button><button class="btn" data-sbfb="1">פנייה למנהל</button></div></section>';
    $("gjx").addEventListener("click", function () { out(); }); return;
  }
  $("main").innerHTML = head + '<h1>עוד רגע מסיימים</h1><p class="small">עוד אין חשבון בסולמאות עם המייל הזה. בודקים את השם, בוחרים תפקיד, והבקשה נשלחת למנהל האתר. סיסמה לא צריך, תמיד נכנסים עם Google.</p>' +
    '<p class="gjwho">' + '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>' + '<b dir="ltr">' + esc(u.email || "") + '</b><button type="button" class="linkbtn" id="gjother">חשבון אחר</button></p>' +
    '<form id="gjf" novalidate><label class="field"><span>שם מלא</span><input id="gjn" autocomplete="name" maxlength="80" required value="' + esc(J.name || "") + '"></label>' +
    '<label class="field"><span>התפקיד שלי</span><select id="gjj" required><option value="">בוחרים תפקיד…</option>' + JOBORD.map(function (j) { return '<option value="' + j + '"' + (J.job === j ? ' selected' : '') + '>' + esc(JOBS[j].n) + '</option>'; }).join("") + '</select></label>' +
    '<div id="gjinst">' + instFieldsHTML(J.job === "principal", J.insts || [""]) + '</div>' +
    '<label class="sbagree"><input type="checkbox" id="gjagr"> <span>קראתי ואני מסכים/ה ל<a href="terms.html" target="_blank" rel="noopener">תקנון השימוש</a> ול<a href="privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a></span></label>' +
    '<p class="sbmsg" id="gjmsg" role="status"></p><div class="nav-row"><button class="btn primary lg" type="submit" id="gjgo">שליחת ההרשמה</button><button class="btn quiet" type="button" id="gjx">לא עכשיו</button></div></form></section>';
  var bindI = function () { instFieldsBind($("gjinst"), function () { return $("gjj").value === "principal"; }); }; bindI();
  $("gjj").addEventListener("change", function () { J.insts = instFieldsRead($("gjinst")); J.job = $("gjj").value; $("gjinst").innerHTML = instFieldsHTML(J.job === "principal", J.insts.length ? J.insts : [""]); bindI(); });
  $("gjx").addEventListener("click", function () { out(); }); $("gjother").addEventListener("click", function () { out("in"); });
  $("gjf").addEventListener("submit", function (e) {
    e.preventDefault(); var nm = $("gjn").value.trim(), jb = $("gjj").value, insts = instFieldsRead($("gjinst")), b = $("gjgo"), bad = function (t) { b.disabled = false; $("gjmsg").innerHTML = '<span class="sberr">' + esc(t) + '</span>'; };
    if (!nm) return bad("כותבים שם מלא."); if (!JOBS[jb]) return bad("בוחרים תפקיד."); if (jb === "principal" && !insts.length) return bad("מנהל/ת מוסד כותב/ת את שם המוסד.");
    if (!$("gjagr").checked) return bad("כדי ליצור חשבון צריך לאשר את תקנון השימוש ואת מדיניות הפרטיות.");
    b.disabled = true; $("gjmsg").textContent = "שולח…"; J.name = nm; J.job = jb; J.insts = insts;
    SB.cli.functions.invoke("google-join", { body: { action: "finish", name: nm, job: jb, insts: insts, terms: true } }).then(function (r) {
      var d = (r && r.data) || {}; if (typeof d === "string") try { d = JSON.parse(d); } catch (x) { d = {}; }
      if (!d.ok) return bad(d.error === "not_signed_in" ? "עבר זמן רב מדי. נכנסים שוב עם Google." : "השליחה לא הצליחה. מנסים שוב בעוד רגע.");
      SB.gj = null; SB.mode = "welcome"; u.user_metadata = Object.assign({}, mt, { full_name: nm, job: jb }); sbEnter(u);
    }, function () { bad("אין חיבור לשרת. בודקים את האינטרנט ומנסים שוב."); });
  });
}
/* ---------- sign in / sign up / forgot / new password ---------- */
function renderSbWelcome() {
  $("main").innerHTML = '<section class="card sbauth sbwel"><div class="sbauth-logos">' + slmLogo("full") + '</div>' +
    '<h1>ברוכים הבאים לסולמאות</h1><p class="sbwel-lead"><b>לומדים לקרוא ולכתוב בעברית, שלב אחר שלב.</b> סיפורים, משחקים ודפי עבודה שמתאימים את עצמם לכל לומד.</p>' +
    (SB.msg ? '<p class="sbmsg" role="status"><span class="sberr">' + esc(SB.msg) + '</span></p>' : (SB.ok ? '<p class="sbmsg" role="status"><span class="sbok">' + esc(SB.ok) + '</span></p>' : '')) +
    '<div class="sbwel-btns"><button class="sbwel-btn up" data-sbm="up"><b>הרשמה</b><span>שם ומייל בלבד. אחרי אישור המנהל יגיע אליך במייל קישור להשלמת ההרשמה</span></button><button class="sbwel-btn in" data-sbm="in"><b>התחברות</b><span>כבר יש לי חשבון: מייל וסיסמה</span></button></div>' +
    '<p class="small sblegal"><a href="terms.html" target="_blank" rel="noopener">תקנון שימוש</a> · <a href="privacy.html" target="_blank" rel="noopener">מדיניות פרטיות</a> · <a href="accessibility.html" target="_blank" rel="noopener">הצהרת נגישות</a></p></section>' +
    (typeof introPitchHTML === "function" ? '<div class="sbpitch">' + introPitchHTML(false) + '<p class="sbaud">מתאים לילדים ובני נוער עם קשיי קריאה וכתיבה, לתלמידים עם לקויות למידה, לחינוך המיוחד ולכיתות שילוב, ולהורים שמתרגלים בבית.</p><button class="btn primary lg sbmore" data-sbm="up">' + IC.plus + 'רוצים להצטרף? להרשמה</button></div>' : '');
  each("[data-sbm]", function (b) { b.addEventListener("click", function () { SB.mode = b.getAttribute("data-sbm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); window.scrollTo(0, 0); }); });
}
function renderSbAuth() {
  if (SB.mode === "gjoin" && SB.user) return renderGJoin();
  if (SB.mode === "join") return renderSbJoin();
  if (SB.mode === "welcome" || !SB.mode) return renderSbWelcome();
  var md = SB.mode, t = { "in": "התחברות", up: "בקשת הצטרפות", forgot: "שכחתי סיסמה", reset: "בחירת סיסמה חדשה" }[md];
  var f = '';
  if (md === "up") f += '<label class="field"><span>שם מלא</span><input id="sbn" autocomplete="name" required maxlength="80"></label>';
  if (md !== "reset") f += '<label class="field"><span>אימייל</span><input id="sbe" type="email" dir="ltr" autocomplete="email" required></label>';
  if (md !== "forgot" && md !== "up") f += '<label class="field"><span>' + (md === "reset" ? "סיסמה חדשה" : "סיסמה") + '</span><input id="sbp" type="password" autocomplete="' + (md === "in" ? "current-password" : "new-password") + '" required minlength="' + (md === "in" ? 6 : 8) + '"></label>';
  if (md === "reset") f += '<label class="field"><span>הסיסמה שוב</span><input id="sbp2" type="password" autocomplete="new-password" required></label>';
  if (md === "up") f += '<label class="sbagree"><input type="checkbox" id="sbagr"> <span>קראתי ואני מסכים/ה ל<a href="terms.html" target="_blank" rel="noopener">תקנון השימוש</a> ול<a href="privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a></span></label>';
  $("main").innerHTML = '<section class="card sbauth"><div class="sbauth-logos">' + slmLogo("full") + '</div><h1>' + t + '</h1>' +
    (md === "up" ? '<p class="small">כותבים שם ומייל, והבקשה נשלחת למנהל האתר. אחרי שהוא יאשר, יגיע אליך למייל הזה קישור אישי. בקישור בוחרים תפקיד וסיסמה, ונכנסים. כל חשבון רואה רק את התלמידים והנתונים שלו.</p>' : '') + (md === "in" ? '<p class="small">נכנסים עם המייל והסיסמה שבחרתם בהרשמה.</p>' : '') + (md === "forgot" ? '<p class="small">נשלח אליכם מייל עם קישור לבחירת סיסמה חדשה.</p>' : '') +
    (md === "in" || md === "up" ? ggBtn(md === "up" ? "הרשמה עם Google" : "כניסה עם Google") + '<div class="sbor ggb"><span>או עם מייל</span></div>' : '') +
    '<form id="sbform" novalidate>' + f + '<p class="sbmsg" id="sbmsg" role="status">' + (SB.msg ? '<span class="sberr">' + esc(SB.msg) + '</span>' : (SB.ok ? '<span class="sbok">' + esc(SB.ok) + '</span>' : '')) + '</p>' +
    '<div class="nav-row"><button class="btn primary lg" type="submit" id="sbgo">' + { "in": "התחברות", up: "שליחת בקשת הצטרפות", forgot: "שליחת קישור", reset: "שמירת הסיסמה" }[md] + '</button></div></form>' +
        '<p class="small sbsw">' + (md === "in" ? 'אין לך חשבון? <button class="linkbtn" data-sbm="up">שליחת בקשת הצטרפות</button> · <button class="linkbtn" data-sbm="forgot">שכחתי סיסמה</button>' : (md === "reset" ? '' : 'כבר יש לך חשבון? <button class="linkbtn" data-sbm="in">התחברות</button>')) + (md === "reset" ? '' : ' · <button class="linkbtn" data-frhome="1">חזרה</button>') + '</p><p class="small sblegal"><a href="terms.html" target="_blank" rel="noopener">תקנון שימוש</a> · <a href="privacy.html" target="_blank" rel="noopener">מדיניות פרטיות</a> · <a href="accessibility.html" target="_blank" rel="noopener">הצהרת נגישות</a></p></section>';
  each("[data-sbm]", function (b) { b.addEventListener("click", function () { SB.mode = b.getAttribute("data-sbm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); }); });
  var first = $("sbn") || $("sbe") || $("sbp"); if (first) try { first.focus(); } catch (e) {}
  ggBind();
  $("sbform").addEventListener("submit", function (e) {
    e.preventDefault();
    var em = $("sbe") ? $("sbe").value.trim() : "", pw = $("sbp") ? $("sbp").value : "", pw2 = $("sbp2") ? $("sbp2").value : "", nm = $("sbn") ? $("sbn").value.trim() : "";
    function bad(m) { SB.msg = m; SB.ok = ""; $("sbmsg").innerHTML = '<span class="sberr">' + esc(m) + '</span>'; }
    if (md !== "reset" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return bad("כותבים כתובת מייל תקינה.");
    if (md === "up" && !nm) return bad("כותבים שם מלא.");
    if (md === "in" && pw.length < 6) return bad("הסיסמה צריכה להכיל לפחות 6 תווים.");
    if (md === "reset" && sbPwBad(pw)) return bad(sbPwBad(pw));
    if (md === "reset" && pw !== pw2) return bad("שתי הסיסמאות לא זהות.");
    if (md === "up" && !($("sbagr") && $("sbagr").checked)) return bad("כדי ליצור חשבון צריך לאשר את תקנון השימוש ואת מדיניות הפרטיות.");
    var btn = $("sbgo"); btn.disabled = true; $("sbmsg").textContent = "רגע…";
    var back = location.href.split("#")[0];
    if (md === "up") {
      SB.cli.rpc("request_join", { p_name: nm, p_email: em }).then(function (r) {
        btn.disabled = false;
        if (r.error) return bad(sbAuthErr(r.error));
        var d = r.data;
        if (d === "exists") return bad("כבר יש חשבון עם המייל הזה. נכנסים איתו, או בוחרים ׳שכחתי סיסמה׳.");
        if (d === "already") return bad("כבר נשלחה בקשה עם המייל הזה. כשהמנהל יאשר אותה, יגיע אליך קישור במייל.");
        if (d === "busy") return bad("יש כרגע הרבה בקשות שממתינות. מנסים שוב מחר.");
        if (d !== "ok") return bad("בודקים את השם ואת כתובת המייל.");
        SB.msg = ""; SB.ok = "הבקשה נשלחה ✓ אחרי שמנהל האתר יאשר אותה, יגיע אליך למייל " + em + " קישור אישי להשלמת ההרשמה. כדאי לבדוק גם בתיקיית הספאם."; SB.mode = "welcome"; renderSbAuth(); window.scrollTo(0, 0);
      }, function (er) { btn.disabled = false; bad(sbAuthErr(er)); });
      return;
    }
    var pr = md === "in" ? SB.cli.auth.signInWithPassword({ email: em, password: pw })
      : md === "forgot" ? SB.cli.auth.resetPasswordForEmail(em, { redirectTo: back })
      : SB.cli.auth.updateUser({ password: pw });
    pr.then(function (r) {
      btn.disabled = false;
      if (r.error) return bad(sbAuthErr(r.error));
      var d = r.data || {};
      if (md === "forgot") { SB.ok = "אם יש חשבון עם המייל הזה, נשלח אליו קישור לבחירת סיסמה חדשה. בודקים גם בתיקיית הספאם."; SB.msg = ""; SB.mode = "in"; renderSbAuth(); return; }
      if (md === "up" && !d.session) { SB.ok = "נשלח אליכם מייל לאישור ההרשמה. לוחצים על הקישור שבמייל, ואז נכנסים עם המייל והסיסמה."; SB.msg = ""; SB.mode = "in"; renderSbAuth(); return; }
      var u = d.user || (d.session && d.session.user); if (u) { SB.mode = "in"; try { if (typeof e2eWithPassword === "function" && (d.session || md === "reset")) e2eWithPassword(pw, u.id); } catch (x) {} sbEnter(u); }
    }, function (er) { btn.disabled = false; bad(sbAuthErr(er)); });
  });
}
/* ---------- admin dashboard: every account and every learner (read only) ---------- */
function sbLast(p) { var t = p.created || 0; ["reads", "games", "writes", "atts", "ws", "att", "aloud"].forEach(function (f) { (p[f] || []).forEach(function (x) { if (x && x.t > t) t = x.t; }); }); return t; }
function sbAdmLoad() {
  SB.adm = { loading: true, users: [], learners: [], sel: null, q: "", err: "" }; if (!SB.admTab) SB.admTab = "ov"; renderSbAdmin();
  Promise.all([
    sbAll(function () { return SB.cli.from("profiles").select("id,email,full_name,job,created_at,last_seen,status,provider").order("created_at"); }),
    sbAll(function () { return SB.cli.from("user_data").select("owner_id,k,v,updated_at").like("k", "kx-%").order("owner_id"); }),
    sbAll(function () { return SB.cli.from("join_requests").select("id,name,email,status,token,created_at,approved_at,sent_at").order("created_at"); }).then(null, function () { return []; })
  ]).then(function (r) {
    var A = SB.adm; A.loading = false; A.users = r[0]; A.joinsPast = {}; (r[2] || []).forEach(function (x) { if (x.status === "done" || x.status === "rejected") A.joinsPast[String(x.email).toLowerCase()] = x.status; }); A.joins = (r[2] || []).filter(function (x) { return x.status === "pending" || x.status === "approved"; });
    A.learners = r[1].filter(function (x) { return x.k.indexOf("#") > 0 && x.v && typeof x.v === "object"; }).map(function (x) { var p = norm(JSON.parse(JSON.stringify(x.v))); return { owner: x.owner_id, k: x.k, id: x.k.slice(x.k.indexOf("#") + 1), p: p, last: sbLast(p), up: x.updated_at }; });
    if (V.view === "sbadmin") renderSbAdmin();
  }, function (e) { SB.adm.loading = false; SB.adm.err = (e && e.message) || "שגיאה"; if (V.view === "sbadmin") renderSbAdmin(); });
}
function renderSbAdmin() {
  if (!SB.admin) { go("role"); return; }
  if (!SB.adm) { sbAdmLoad(); return; }
  var A = SB.adm, m = $("main");
  var h = '<div class="crumb"><span class="eyebrow">סולמאות</span><b>לוח ניהול</b></div><section class="card"><div class="adm-tools"><div><h1 style="margin:0">לוח ניהול</h1><p class="small">כל החשבונות וכל התלמידים. הנתונים מוצגים לקריאה בלבד.</p></div><div class="nav-row"><button class="btn sm" id="sbaref">רענון</button><button class="btn sm" id="sbacsv">' + IC.save + 'ייצוא לאקסל</button><button class="btn sm" id="sbamail">העתקת כל המיילים</button><span class="small" id="copied" role="status"></span></div></div></section>';
  if (A.loading) { m.innerHTML = h + '<section class="card"><p>טוען את הנתונים…</p></section>'; bindTop(); return; }
  if (A.err) { m.innerHTML = h + '<section class="card"><p class="sberr">לא הצלחתי לטעון: ' + esc(A.err) + '</p><p class="small">בודקים שהרצתם את קובץ ה־SQL, ושהמייל של המנהל אושר.</p></section>'; bindTop(); return; }
  h += sbAdmTabs();
  var TABF = { ov: sbAdmOv, lrn: sbAdmLrn, att: sbAdmAtt, asm: sbAdmAsm, ann: sbAdmAnn, use: sbAdmUse, msg: sbAdmMsg, fb: sbAdmFb, inv: sbAdmInv };
  if (TABF[SB.admTab]) { m.innerHTML = h + '<div id="sbtab"></div>'; bindTop(); TABF[SB.admTab](A); return; }
  var wk = Date.now() - 7 * 864e5, act = A.learners.filter(function (x) { return x.last >= wk; }).length, wsN = 0; A.learners.forEach(function (x) { wsN += (x.p.ws || []).length; });
  var byU = {}; A.learners.forEach(function (x) { (byU[x.owner] = byU[x.owner] || []).push(x); });
  h += '<section class="tiles sbtiles"><div class="tile"><span class="lab">חשבונות</span><b>' + A.users.length + '</b></div><div class="tile"><span class="lab">תלמידים</span><b>' + A.learners.length + '</b></div><div class="tile"><span class="lab">פעילים השבוע</span><b>' + act + '</b></div><div class="tile"><span class="lab">דפי עבודה שהושלמו</span><b>' + wsN + '</b></div></section>';
  var pend = A.users.filter(function (u) { return u.status === "pending"; });
  if (pend.length) h += '<section class="card sbpend"><h2 style="margin-top:0">בקשות הצטרפות שממתינות לאישור <span class="mbadge">' + pend.length + '</span></h2><div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>אימייל</th><th>נרשם</th><th>דרך</th><th></th></tr></thead><tbody>' +
    pend.map(function (u) { return '<tr><td>' + esc(u.full_name || "—") + ' ' + jobTag(u.job) + '</td><td dir="ltr">' + esc(u.email) + '</td><td>' + esc(sbWhen(u.created_at)) + '</td><td>' + (u.provider === "google" ? "Google" : "מייל וסיסמה") + '</td><td><button class="btn sm primary" data-sbst="approved" data-sbsu="' + esc(u.id) + '">אישור</button> <button class="btn sm quiet" data-sbst="blocked" data-sbsu="' + esc(u.id) + '">דחייה</button></td></tr>'; }).join("") + '</tbody></table></div></section>';
  h += sbJoinHTML(A);
  var q = A.q.trim().toLowerCase(), us = A.users.filter(function (u) { return !q || (u.email + " " + u.full_name).toLowerCase().indexOf(q) >= 0 || (byU[u.id] || []).some(function (x) { return x.p.name.toLowerCase().indexOf(q) >= 0; }); });
  h += '<section class="card"><label class="field adm-q"><span class="vh">חיפוש</span><input id="sbaq" placeholder="חיפוש לפי שם, מייל או שם תלמיד" value="' + esc(A.q) + '"></label><div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>אימייל</th><th>נרשם</th><th>כניסה אחרונה</th><th>מצב</th><th>תלמידים</th><th></th></tr></thead><tbody>' +
    us.map(function (u) { var n = (byU[u.id] || []).length, on = A.sel === u.id; return '<tr' + (on ? ' class="sbsel"' : '') + '><td>' + esc(u.full_name || "—") + ' ' + jobTag(u.job) + (String(u.email).toLowerCase() === String(SB_CFG.admin).toLowerCase() ? ' <span class="small">(מנהל)</span>' : '') + '</td><td dir="ltr">' + esc(u.email) + '</td><td>' + (u.created_at ? new Date(u.created_at).toLocaleDateString("he-IL") : "") + '</td><td>' + (u.last_seen ? new Date(u.last_seen).toLocaleString("he-IL") : "—") + '</td><td>' + sbStatusCell(u) + '</td><td>' + n + '</td><td><button class="btn sm' + (on ? ' primary' : '') + '" data-sbu="' + esc(u.id) + '"' + (n ? '' : ' disabled') + '>' + (on ? 'סגירה' : 'התלמידים') + '</button>' + (String(u.email).toLowerCase() === String(SB_CFG.admin).toLowerCase() ? '' : ' <button class="btn sm quiet addel" data-sbdel="' + esc(u.id) + '">מחיקה</button>') + '</td></tr>' +
      (A.delSel === u.id ? '<tr class="sbdelrow"><td colspan="7">' + sbDelAccHTML(u, (byU[u.id] || []).length) + '</td></tr>' : '') +
      (on ? '<tr><td colspan="7">' + sbLearnersHTML(byU[u.id] || []) + '</td></tr>' : ''); }).join("") + '</tbody></table></div>' + (us.length ? '' : '<p class="small">אין תוצאות.</p>') + '</section>';
  m.innerHTML = h; bindTop(); sbJoinBind(A); sbDelAccBind(A);
  var qi = $("sbaq"); qi.addEventListener("input", function () { A.q = qi.value; var pos = qi.selectionStart; renderSbAdmin(); var n2 = $("sbaq"); n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} });
  each("[data-sbsu]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-sbsu"), st = b.getAttribute("data-sbst"); b.disabled = true;
    var gu = A.users.filter(function (u) { return u.id === id; })[0] || {}, plain = function () { return SB.cli.rpc("admin_set_status", { target: id, new_status: st }); };
    /* a person who came with Google is told by email that the account is open */
    (gu.provider === "google" && st === "approved" && gu.status !== "blocked" ? SB.cli.functions.invoke("google-join", { body: { action: "approve", id: id } }).then(function (r) { return r && r.data && r.data.ok ? r : plain(); }, plain) : plain()).then(function (r) {
      if (r && r.error) { b.disabled = false; alertNote("הפעולה נכשלה: " + (r.error.message || "")); return; }
      A.users.forEach(function (u) { if (u.id === id) u.status = st; }); sbMsgPoll(); renderSbAdmin();
    }, function () { b.disabled = false; });
  }); });
  each("[data-sbu]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-sbu"); A.sel = A.sel === id ? null : id; renderSbAdmin(); }); });
  each("[data-sbv]", function (b) { b.addEventListener("click", function () { var x = A.learners.filter(function (y) { return y.k === b.getAttribute("data-sbv") && y.owner === b.getAttribute("data-sbo"); })[0]; if (x) sbView(x); }); });
  function bindTop() {
    each("[data-sbt]", function (b) { b.addEventListener("click", function () { SB.admTab = b.getAttribute("data-sbt"); renderSbAdmin(); }); });
    $("sbaref").addEventListener("click", function () { if (A.m) A.m.rows = null; if (A.inv) A.inv.rows = null; if (A.fb) A.fb.rows = null; SBUA.rows = null; SBA.all = null; if (typeof SBASM !== "undefined") SBASM.rows = null; sbAdmLoad(); sbMsgPoll(); });
    $("sbamail").addEventListener("click", function () { copyText(A.users.map(function (u) { return u.email; }).join(", "), $("copied")); var c = $("copied"); if (c) c.textContent = "כל הכתובות הועתקו."; });
    $("sbacsv").addEventListener("click", function () {
      var qq = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }, em = {}; A.users.forEach(function (u) { em[u.id] = u; });
      var rows = [["חשבון", "אימייל", "תלמיד", "סולם", "דרגה", "פעילות אחרונה", "קריאות", "משחקים", "תרגילי כתיבה", "דפי עבודה", "הצלחה בדפי עבודה (סולם כללי)"]].concat(A.learners.map(function (x) { var u = em[x.owner] || {}, ws = x.p.ws || []; return [u.full_name, u.email, x.p.name, x.p.sec === "write" ? "כתיבה" : "קריאה", x.p.level, x.last ? new Date(x.last).toLocaleDateString("he-IL") : "", (x.p.reads || []).length, (x.p.games || []).length, (x.p.writes || []).length, ws.length, ws.length ? gsAvg(ws.map(function (w) { return gsRec(w, x.p); })) + "%" : ""]; }));
      saveFile("סולמאות-כל-התלמידים-" + new Date().toISOString().slice(0, 10) + ".csv", "﻿" + rows.map(function (r) { return r.map(qq).join(","); }).join("\r\n"));
    });
  }
}
function alertNote(t) { var c = $("copied"); if (c) c.textContent = t; }
function sbStatusCell(u) {
  if (String(u.email).toLowerCase() === String(SB_CFG.admin).toLowerCase()) return 'מנהל';
  if (u.status === "new") return '<span class="sbst2 p">לא סיים הרשמה</span>';
  if (u.status === "pending") return '<span class="sbst2 p">ממתין</span> <button class="btn sm primary" data-sbst="approved" data-sbsu="' + esc(u.id) + '">אישור</button>';
  if (u.status === "blocked") return '<span class="sbst2 b">חסום</span> <button class="btn sm quiet" data-sbst="approved" data-sbsu="' + esc(u.id) + '">אישור</button>';
  return '<span class="sbst2 a">פעיל</span> <button class="btn sm quiet" data-sbst="blocked" data-sbsu="' + esc(u.id) + '">חסימה</button>';
}
function sbAdmTabs() {
  var T = [["ov", "סקירה ודוחות"], ["acc", "חשבונות"], ["lrn", "לומדים"], ["att", "נוכחות"], ["asm", "הערכות"], ["use", "שימוש באתר"], ["msg", "הודעות"], ["fb", "פניות ודירוגים"], ["ann", "מודעות והגדרות"], ["inv", "הזמנות"]];
  return '<div class="adm-tabs" role="tablist">' + T.map(function (x) { return '<button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === x[0]) + '" data-sbt="' + x[0] + '">' + x[1] + (x[0] === "acc" ? ' <span class="mbadge" id="sbaccb"' + (SB.pendN ? '' : ' hidden') + '>' + (SB.pendN || '') + '</span>' : '') + (x[0] === "msg" ? ' <span class="mbadge" id="sbmb2"' + (SB.unread ? '' : ' hidden') + '>' + (SB.unread || '') + '</span>' : '') + (x[0] === "fb" ? ' <span class="mbadge" id="sbfbb"' + (SB.fbNew ? '' : ' hidden') + '>' + (SB.fbNew || '') + '</span>' : '') + '</button>'; }).join("") + '</div>';
}
function sbLearnersHTML(L) {
  L = L.slice().sort(function (a, b) { return b.last - a.last; });
  return '<div class="tscroll"><table class="rgtable sbinner"><thead><tr><th>תלמיד</th><th>סולם</th><th>דרגה</th><th>פעילות אחרונה</th><th>קריאות</th><th>משחקים</th><th>דפי עבודה</th><th></th></tr></thead><tbody>' + L.map(function (x) {
    var p = x.p, ws = p.ws || [];
    return '<tr><td>' + esc(p.name) + '</td><td>' + secLabel(p) + '</td><td>' + p.level + '</td><td>' + (x.last ? new Date(x.last).toLocaleDateString("he-IL") : "—") + '</td><td>' + (p.reads || []).length + '</td><td>' + (p.games || []).length + '</td><td>' + ws.length + (ws.length ? ' · ' + gsAvg(ws.map(function (w) { return gsRec(w, p); })) + '%' : '') + '</td><td><button class="btn sm primary" data-sbv="' + esc(x.k) + '" data-sbo="' + esc(x.owner) + '">' + IC.chart + 'דוח מלא</button></td></tr>';
  }).join("") + '</tbody></table></div>';
}
function sbView(x) {
  SB.prev = { P: P, PA: PA, curId: curId, SEC: SEC, ROLE: ROLE, TEACH: TEACH, LSKEY: LSKEY, sel: SB.adm && SB.adm.sel };
  SB.ro = true; LSKEY = "sbro-view"; P = {}; P["sbro"] = norm(JSON.parse(JSON.stringify(x.p))); PA = P; curId = "sbro"; SEC = secOf(P.sbro); ROLE = null; TEACH = null;
  var u = (SB.adm.users.filter(function (y) { return y.id === x.owner; })[0] || {}); SB.roWho = P.sbro.name + " · " + (u.full_name || u.email || "");
  applySettings(); go(SEC === "write" ? "wstats" : "stats"); window.scrollTo(0, 0);
}
function sbViewEnd() {
  var pv = SB.prev; SB.ro = false; SB.prev = null;
  if (pv) { P = pv.P; PA = pv.PA; curId = null; SEC = null; ROLE = pv.ROLE; TEACH = pv.TEACH; LSKEY = pv.LSKEY; }
  try { LSO.rm.call(localStorage, "sbro-view"); } catch (e) {}
  applySettings(); V.view = "sbadmin"; render(); window.scrollTo(0, 0);
}
/* files: outside claude.ai a normal browser download works */
saveFile = function (name, data) {
  var note = $("copied"), ext = String(name).split(".").pop().toLowerCase();
  var type = { csv: "text/csv;charset=utf-8", html: "text/html;charset=utf-8", pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", txt: "text/plain;charset=utf-8" }[ext] || "application/octet-stream";
  try {
    var blob = data instanceof Blob ? data : new Blob([data], { type: type }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    if (note) note.textContent = "הקובץ ירד למחשב.";
  } catch (e) { if (note) note.textContent = "ההורדה לא הצליחה."; }
};
window.addEventListener("beforeunload", function (e) { if (SB.on && (SB.busy || Object.keys(SB.q).length)) { sbFlush(); e.preventDefault(); e.returnValue = ""; } });
function sbStart() {
  document.documentElement.setAttribute("dir", "rtl"); document.documentElement.setAttribute("lang", "he");
  ttsInit(); V.view = "load"; render();
  var C = window.SB_CFG || {};
  if (!window.supabase || !C.url || /YOUR-PROJECT/.test(C.url) || !C.anon || /YOUR-ANON/.test(C.anon)) {
    $("main").innerHTML = '<section class="card"><h1>חסרים פרטי החיבור ל־Supabase</h1><p>בתחילת הקובץ ממלאים את SUPABASE_URL ואת SUPABASE_ANON_KEY (מ־Supabase: Project Settings ← API), שומרים ומרעננים את הדף.</p></section>'; return;
  }
  sbHook();
  try { var dd = sbMakeDict(); if (dd) { DICT = dd; micInit(); } } catch (e) {}
  setInterval(sbMsgPoll, 60000);
  SB.cli = window.supabase.createClient(C.url, C.anon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sbCfgLoad(); ggCheck();
  var gg = ggBack();
  SB.cli.auth.onAuthStateChange(function (ev, session) {
    if (ev === "PASSWORD_RECOVERY") { SB.mode = "reset"; SB.msg = ""; SB.ok = ""; SB.user = session && session.user; V.view = "sbauth"; render(); }
  });
  try { var jq = new URLSearchParams(location.search).get("join"); if (jq && /^[0-9a-f]{40,80}$/i.test(jq)) { SB.joinTok = jq; SB.mode = "join"; history.replaceState(null, "", location.pathname + location.hash); } } catch (e) {}
  SB.cli.auth.getSession().then(function (r) {
    var s = r && r.data && r.data.session;
    if (SB.joinTok) { V.view = "sbauth"; render(); return; }
    if (s && SB.mode !== "reset") { SB.boot = !gg; sbEnter(s.user); } else if (gg) { SB.mode = "in"; SB.ok = ""; SB.msg = "הכניסה עם Google לא הושלמה. אפשר לנסות שוב, או להיכנס עם מייל."; V.view = "sbauth"; render(); } else if (SB.mode === "up") { V.view = "sbauth"; render(); } else if (SB.mode !== "reset" && !rmBoot()) doorGo();
  }, function () { doorGo(); });
}
