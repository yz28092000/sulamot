/* =====================================================================
   Site only: a learner enters from any computer with his name and his six-digit code.
   Nobody is signed in there. Everything goes through the Edge function "learner" (supabase/functions/learner):
   it returns only what the learner's screens need and saves only what a learner may change.
   Nothing about the learner is written to the browser; the visit ends with the tab, on "יציאה", or after 12 hours.
   ===================================================================== */
var RM = { on: false, tok: null, id: null, ver: null, base: null, dirty: false, busy: null, t: null, bad: 0 };
function rmCall(b) { return SB.cli.functions.invoke("learner", { body: b }).then(function (r) { if (!r || r.error || !r.data) throw new Error("net"); return r.data; }); }
function rmTok(v) { try { if (v) sessionStorage.setItem("rm_tok", v); else sessionStorage.removeItem("rm_tok"); } catch (e) {} }
function rmEnter(tok, d) {
  Object.keys(P).forEach(function (k) { delete P[k]; }); PA = P; P[d.id] = sbNormed(d.v);
  RM.on = true; RM.tok = tok; RM.id = d.id; RM.ver = d.ver; RM.base = JSON.stringify(P[d.id]); RM.dirty = false; RM.bad = 0; rmTok(tok);
  ROLE = null; TEACH = null; SL.t = null; NAVH = []; studentIn({ id: "", n: "", code: "" }, d.id); NAVH = []; window.scrollTo(0, 0);
}
/* the server has a newer state (a task from the teacher, or another device): the two are merged */
function rmMerge(d) { var v = sbNormed(d.v), ch = sbMerge3(JSON.parse(RM.base), P[RM.id], v); RM.base = JSON.stringify(v); RM.ver = d.ver; return ch; }
function rmQueue() { RM.dirty = true; clearTimeout(RM.t); RM.t = setTimeout(rmSave, 900); }
function rmSave() {
  clearTimeout(RM.t); if (RM.busy) return RM.busy.then(function () { return RM.dirty && RM.on ? rmSave() : null; });
  if (!RM.on || !RM.dirty) return Promise.resolve();
  var tok = RM.tok, tries = 0;
  function one() {
    var j = JSON.stringify(P[RM.id]); RM.dirty = false;
    return rmCall({ a: "save", token: tok, ver: RM.ver, v: JSON.parse(j) }).then(function (d) {
      if (tok !== RM.tok) return;
      if (d.ok) { RM.ver = d.ver; RM.base = j; RM.bad = 0; setBanner(""); return; }
      if (d.conflict && tries++ < 5) return (d.v ? Promise.resolve(d) : rmCall({ a: "load", token: tok })).then(function (x) { if (x.error) throw new Error(x.error); rmMerge(x); return one(); });
      throw new Error(d.error || "net");
    });
  }
  RM.busy = one().then(function () { RM.busy = null; }, function (e) {
    RM.busy = null; if (tok !== RM.tok) return; if (e.message === "ended") { rmLeave("הכניסה הסתיימה. נכנסים שוב עם השם והקוד."); return; }
    RM.dirty = true; RM.bad++; setBanner("אין כרגע חיבור. ההתקדמות תישמר כשהחיבור יחזור. לא סוגרים את החלון."); RM.t = setTimeout(rmSave, Math.min(60000, 4000 * RM.bad));
  });
  return RM.busy;
}
function rmClear() {
  clearTimeout(RM.t); if (RM.id) delete P[RM.id]; RM.on = false; RM.tok = RM.id = RM.ver = RM.base = null; RM.dirty = false; rmTok(null); setBanner("");
  try { LSO.rm.call(localStorage, "slm_stu"); sbClearLocal(); } catch (e) {}
}
function rmLeave(msg) { rmClear(); ROLE = null; STU = null; curId = null; SEC = null; NAVH = []; frStu(null); applySettings(); FR.code = false; FR.ready = false; RM.msg = msg || ""; $("main").innerHTML = ""; V.view = "slogin"; render(); }
/* leaving: first save, then close the visit on the server */
function rmExit(next) {
  if (RM.leaving) return; RM.leaving = true; var tok = RM.tok, done = function () { RM.leaving = false; rmClear(); rmCall({ a: "out", token: tok }).then(null, function () {}); next(); };
  if (!RM.dirty && !RM.busy) { done(); return; }
  setBanner("שומרים…"); rmSave().then(function () { if (!RM.dirty || !RM.on) { done(); return; }
    RM.leaving = false; if (confirm("ההתקדמות האחרונה עוד לא נשמרה, כי אין חיבור. לצאת בכל זאת?")) done(); });
}
function rmBoot() {
  var tok = null; try { tok = sessionStorage.getItem("rm_tok"); } catch (e) {} if (!tok) return false;
  rmCall({ a: "load", token: tok }).then(function (d) { if (d.v) rmEnter(tok, d); else { rmTok(null); doorGo(); } }, function () { doorGo(); }); return true;
}
/* once a minute: tasks the teacher sent meanwhile */
function rmPoll() {
  if (!RM.on || RM.dirty || RM.busy || document.hidden || ["shome", "sarea", "library", "games", "worksheets", "wpick", "films"].indexOf(V.view) < 0) return Promise.resolve();
  var tok = RM.tok; return rmCall({ a: "load", token: tok, ver: RM.ver }).then(function (d) {
    if (tok !== RM.tok || RM.dirty || RM.busy) return; if (d.error === "ended") { rmLeave("הכניסה הסתיימה. נכנסים שוב עם השם והקוד."); return; }
    if (d.v && rmMerge(d)) render(true);
  }, function () {});
}
setInterval(rmPoll, 60000);
document.addEventListener("visibilitychange", function () { if (RM.on && document.hidden && RM.dirty) rmSave(); });
window.addEventListener("beforeunload", function (e) { if (RM.on && RM.dirty) { rmSave(); e.preventDefault(); e.returnValue = ""; } });
(function () {
  var p = persist; persist = function (id) { if (RM.on) { if (id === RM.id) rmQueue(); return; } return p.apply(this, arguments); };
  var l = lsWrite; lsWrite = function () { if (RM.on) return; return l.apply(this, arguments); };
  var s = studentIn; studentIn = function () { var r = s.apply(this, arguments), id = curId;
    if (RM.on) { try { LSO.rm.call(localStorage, "slm_stu"); } catch (e) {} frStu(null); }
    /* on the teacher's device: what the learner did meanwhile on another computer */
    else if (SB.on && ROLE === "student" && !isGuest(id) && !(typeof DEMO !== "undefined" && DEMO.on)) sbSharePull([id]).then(function (c) { if (c.length && curId === id) { persist(id); if (V.view === "shome" || V.view === "sarea") render(true); } }, function () {});
    return r; };
  var d = doorGo; doorGo = function () { if (RM.on) { rmExit(function () { d(); }); return; } return d.apply(this, arguments); };
  var f = frontGo; frontGo = function () { if (RM.on) { rmExit(function () { f(); }); return; } return f.apply(this, arguments); };
  var c = cttsActive; cttsActive = function () { return RM.on ? !!(CTTS.on && SB.cli) : c.apply(this, arguments); }; /* recordings that are ready */
  var b = recBlocked; recBlocked = function () { return RM.on || b.apply(this, arguments); }; /* no recordings folder without an account */
  var g = recGet; recGet = function (x) { if (!RM.on) return g.apply(this, arguments); return rmCall({ a: "file", token: RM.tok, ref: x.id }).then(function (r) { if (!r.url) throw { code: "missing" }; return fetch(r.url).then(function (q) { if (!q.ok) throw { code: "missing" }; return q.blob(); }); }); };
  /* the learners' entrance on a device where nobody is signed in */
  var o = renderSLogin; renderSLogin = function () {
    if (SB.on) return o.apply(this, arguments);
    if (document.querySelector("#main .frlog #rmcode")) return;
    $("main").innerHTML = '<section class="card tlog frlog"><h1>כניסת תלמידים</h1><form id="rmform" novalidate><label class="field"><span>איך קוראים לך?</span><input id="rmname" autocomplete="off" spellcheck="false" maxlength="40" aria-describedby="frmsg"></label>' +
      '<label class="field"><span>הקוד שלך, 6 ספרות</span><input id="rmcode" autocomplete="off" inputmode="numeric" dir="ltr" maxlength="9" aria-describedby="frmsg"></label><p id="frmsg" role="alert">' + esc(RM.msg || "") + '</p><button class="btn primary lg" type="submit" id="rmgo">כניסה</button></form><p class="small">את הקוד מקבלים מהמורה.</p></section>'; RM.msg = "";
    $("rmname").focus();
    $("rmform").addEventListener("submit", function (e) {
      e.preventDefault(); var n = $("rmname").value.trim(), c = $("rmcode").value.replace(/\D/g, ""), m = $("frmsg"), b = $("rmgo");
      if (frNorm(n).length < 2) { m.textContent = "כותבים את השם."; $("rmname").focus(); return; } if (c.length !== 6) { m.textContent = "בקוד יש 6 ספרות."; $("rmcode").focus(); return; }
      b.disabled = true; m.textContent = "רגע, נכנסים…";
      rmCall({ a: "login", name: n, code: c }).then(function (d) {
        if (V.view !== "slogin") { if (d.token) rmCall({ a: "out", token: d.token }).then(null, function () {}); return; }
        if (d.token) { rmEnter(d.token, d); return; } b.disabled = false;
        m.textContent = d.error === "bad" ? "השם או הקוד לא נכונים. בודקים ומנסים שוב." : d.error === "slow" ? "היו יותר מדי ניסיונות. מנסים שוב מאוחר יותר, או מבקשים עזרה מהמורה." : "הכניסה לא הצליחה. מנסים שוב בעוד רגע."; if (d.error === "bad") $("rmcode").select();
      }, function () { b.disabled = false; m.textContent = "אין חיבור כרגע. בודקים את האינטרנט ומנסים שוב."; });
    });
  };
})();
