/* ---------- admin tab: who may use מעלות התורה (teachers by account, learners one by one) ---------- */
var SBMT = { q: "", open: {}, msg: "", nm: "" };
/* names typed by the admin, one per line or separated by commas */
function sbMtNames(t) { return String(t || "").split(/[\n,،;]+/).map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(Boolean); }
/* everyone whose name matches: accounts (teachers) by name or email, learners by name */
function sbMtFind(A, names) {
  var adm = String(SB_CFG.admin).toLowerCase(), em = {}, out = [];
  A.users.forEach(function (u) { em[u.id] = u; });
  names.forEach(function (n) {
    var q = n.toLowerCase();
    A.users.forEach(function (u) { if (String(u.email).toLowerCase() === adm || u.status === "blocked") return; if ((u.full_name || "").toLowerCase().indexOf(q) >= 0 || String(u.email).toLowerCase() === q) out.push({ t: "acc", k: u.id, n: u.full_name || u.email, sub: u.email, ex: (u.full_name || "").trim().toLowerCase() === q || String(u.email).toLowerCase() === q }); });
    A.learners.forEach(function (x) { var u = em[x.owner]; if (!u || String(u.email).toLowerCase() === adm) return; if (x.p.name.toLowerCase().indexOf(q) >= 0) out.push({ t: "lrn", k: x.owner + ":" + x.id, n: x.p.name, sub: "תלמיד של " + (u.full_name || u.email), ex: x.p.name.trim().toLowerCase() === q }); });
  });
  var seen = {}; return out.filter(function (r) { var id = r.t + r.k; if (seen[id]) return false; seen[id] = 1; return true; });
}
(function () {
  var oT = sbAdmTabs;
  sbAdmTabs = function () { return oT().replace(/<\/div>\s*$/, '<button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === "mt") + '" data-sbt="mt">מעלות התורה</button></div>'); };
  var oR = renderSbAdmin;
  renderSbAdmin = function () {
    if (SB.admTab === "mt" && SB.adm && !SB.adm.loading && !SB.adm.err) {
      SB.admTab = "__x"; oR.apply(this, arguments); SB.admTab = "mt";
      var m = $("main"), tabs = m.querySelector(".adm-tabs"); if (!tabs) return;
      tabs.outerHTML = sbAdmTabs();
      each("[data-sbt]", function (b) { b.addEventListener("click", function () { SB.admTab = b.getAttribute("data-sbt"); renderSbAdmin(); }); });
      var after = m.querySelector(".adm-tabs"); while (after.nextSibling) after.nextSibling.remove();
      after.insertAdjacentHTML("afterend", '<div id="sbtab"></div>');
      if (!MT.ok) { $("sbtab").innerHTML = '<section class="card"><p>טוען…</p></section>'; mtLoad(function () { if (SB.admTab === "mt") renderSbAdmin(); }); return; }
      sbAdmMT(SB.adm);
      return;
    }
    oR.apply(this, arguments);
  };
})();

function sbAdmMT(A) {
  var host = $("sbtab"); if (!host) return;
  var C = MT.cfg, adm = String(SB_CFG.admin).toLowerCase(), q = SBMT.q.trim().toLowerCase();
  var byU = {}; A.learners.forEach(function (x) { (byU[x.owner] = byU[x.owner] || []).push(x); });
  var us = A.users.filter(function (u) { return String(u.email).toLowerCase() !== adm && u.status !== "blocked"; })
    .filter(function (u) { return !q || ((u.email || "") + " " + (u.full_name || "")).toLowerCase().indexOf(q) >= 0 || (byU[u.id] || []).some(function (x) { return x.p.name.toLowerCase().indexOf(q) >= 0; }); })
    .sort(function (a, b) { return (a.full_name || a.email || "").localeCompare(b.full_name || b.email || "", "he"); });
  var nAcc = C.acc.length, nLrn = C.lrn.length;
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">הרשאות למעלות התורה</h2><p class="small">רק מי שמסומן כאן רואה את מעלות התורה. מורה מקבל הרשאה לפי החשבון, ותלמיד מקבל הרשאה אישית. מי שאין לו הרשאה לא רואה את הכפתור ולא את המדור.</p></div></div>' +
    '<p>' + (C.on ? '<span class="sbst2 a">המדור פועל</span>' : '<span class="sbst2 p">המדור כבוי</span> <span class="small">גם מי שיש לו הרשאה לא יראה אותו עד שמפעילים אותו במסך ניהול מעלות התורה.</span>') + '</p>' +
    '<p class="small">' + nAcc + ' חשבונות מורים ו־' + nLrn + ' תלמידים עם הרשאה.</p>' +
    '<label class="field adm-q"><span class="vh">חיפוש</span><input id="mtq" placeholder="חיפוש לפי שם, מייל או שם תלמיד" value="' + esc(SBMT.q) + '"></label>' +
    '<p class="small" id="mtam" role="status">' + esc(SBMT.msg) + '</p></section>' +
    '<section class="card"><h3 style="margin-top:0">הרשאה לפי שם</h3><p class="small">כותבים שם של מורה או של תלמיד (אפשר כמה שמות, בשורות נפרדות או עם פסיקים). מופיעים כל מי שמתאים, ולוחצים על הכפתור ליד כל אחד. "מתן הרשאה לכל ההתאמות המדויקות" נותן הרשאה לכל מי שהשם שלו זהה בדיוק למה שנכתב.</p>' +
    '<label class="field"><span class="vh">שמות</span><textarea id="mtnm" rows="2" placeholder="למשל: משה כהן, יוסי לוי">' + esc(SBMT.nm) + '</textarea></label><div id="mtnmres"></div></section>';
  h += '<section class="card">' + (us.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>חשבון</th><th>אימייל</th><th>הרשאה למורה</th><th>תלמידים עם הרשאה</th><th></th></tr></thead><tbody>' + us.map(function (u) {
    var L = (byU[u.id] || []).slice().sort(function (a, b) { return a.p.name.localeCompare(b.p.name, "he"); }), ok = C.acc.indexOf(u.id) >= 0;
    var nOk = L.filter(function (x) { return C.lrn.indexOf(u.id + ":" + x.id) >= 0; }).length, open = !!SBMT.open[u.id] || (!!q && L.some(function (x) { return x.p.name.toLowerCase().indexOf(q) >= 0; }));
    return '<tr><td>' + esc(u.full_name || "—") + ' ' + jobTag(u.job) + '</td><td dir="ltr">' + esc(u.email) + '</td>' +
      '<td><label class="mtck"><input type="checkbox" data-mtacc="' + esc(u.id) + '"' + (ok ? ' checked' : '') + '> ' + (ok ? 'יש הרשאה' : 'אין הרשאה') + '</label></td>' +
      '<td>' + nOk + ' מתוך ' + L.length + '</td><td>' + (L.length ? '<button class="btn sm' + (open ? ' primary' : '') + '" data-mtopen="' + esc(u.id) + '">' + (open ? 'סגירה' : 'התלמידים') + '</button>' : '<span class="small">אין תלמידים</span>') + '</td></tr>' +
      (open && L.length ? '<tr><td colspan="5"><div class="nav-row" style="margin:4px 0 8px"><button class="btn sm" data-mtall="' + esc(u.id) + '" data-v="1">הרשאה לכל התלמידים</button><button class="btn sm quiet" data-mtall="' + esc(u.id) + '" data-v="0">ביטול לכולם</button></div><div class="mtlrn">' +
        L.map(function (x) { var k = u.id + ":" + x.id; return '<label class="mtck"><input type="checkbox" data-mtlrn="' + esc(k) + '"' + (C.lrn.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(x.p.name) + '</label>'; }).join("") + '</div></td></tr>' : '');
  }).join("") + '</tbody></table></div>' : '<p class="small">אין חשבונות שמתאימים לחיפוש.</p>') + '</section>';
  host.innerHTML = h + '<style>.mtck{display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}.mtck input{width:20px;height:20px}#mtnm{font:inherit;font-size:1rem;width:100%;min-height:3.2em;padding:10px 12px;border-radius:12px}.mtlrn{display:flex;flex-wrap:wrap;gap:10px 22px;padding:4px 2px}</style>';

  function nmRes() {
    var host2 = $("mtnmres"); if (!host2) return; var names = sbMtNames(SBMT.nm);
    if (!names.length) { host2.innerHTML = ""; return; }
    var R = sbMtFind(A, names), ex = R.filter(function (r) { return r.ex && (r.t === "acc" ? C.acc : C.lrn).indexOf(r.k) < 0; });
    host2.innerHTML = (R.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>סוג</th><th>פרטים</th><th>הרשאה</th></tr></thead><tbody>' + R.map(function (r) {
      var on = (r.t === "acc" ? C.acc : C.lrn).indexOf(r.k) >= 0;
      return '<tr><td><b>' + esc(r.n) + '</b></td><td>' + (r.t === "acc" ? "מורה (חשבון)" : "תלמיד") + '</td><td' + (r.t === "acc" ? ' dir="ltr"' : '') + '>' + esc(r.sub) + '</td><td><button class="btn sm' + (on ? ' quiet' : ' primary') + '" data-mtnmt="' + r.t + '" data-mtnmk="' + esc(r.k) + '" data-v="' + (on ? 0 : 1) + '">' + (on ? 'ביטול הרשאה' : 'מתן הרשאה') + '</button>' + (on ? ' <span class="sbst2 a">יש הרשאה</span>' : '') + '</td></tr>';
    }).join("") + '</tbody></table></div>' : '<p class="small">לא נמצא אף אחד בשם הזה.</p>') +
      (ex.length ? '<div class="nav-row" style="margin-top:8px"><button class="btn primary" id="mtnmall">מתן הרשאה לכל ההתאמות המדויקות (' + ex.length + ')</button></div>' : '');
    each("[data-mtnmt]", function (b) { b.addEventListener("click", function () { var t = b.getAttribute("data-mtnmt"), k = b.getAttribute("data-mtnmk"), on = b.getAttribute("data-v") === "1"; change(function (c) { setIn(t === "acc" ? c.acc : c.lrn, k, on); }); }); });
    var all = $("mtnmall"); if (all) all.addEventListener("click", function () { change(function (c) { ex.forEach(function (r) { setIn(r.t === "acc" ? c.acc : c.lrn, r.k, true); }); }); });
  }
  nmRes();
  var nmi = $("mtnm"); nmi.addEventListener("input", function () { SBMT.nm = nmi.value; nmRes(); });
  var qi = $("mtq"); qi.addEventListener("input", function () { SBMT.q = qi.value; var pos = qi.selectionStart; sbAdmMT(A); var n = $("mtq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
  each("[data-mtopen]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-mtopen"); SBMT.open[id] = !SBMT.open[id]; sbAdmMT(A); }); });
  /* every change re-reads the newest settings first, so lessons edited elsewhere are kept */
  function change(fn) {
    each("[data-mtacc],[data-mtlrn],[data-mtall],[data-mtnmt],#mtnmall", function (e) { e.disabled = true; });
    SBMT.msg = "שומר…"; var st = $("mtam"); if (st) st.textContent = SBMT.msg;
    mtLoad(function () {
      var c = mtNorm(JSON.parse(JSON.stringify(MT.cfg))); fn(c); c = mtNorm(c);
      mtSave(c).then(function () { MT.cfg = c; SBMT.msg = "נשמר."; sbAdmMT(A); }, function () { SBMT.msg = "השמירה לא הצליחה. נסו שוב."; sbAdmMT(A); });
    });
  }
  function setIn(arr, k, on) { var i = arr.indexOf(k); if (on && i < 0) arr.push(k); if (!on && i >= 0) arr.splice(i, 1); }
  each("[data-mtacc]", function (e) { e.addEventListener("change", function () { var id = e.getAttribute("data-mtacc"), on = e.checked; change(function (c) { setIn(c.acc, id, on); }); }); });
  each("[data-mtlrn]", function (e) { e.addEventListener("change", function () { var k = e.getAttribute("data-mtlrn"), on = e.checked; change(function (c) { setIn(c.lrn, k, on); }); }); });
  each("[data-mtall]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-mtall"), on = b.getAttribute("data-v") === "1";
    var ks = A.learners.filter(function (x) { return x.owner === id; }).map(function (x) { return id + ":" + x.id; });
    change(function (c) { ks.forEach(function (k) { setIn(c.lrn, k, on); }); });
  }); });
}
