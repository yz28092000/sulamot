/* ---------- admin tab: who may use מעלות התורה (teachers by account, learners one by one) ---------- */
var SBMT = { q: "", open: {}, msg: "" };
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
    '<p class="small" id="mtam" role="status">' + esc(SBMT.msg) + '</p></section>';
  h += '<section class="card">' + (us.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>חשבון</th><th>אימייל</th><th>הרשאה למורה</th><th>תלמידים עם הרשאה</th><th></th></tr></thead><tbody>' + us.map(function (u) {
    var L = (byU[u.id] || []).slice().sort(function (a, b) { return a.p.name.localeCompare(b.p.name, "he"); }), ok = C.acc.indexOf(u.id) >= 0;
    var nOk = L.filter(function (x) { return C.lrn.indexOf(u.id + ":" + x.id) >= 0; }).length, open = !!SBMT.open[u.id] || (!!q && L.some(function (x) { return x.p.name.toLowerCase().indexOf(q) >= 0; }));
    return '<tr><td>' + esc(u.full_name || "—") + ' ' + jobTag(u.job) + '</td><td dir="ltr">' + esc(u.email) + '</td>' +
      '<td><label class="mtck"><input type="checkbox" data-mtacc="' + esc(u.id) + '"' + (ok ? ' checked' : '') + '> ' + (ok ? 'יש הרשאה' : 'אין הרשאה') + '</label></td>' +
      '<td>' + nOk + ' מתוך ' + L.length + '</td><td>' + (L.length ? '<button class="btn sm' + (open ? ' primary' : '') + '" data-mtopen="' + esc(u.id) + '">' + (open ? 'סגירה' : 'התלמידים') + '</button>' : '<span class="small">אין תלמידים</span>') + '</td></tr>' +
      (open && L.length ? '<tr><td colspan="5"><div class="nav-row" style="margin:4px 0 8px"><button class="btn sm" data-mtall="' + esc(u.id) + '" data-v="1">הרשאה לכל התלמידים</button><button class="btn sm quiet" data-mtall="' + esc(u.id) + '" data-v="0">ביטול לכולם</button></div><div class="mtlrn">' +
        L.map(function (x) { var k = u.id + ":" + x.id; return '<label class="mtck"><input type="checkbox" data-mtlrn="' + esc(k) + '"' + (C.lrn.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(x.p.name) + '</label>'; }).join("") + '</div></td></tr>' : '');
  }).join("") + '</tbody></table></div>' : '<p class="small">אין חשבונות שמתאימים לחיפוש.</p>') + '</section>';
  host.innerHTML = h + '<style>.mtck{display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}.mtck input{width:20px;height:20px}.mtlrn{display:flex;flex-wrap:wrap;gap:10px 22px;padding:4px 2px}</style>';

  var qi = $("mtq"); qi.addEventListener("input", function () { SBMT.q = qi.value; var pos = qi.selectionStart; sbAdmMT(A); var n = $("mtq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
  each("[data-mtopen]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-mtopen"); SBMT.open[id] = !SBMT.open[id]; sbAdmMT(A); }); });
  /* every change re-reads the newest settings first, so lessons edited elsewhere are kept */
  function change(fn) {
    each("[data-mtacc],[data-mtlrn],[data-mtall]", function (e) { e.disabled = true; });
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
