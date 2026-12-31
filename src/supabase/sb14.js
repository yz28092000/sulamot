/* ===== sb14: what every user did on every screen, and where they stopped (admin tab "שימוש באתר") =====
   One row per visit to a screen in usage_log: time on the screen, buttons, where in the exercise, finished or not.
   Never recorded: typed text, answers, names of learners, the content of messages and assessments, IP address. */
var ULG = { s: null, q: [], t: null, tok: "", seen: 0 };
Object.assign(SBV, { door: "מסך הכניסה", front: "מסך ראשי", shome: "המשימות של היום (בית התלמיד)", sarea: "האזור שלי (תלמיד)", plan: "תוכנית הלומד", lmap: "מפת הלמידה", card: "כרטיס הלומד", cardrep: "דוח כרטיס", rpt: "דוח להורים", me: "האזור האישי", mt: "מעלות התורה", wsprint: "הדפסת דפי עבודה", group: "שיעור קבוצתי", wsfolder: "תיקיית דפי עבודה", wman: "תוכן לכתיבה", wphoto: "צילום מחברת", tlogin: "כניסת מורה", sbwait: "המתנה לאישור", recs: "הקלטות", wiz: "כתיבה בשלבים", rprobe: "מבדק קריאה", wprobe: "מבדק כתיבה", wrev: "בדיקת כתיבה", wk: "דף שבועי", lform: "צורת האותיות", films: "סרטים", studio: "סרטים", stedit: "סרטים" });
var ULG_EX = { gplay: 1, ask: 1, wsdo: 1, wdo: 1, wiz: 1, read: 1, rprobe: 1, wprobe: 1 }, ULG_SENS = { sbmsg: 1, sbfb: 1, card: 1, recs: 1 };
function ulgWhere() {
  var v = V.view, d = "", pos = "";
  try {
    if (v === "gplay" && GAMES[GM.id]) { d = GAMES[GM.id].n; pos = GM.ph === "intro" ? "לפני ההתחלה" : (GM.ph === "play" && GM.n ? "שלב " + Math.min(GM.i + 1, GM.n) + " מתוך " + GM.n : ""); }
    else if ((v === "read" || v === "ask" || v === "sum") && STORY[G.sid]) { d = ST.indexOf(STORY[G.sid]) >= 0 ? STORY[G.sid].title : "קטע אישי"; if (v === "ask") pos = "שאלה " + (G.qi + 1) + " מתוך " + STORY[G.sid].q.length; }
    else if (v === "wsdo" && WS.sheet) { d = (WSC[WS.sheet.cat] || {}).n || ""; pos = "נענו " + Object.keys(WS.ans).length + " מתוך " + wsFlat().length; }
    else if (v === "tdash") { var b = document.querySelector('[data-tdt][aria-selected="true"]'); d = b ? b.textContent.replace(/[\d\s]+$/, "").trim() : ""; }
    else if (v === "plan" && typeof tfOn === "function" && tfOn()) d = (tfInfo(TF.cat || "now") || [])[1] || "";
    else if (v === "films") d = { st: "מבנה סיפור", lib: "סיפורים מהספרייה", my: "הסרטים שלי" }[FLK] || "";
    else if (v === "sbauth") d = { welcome: "פתיחה", "in": "כניסה", up: "בקשת הצטרפות", forgot: "שכחתי סיסמה", reset: "סיסמה חדשה", join: "השלמת הרשמה" }[SB.mode] || "";
  } catch (e) {}
  return { v: v, d: String(d || "").slice(0, 120), pos: pos };
}
function ulgOn() { return SB.cli && !SB.ro && V.view && V.view !== "load" && V.view !== "sbadmin" && !(typeof DEMO !== "undefined" && DEMO.on); }
function ulgCount(p) { var n = 0; ["reads", "games", "writes", "ws"].forEach(function (f) { n += ((p && p[f]) || []).length; }); return n; }
function ulgEnd(fin, next) {
  var S = ULG.s; ULG.s = null; if (!S) return;
  var done = S.done || (S.p && ulgCount(S.p) > S.c0) || (S.v === "ask" && next === "sum") || (S.v === "wdo" && next === "wsum");
  if (S.ms < 300 && !S.n && !fin) return;
  ULG.q.push({ ct: new Date(S.t0).toISOString(), user_id: S.u, sid: sbSid(), role: S.role, dev: sbDev(), lr: S.lr, view: S.v, detail: S.d || null, pos: done ? null : (S.pos || null), ms: Math.round(S.ms), n: S.n, dead: S.dead, done: !!done, fin: !!fin, acts: S.acts.length ? S.acts : null });
}
function ulgTick() {
  var now = Date.now(), dt = Math.min(now - (ulgTick.at || now), 2000); ulgTick.at = now;
  if (document.visibilityState === "hidden") return;
  if (!ulgOn()) { if (ULG.s) { ulgEnd(false); ulgSoon(); } return; }
  var w = ulgWhere(), S = ULG.s;
  if (S && (S.v !== w.v || S.d !== w.d)) { ulgEnd(false, w.v); ulgSoon(); S = null; }
  if (!S) {
    var p = typeof cur === "function" ? cur() : null, on = SB.on && SB.user;
    S = ULG.s = { v: w.v, d: w.d, pos: w.pos, t0: now, ms: 0, n: 0, dead: 0, acts: [], done: false, p: p, c0: ulgCount(p), u: on ? SB.user.id : null, role: typeof STUPV !== "undefined" && STUPV ? "preview" : (ROLE || (SB.on ? "account" : "guest")), lr: on && p && curId && !isGuest(curId) ? String(curId).slice(0, 40) : null };
  } else {
    if (w.pos) S.pos = w.pos;
    if (now - ULG.seen < 180000) S.ms += dt; /* three minutes without a touch: not counted */
  }
}
function ulgSoon() { clearTimeout(ULG.t); ULG.t = setTimeout(function () { ulgFlush(); }, 3000); }
function ulgFlush(bye) {
  clearTimeout(ULG.t); if (!ULG.q.length || !SB.cli) return Promise.resolve();
  var part = ULG.q.splice(0, 40), none = function () {};
  if (bye && window.fetch && SB_CFG.url && !window.__ulgNoKeep) { /* the page is closing: a request that outlives it */
    try { fetch(SB_CFG.url + "/rest/v1/usage_log", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: SB_CFG.anon, Authorization: "Bearer " + (SB.on && ULG.tok ? ULG.tok : SB_CFG.anon), Prefer: "return=minimal" }, body: JSON.stringify(part) }).catch(none); return Promise.resolve(); } catch (e) {}
  }
  return SB.cli.from("usage_log").insert(part).then(function () { if (ULG.q.length) ulgSoon(); }, none);
}
/* the name of a button, without names of people and without text that the learner wrote */
function ulgLabel(el) {
  if (ULG_SENS[V.view] || el.closest("#asmform,.asm-form,.asm-rep,[data-private]")) return "כפתור במסך";
  if (V.view === "tdash" && TD.tab === "asm") return "כפתור במסך";
  if (el.closest("#rwown")) return "מטלה מהצוות"; if (el.matches("[data-rwgo]")) return "על מה לעבוד: תלמיד"; if (el.matches("[data-tsk]")) { var ot = ((cur() || {}).tasks || []).filter(function (x) { return x.id === el.getAttribute("data-tsk"); })[0]; if (ot && ot.k === "own") return "מטלה מהצוות"; } /* the words of a home task are not recorded */
  if (el.matches("[data-openf],[data-playf]")) return "פתיחת סרט שלי"; if (el.matches(".mkitems [data-sel]")) return "בחירת פריט על הבמה"; if (el.matches(".s3lh")) return "שורה בתסריט";
  var t = "";
  if (el.matches("input,select,textarea")) { var lb = el.closest("label") || (el.id && document.querySelector('label[for="' + el.id + '"]')); t = "שדה: " + ((lb && (lb.querySelector("span") || lb).textContent) || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.type || ""); }
  else t = el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || el.id || "כפתור";
  t = t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean)[0] || "כפתור";
  t = t.replace(/\s+/g, " ").replace(/\S+@\S+/g, "[מייל]").replace(/\d{5,}/g, "[מספר]");
  var N = [SB.on ? sbName() : ""]; try { Object.keys(P).concat(Object.keys(PA)).forEach(function (k) { var p = P[k] || PA[k]; if (p && p.name) { N.push(p.name, p.name.split(" ")[0]); } }); } catch (e) {}
  N.filter(function (x) { return x && x.length > 1; }).sort(function (a, b) { return b.length - a.length; }).forEach(function (x) { t = t.split(x).join("[שם]"); });
  return t.slice(0, 50);
}
function ulgAct(o) {
  var S = ULG.s; if (!S) return; o.s = Math.round((Date.now() - S.t0) / 1000);
  var L = S.acts[S.acts.length - 1];
  if (L && !o.e && L.l === o.l) { L.c = (L.c || 1) + 1; if (Date.now() - (S.la || 0) < 900) { S.fast = (S.fast || 1) + 1; if (S.fast >= 3) L.r = 1; } else S.fast = 1; }
  else { S.fast = 1; if (S.acts.length < 60) S.acts.push(o); }
  S.la = Date.now();
}
document.addEventListener("click", function (e) {
  ULG.seen = Date.now(); if (!e.isTrusted && !window.__ulgAll) return;
  try {
    if (!ulgOn()) return; ulgTick(); var S = ULG.s; if (!S || !e.target.closest) return;
    var el = e.target.closest('button,a[href],summary,[role="button"],[role="tab"],[role="radio"],input,select,textarea,label');
    if (!el) { if (!ULG_EX[S.v] && !e.target.closest("canvas,svg,dialog") && !String(window.getSelection() || "")) S.dead++; return; }
    if (el.matches("label")) return; /* the click arrives again from the field itself */
    S.n++;
    if (ULG_EX[S.v] && !el.id && !el.closest("header,.crumb,.nav-row,footer")) { ulgAct({ l: "לחיצות בתוך התרגיל" }); return; }
    ulgAct({ l: ulgLabel(el) });
  } catch (x) {}
}, true);
["keydown", "scroll", "touchstart", "pointermove"].forEach(function (k) { document.addEventListener(k, function () { ULG.seen = Date.now(); }, { capture: true, passive: true }); });
window.addEventListener("error", function (e) { if (e && e.message) ulgAct({ e: String(e.message).slice(0, 140) }); });
window.addEventListener("unhandledrejection", function (e) { var m = e && e.reason && e.reason.message; if (m) ulgAct({ e: String(m).slice(0, 140) }); });
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { ulgTick.at = 0; ulgEnd(true); ulgFlush(true); } else { ULG.seen = Date.now(); ulgTick.at = Date.now(); } });
window.addEventListener("pagehide", function () { ulgEnd(true); ulgFlush(true); });
ULG.seen = Date.now(); setInterval(ulgTick, 500);
setInterval(function () { if (SB.cli && SB.on) SB.cli.auth.getSession().then(function (r) { ULG.tok = (r && r.data && r.data.session && r.data.session.access_token) || ""; }, function () {}); }, 20000);
(function () { var o = sbTrackFlush; sbTrackFlush = function () { var a = arguments, L = SB.on ? (ulgEnd(false), ulgFlush()) : null; return Promise.all([o.apply(this, a), L]); }; })();

/* ---------- the admin screens ---------- */
var ULA = { sub: "ov", rows: null, of: null, err: "", who: null, lr: "", btn: "", all: false };
function ulaName(x) { return (SBV[x.view] || x.view) + (x.detail && (x.view === "tdash" || x.view === "sbauth" || x.view === "films") ? ": " + x.detail : ""); }
function ulaMin(ms) { return ms == null ? "" : ms < 1000 ? "רגע" : ms < 60000 ? Math.round(ms / 1000) + " שנ׳" : (ms < 36e5 ? Math.round(ms / 6e4) + " דק׳" : (Math.round(ms / 36e4) / 10) + " שעות"); }
function ulaMed(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor((a.length - 1) / 2)] : null; }
/* sessions out of the detailed log; visits from before it existed come from usage_events (screens only) */
function ulaSessions() {
  var by = {}, own = {}, adm = SB.user && SB.user.id, out = [];
  (ULA.rows || []).forEach(function (r) { (by[r.sid] = by[r.sid] || { L: [], E: [] }).L.push({ t: +new Date(r.ct), view: r.view, detail: r.detail || "", ms: r.ms, n: r.n, dead: r.dead, done: r.done, pos: r.pos || "", acts: r.acts || [], lr: r.lr, role: r.role, u: r.user_id, dev: r.dev, full: 1 }); if (r.user_id) own[r.sid] = r.user_id; });
  (SBUA.rows || []).forEach(function (r) { (by[r.sid] = by[r.sid] || { L: [], E: [] }).E.push({ t: +new Date(r.at), view: r.view, detail: r.detail || "", ms: null, n: 0, dead: 0, done: false, pos: "", acts: [], lr: null, role: r.role, u: r.user_id, dev: r.dev }); if (r.user_id) own[r.sid] = r.user_id; });
  Object.keys(by).forEach(function (sid) {
    if (!SBUA.mine && own[sid] === adm) return;
    var b = by[sid], f = b.L.length ? Math.min.apply(null, b.L.map(function (x) { return x.t; })) : Infinity, R = b.E.filter(function (x) { return x.t < f - 5000; });
    R.forEach(function (x, i) { var nx = R[i + 1]; if (nx) x.ms = Math.min(nx.t - x.t, 6e5); });
    R = R.concat(b.L).filter(function (x) { return x.view !== "sbadmin"; }).sort(function (x, y) { return x.t - y.t; });
    var S = null, prev = null;
    R.forEach(function (x) {
      if (!S || x.t - prev > 18e5) { S = { sid: sid, u: null, v: [], a: x.t, dev: x.dev }; out.push(S); }
      var L = S.v[S.v.length - 1];
      if (L && L.view === x.view && L.detail === x.detail) { L.ms = (L.ms || 0) + (x.ms || 0); L.n += x.n; L.dead += x.dead; L.done = L.done || x.done; if (x.pos) L.pos = x.pos; L.acts = L.acts.concat(x.acts); L.full = L.full || x.full; } else S.v.push(Object.assign({}, x));
      if (x.u) S.u = x.u; prev = x.t + (x.ms || 0); S.b = prev;
    });
  });
  return out.filter(function (s) { return s.v.length; }).sort(function (x, y) { return y.a - x.a; });
}
var ULA_ACT = { read: "קריאת סיפור", ask: "שאלות הבנה", gplay: "משחקים", wsdo: "דפי עבודה", wdo: "תרגילי כתיבה" };
function ulaStats(SS) {
  var scr = {}, act = {}, it = {}, err = {}, rage = {}, first = [], ft = [], logged = 0, reach = 0;
  SS.forEach(function (s) {
    var hit = -1;
    s.v.forEach(function (x, i) {
      var k = ulaName(x), o = scr[k] = scr[k] || { k: k, n: 0, ms: [], out: 0, quick: 0, dead: 0, full: 0, btn: {} }; o.n++; if (x.ms) o.ms.push(x.ms); if (x.full) { o.full++; o.dead += x.dead; }
      if (i === s.v.length - 1) o.out++; else if (i && s.v[i + 1].view === s.v[i - 1].view && s.v[i + 1].detail === s.v[i - 1].detail && x.ms != null && x.ms < 8000) o.quick++;
      x.acts.forEach(function (a) { if (a.e) { var ek = k + " | " + a.e; err[ek] = (err[ek] || 0) + 1; return; } o.btn[a.l] = (o.btn[a.l] || 0) + (a.c || 1); if (a.r && !ULA_ACT[x.view]) { var rk = a.l + " (" + k + ")"; rage[rk] = (rage[rk] || 0) + 1; } });
      if (ULA_ACT[x.view]) {
        if (hit < 0) hit = i;
        if (x.full && x.role !== "preview") { var g = act[x.view] = act[x.view] || { n: 0, d: 0, pos: {} }, w = x.view + "|" + x.detail, y = it[w] = it[w] || { n: 0, d: 0, name: x.detail, v: x.view, pos: {} }; g.n++; y.n++; if (x.done) { g.d++; y.d++; } else if (x.pos) { g.pos[x.pos] = (g.pos[x.pos] || 0) + 1; y.pos[x.pos] = (y.pos[x.pos] || 0) + 1; } }
      }
    });
    if (s.u) { logged++; if (hit >= 0) { reach++; first.push(hit); ft.push(s.v[hit].t - s.a); } }
  });
  return { scr: Object.keys(scr).map(function (k) { return scr[k]; }).sort(function (a, b) { return b.n - a.n; }), act: act, it: Object.keys(it).map(function (k) { return it[k]; }), err: err, rage: rage, first: ulaMed(first), ft: ulaMed(ft), logged: logged, reach: reach, n: SS.length };
}
function ulaTop1(o) { var k = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0]; return k || ""; }
function ulaFind(T) {
  var F = [];
  if (T.logged >= 3) { if (T.reach / T.logged < 0.6) F.push([90, "רק ב־" + T.reach + " מתוך " + T.logged + " כניסות של משתמשים רשומים הגיעו לתרגול (סיפור, משחק, דף עבודה או כתיבה)."]); if (T.first > 5) F.push([80, "בדרך כלל עוברים " + T.first + " מסכים עד התרגול הראשון. כדאי לקצר את הדרך."]); }
  T.scr.forEach(function (o) {
    if (o.n >= 4 && o.out >= 3 && o.out / o.n >= 0.3) F.push([40 + o.out / o.n * 40, "במסך ׳" + o.k + "׳ עצרו ויצאו מהאתר " + o.out + " פעמים מתוך " + o.n + " ביקורים."]);
    if (o.quick >= 3 && o.quick / o.n >= 0.2) F.push([45, "במסך ׳" + o.k + "׳ חזרו אחורה תוך כמה שניות " + o.quick + " פעמים. אולי זה לא המסך שחיפשו."]);
    if (o.dead >= 5) F.push([35, "במסך ׳" + o.k + "׳ לחצו " + o.dead + " פעמים על מקום שאינו כפתור."]);
  });
  T.it.forEach(function (y) { if (y.n >= 3 && y.d / y.n < 0.5) F.push([50 + (1 - y.d / y.n) * 20, ULA_ACT[y.v] + ", ׳" + y.name + "׳: סיימו " + y.d + " מתוך " + y.n + (ulaTop1(y.pos) ? ". בדרך כלל עצרו ב: " + ulaTop1(y.pos) : "") + "."]); });
  Object.keys(T.rage).forEach(function (k) { F.push([42, "לחצו שוב ושוב ברצף על ׳" + k + "׳ (" + T.rage[k] + "). ייתכן שלא ראו שמשהו קרה."]); });
  Object.keys(T.err).forEach(function (k) { F.push([70, "תקלה בתוכנה במסך " + k.replace(" | ", ": ") + " (" + T.err[k] + ")."]); });
  return F.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10).map(function (x) { return x[1]; });
}
function ulaStop(SS) {
  var T = ulaStats(SS), F = ulaFind(T), pct = function (a, b) { return b ? Math.round(a / b * 100) + "%" : "—"; };
  var h = '<section class="tiles sbtiles">' + [["כניסות בתקופה", T.n], ["רשומים שהגיעו לתרגול", T.logged ? T.reach + " מתוך " + T.logged : "—"], ["מסכים עד התרגול הראשון", T.first == null ? "—" : T.first], ["זמן עד התרגול הראשון", T.ft == null ? "—" : ulaMin(T.ft)]].map(function (x) { return '<div class="tile"><span class="lab">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join("") + '</section>' +
    '<section class="card"><h3 style="margin-top:0">מה כדאי לבדוק</h3>' + (T.n < 20 ? '<p class="small">יש עדיין מעט כניסות בתקופה, ולכן אלה רמזים ולא מסקנות.</p>' : '') + (F.length ? '<ul class="ulafind">' + F.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' : '<p>לא נמצאו מקומות בולטים שבהם נעצרים.</p>') + '</section>';
  h += '<section class="card"><h3 style="margin-top:0">התחילו וסיימו</h3>' + (Object.keys(T.act).length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>פעילות</th><th>התחילו</th><th>סיימו</th><th>אחוז סיום</th><th>איפה עצרו בדרך כלל</th></tr></thead><tbody>' + Object.keys(T.act).map(function (k) { var a = T.act[k]; return '<tr><td>' + ULA_ACT[k] + '</td><td>' + a.n + '</td><td>' + a.d + '</td><td>' + pct(a.d, a.n) + '</td><td>' + esc(ulaTop1(a.pos) || "—") + '</td></tr>'; }).join("") + '</tbody></table></div>' : '<p>הנתון הזה נאסף מעכשיו, ויופיע אחרי הכניסות הבאות.</p>') + '</section>';
  h += '<section class="card"><h3 style="margin-top:0">כל המסכים</h3><div class="tscroll"><table class="rgtable"><thead><tr><th>מסך</th><th>ביקורים</th><th>זמן אופייני</th><th>יצאו מהאתר מכאן</th><th>חזרו מיד אחורה</th><th>לחיצות על מקום ריק</th></tr></thead><tbody>' + T.scr.map(function (o) { return '<tr><td>' + esc(o.k) + '</td><td>' + o.n + '</td><td>' + (ulaMin(ulaMed(o.ms)) || "—") + '</td><td>' + o.out + ' (' + pct(o.out, o.n) + ')</td><td>' + o.quick + '</td><td>' + (o.full ? o.dead : "—") + '</td></tr>'; }).join("") + '</tbody></table></div></section>';
  var B = T.scr.filter(function (o) { return Object.keys(o.btn).length; }), sel = B.filter(function (o) { return o.k === ULA.btn; })[0] || B[0];
  h += '<section class="card"><h3 style="margin-top:0">על מה לוחצים בכל מסך</h3>' + (sel ? '<label class="field"><span>מסך</span><select id="ulabtn">' + B.map(function (o) { return '<option' + (o === sel ? " selected" : "") + '>' + esc(o.k) + '</option>'; }).join("") + '</select></label>' + sbBars(sbTop(sel.btn, 20)) : '<p>הלחיצות נרשמות מעכשיו, ויופיעו אחרי הכניסות הבאות.</p>') + '</section>';
  return h;
}
function ulaWho(SS, A) {
  var em = {}, G0 = {}; A.users.forEach(function (u) { em[u.id] = u; });
  SS.forEach(function (s) { var k = s.u || "guest", g = G0[k] = G0[k] || { k: k, s: [], ms: 0, n: 0, d: 0, a: 0 }; g.s.push(s); s.v.forEach(function (x) { g.ms += x.ms || 0; g.n += x.n; if (ULA_ACT[x.view]) { g.a++; if (x.done) g.d++; } }); });
  var L = Object.keys(G0).map(function (k) { return G0[k]; }).sort(function (a, b) { return (a.k === "guest") - (b.k === "guest") || b.s[0].a - a.s[0].a; }), nm = function (k) { return k === "guest" ? "אורחים (לא נכנסו לחשבון)" : ((em[k] || {}).full_name || (em[k] || {}).email || "חשבון שנמחק"); };
  if (!ULA.who || !G0[ULA.who]) return '<section class="card"><h3 style="margin-top:0">מה עשה כל משתמש</h3>' + (L.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>משתמש</th><th>כניסות</th><th>זמן באתר</th><th>תרגולים שנפתחו</th><th>נעצר לאחרונה ב</th><th>כניסה אחרונה</th><th></th></tr></thead><tbody>' + L.map(function (g) { var v = g.s[0].v; return '<tr><td>' + esc(nm(g.k)) + '</td><td>' + g.s.length + '</td><td>' + ulaMin(g.ms) + '</td><td>' + g.a + '</td><td>' + esc(ulaName(v[v.length - 1])) + '</td><td>' + esc(sbWhen(g.s[0].a)) + '</td><td><button class="btn sm primary" data-ulaw="' + esc(g.k) + '">כל המסכים והפעולות</button></td></tr>'; }).join("") + '</tbody></table></div>' : '<p>אין כניסות בתקופה הזו.</p>') + '</section>';
  var g = G0[ULA.who], ln = {}; A.learners.forEach(function (x) { if (x.owner === g.k) ln[x.id] = x.p.name; });
  var lrs = {}; g.s.forEach(function (s) { s.v.forEach(function (x) { if (x.lr) lrs[x.lr] = 1; }); });
  var S = ULA.lr ? g.s.filter(function (s) { return s.v.some(function (x) { return x.lr === ULA.lr; }); }) : g.s, dv = { m: "טלפון", t: "טאבלט", d: "מחשב" }, rl = { teacher: "מורה", student: "תלמיד", preview: "המורה במסך התלמיד", account: "בחירת תפקיד", guest: "לפני כניסה" };
  return '<section class="card"><div class="adm-tools"><div><h3 style="margin:0">' + esc(nm(g.k)) + '</h3><p class="small">' + g.s.length + ' כניסות, ' + ulaMin(g.ms) + ' באתר. לוחצים על כניסה כדי לראות כל מסך וכל פעולה.</p></div><div class="nav-row"><button class="btn sm" id="ulaback">‹ לכל המשתמשים</button></div></div>' +
    (Object.keys(lrs).length ? '<label class="field"><span>לומד</span><select id="ulalr"><option value="">כולם</option>' + Object.keys(lrs).map(function (k) { return '<option value="' + esc(k) + '"' + (ULA.lr === k ? " selected" : "") + '>' + esc(ln[k] || "לומד שנמחק") + '</option>'; }).join("") + '</select></label>' : '') + '</section>' +
    S.slice(0, ULA.all ? 500 : 30).map(function (s, i) {
      var e = s.v[s.v.length - 1], tot = s.v.reduce(function (a, x) { return a + (x.ms || 0); }, 0);
      return '<details class="card ulases"' + (i ? '' : ' open') + '><summary><b>' + esc(new Date(s.a).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })) + '</b> <span>' + (dv[s.dev] || "") + ', ' + s.v.length + ' מסכים, ' + ulaMin(tot) + '. נעצר ב: ' + esc(ulaName(e)) + (e.detail && ulaName(e).indexOf(e.detail) < 0 ? " · " + esc(e.detail) : "") + (e.pos ? " · " + esc(e.pos) : "") + '</span></summary><ol class="ulapath">' + s.v.map(function (x, j) {
        return '<li' + (j === s.v.length - 1 ? ' class="end"' : '') + '><div><b>' + esc(ulaName(x)) + '</b>' + (x.detail && ulaName(x).indexOf(x.detail) < 0 ? ' · ' + esc(x.detail) : '') + ' <span class="small">' + esc(new Date(x.t).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })) + (x.ms ? ', ' + ulaMin(x.ms) : '') + (rl[x.role] ? ', ' + rl[x.role] : '') + (x.lr && ln[x.lr] ? ': ' + esc(ln[x.lr]) : '') + '</span>' + (ULA_ACT[x.view] && x.full ? (x.done ? ' <span class="ulatag ok">סיים</span>' : ' <span class="ulatag no">לא סיים' + (x.pos ? ': ' + esc(x.pos) : '') + '</span>') : '') + (j === s.v.length - 1 ? ' <span class="ulatag end">כאן נעצר</span>' : '') + '</div>' +
          (x.acts.length ? '<p class="ulaacts">' + x.acts.map(function (a) { return a.e ? '<span class="ulaer">תקלה: ' + esc(a.e) + '</span>' : '<span' + (a.r ? ' class="rg" title="לחיצות מהירות ברצף"' : '') + '>' + esc(a.l) + (a.c > 1 ? ' ×' + a.c : '') + '</span>'; }).join("") + '</p>' : (x.full ? '' : '<p class="small">מלפני שהתחלנו לרשום פעולות</p>')) + '</li>'; }).join("") + '</ol></details>'; }).join("") + (S.length > 30 && !ULA.all ? '<button class="btn" id="ulamore">כל ' + S.length + ' הכניסות</button>' : '');
}
(function () {
  var o = sbAdmUse;
  sbAdmUse = function (A) {
    o.apply(this, arguments);
    var host = $("sbtab"); if (!host || SB.admTab !== "use") return; var hd = host.firstElementChild; if (!hd) return;
    var tabs = document.createElement("div"); tabs.className = "adm-tabs"; tabs.setAttribute("role", "tablist");
    tabs.innerHTML = [["ov", "סקירה"], ["who", "מה עשה כל משתמש"], ["stop", "איפה עצרו"]].map(function (t) { return '<button class="adm-tab" role="tab" aria-selected="' + (ULA.sub === t[0]) + '" data-ula="' + t[0] + '">' + t[1] + '</button>'; }).join(""); hd.appendChild(tabs);
    each("[data-ula]", function (b) { b.addEventListener("click", function () { ULA.sub = b.getAttribute("data-ula"); ULA.who = null; ULA.lr = ""; sbAdmUse(A); }); });
    if (ULA.sub === "ov" || !SBUA.rows) return;
    while (hd.nextSibling) host.removeChild(hd.nextSibling);
    ["urep", "ucsv"].forEach(function (id) { var b = $(id); if (b) b.remove(); });
    var box = document.createElement("div"); box.id = "ulabox"; host.appendChild(box);
    if (ULA.of !== SBUA.rows) {
      box.innerHTML = '<section class="card"><p>טוען את הפעולות…</p></section>'; if (ULA.busy) return; ULA.busy = true; var R0 = SBUA.rows;
      sbAll(function () { return SB.cli.from("usage_log").select("ct,user_id,sid,role,dev,lr,view,detail,pos,ms,n,dead,done,acts").gte("at", new Date(SBUA.since || 0).toISOString()).order("id", { ascending: true }); })
        .then(function (r) { ULA.rows = r; ULA.err = ""; }, function (e) { ULA.rows = []; ULA.err = (e && e.message) || "שגיאה"; }).then(function () { ULA.busy = false; ULA.of = R0; if (V.view === "sbadmin" && SB.admTab === "use") sbAdmUse(A); });
      return;
    }
    var SS = ulaSessions();
    box.innerHTML = (ULA.err ? '<p class="sberr">הפעולות לא נטענו: ' + esc(ULA.err) + '</p>' : '') + (ULA.sub === "who" ? ulaWho(SS, A) : ulaStop(SS)) + '<div class="nav-row"><button class="btn sm" id="ulacsv">' + IC.save + 'ייצוא הפעולות לאקסל</button></div><p class="small">לא נרשמים טקסטים שהוקלדו, תשובות, או תוכן של הודעות והערכות. הרישום המפורט נמחק אחרי 180 יום.</p>';
    each("[data-ulaw]", function (b) { b.addEventListener("click", function () { ULA.who = b.getAttribute("data-ulaw"); ULA.lr = ""; ULA.all = false; sbAdmUse(A); window.scrollTo(0, 0); }); });
    if ($("ulaback")) $("ulaback").addEventListener("click", function () { ULA.who = null; sbAdmUse(A); });
    if ($("ulalr")) $("ulalr").addEventListener("change", function () { ULA.lr = this.value; sbAdmUse(A); });
    if ($("ulamore")) $("ulamore").addEventListener("click", function () { ULA.all = true; sbAdmUse(A); });
    if ($("ulabtn")) $("ulabtn").addEventListener("change", function () { ULA.btn = this.value; var y = window.scrollY; sbAdmUse(A); window.scrollTo(0, y); });
    $("ulacsv").addEventListener("click", function () {
      var em = {}, qq = function (v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; A.users.forEach(function (u) { em[u.id] = u; });
      var rows = [["משתמש", "אימייל", "מועד", "מסך", "פרט", "שניות במסך", "לחיצות", "סיים", "איפה עצר", "מסך אחרון בכניסה", "פעולות"]];
      SS.forEach(function (s) { var u = em[s.u] || {}; s.v.forEach(function (x, j) { rows.push([s.u ? u.full_name || "" : "אורח", u.email || "", new Date(x.t).toLocaleString("he-IL"), ulaName(x), x.detail, x.ms == null ? "" : Math.round(x.ms / 1000), x.n, ULA_ACT[x.view] ? (x.done ? "כן" : "לא") : "", x.pos, j === s.v.length - 1 ? "כן" : "", x.acts.map(function (a) { return a.e ? "תקלה: " + a.e : a.l + (a.c > 1 ? " ×" + a.c : ""); }).join(" › ")]); }); });
      saveFile("סולמאות-פעולות-" + new Date().toISOString().slice(0, 10) + ".csv", "\ufeff" + rows.map(function (r) { return r.map(qq).join(","); }).join("\r\n"));
    });
  };
  var st = document.createElement("style");
  st.textContent = "#ulabox{display:grid;gap:14px;margin-top:14px;grid-template-columns:minmax(0,1fr)}#ulabox>*{margin:0}.ulafind{margin:0;padding-inline-start:1.2em;display:grid;gap:8px;line-height:1.6}.ulases{display:block}.ulases summary{cursor:pointer;line-height:1.6}.ulapath{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:0}.ulapath li{border-inline-start:3px solid var(--line);padding:0 16px 14px 0;padding-inline:16px 0;position:relative;line-height:1.6}.ulapath li::before{content:'';position:absolute;inset-inline-start:-8px;top:8px;width:13px;height:13px;border-radius:50%;background:var(--btn)}.ulapath li.end::before{background:#F2BC4B}.ulatag{display:inline-block;border-radius:99px;padding:0 10px;font-size:.85rem;font-weight:700;background:var(--lx);color:var(--ink)}.ulatag.ok{background:var(--good-soft);color:var(--good)}.ulatag.no{background:#FDECEA;color:#8C2A1E}.ulatag.end{background:#F2BC4B;color:#1C1A3C}.ulaacts{margin:4px 0 0;display:flex;flex-wrap:wrap;gap:6px}.ulaacts span{border:1px solid var(--line);border-radius:10px;padding:1px 9px;font-size:.9rem}.ulaacts .rg{border-color:#B45309;color:#8A3F06}.ulaacts .ulaer{border-color:#C0392B;color:#8C2A1E;overflow-wrap:anywhere}";
  document.head.appendChild(st);
})();

/* ---------- tasks the teacher sent from another device, while the learner is inside (once a minute) ---------- */
function stuTaskPoll() {
  if (!SB.on || SB.ro || !SB.cli || !SB.user || document.hidden || !stuLean() || (typeof SHARED === "object" && SHARED[curId])) return;
  var id = curId;
  return SB.cli.from("user_data").select("v").eq("owner_id", SB.user.id).eq("k", LSKEY + "#" + id).then(function (r) {
    var v = r && !r.error && r.data && r.data[0] && r.data[0].v;
    if (v && curId === id && stuLean() && V.view !== "gplay") stuTasksIn(P[id], v.tasks);
  }, function () {});
}
setInterval(stuTaskPoll, 60000);
