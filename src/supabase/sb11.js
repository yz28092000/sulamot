/* ===== sb11: institutions — principals, staff and the institution's own dashboard (site only) =====
   A principal names one or more institutions at registration (or in the personal area, tab "המוסדות שלי"), and the site admin verifies them.
   Staff join an institution by name; their learners are then visible, read only, to the verified principal. */
var INST = { mine: null, names: null, cur: "", tab: "ov", data: {}, busy: false, err: "", q: "", tch: "" };
function instLoadMine(cb) {
  if (!SB.on || !SB.user) { INST.mine = []; if (cb) cb(); return; }
  SB.cli.from("inst_members").select("inst,role,ok,created_at").eq("user_id", SB.user.id).order("created_at").then(function (r) { INST.mine = (r && r.data) || []; if (cb) cb(); }, function () { INST.mine = []; if (cb) cb(); });
}
function instNames(cb) {
  if (INST.names) { cb(INST.names); return; }
  if (!SB.cli) { cb([]); return; }
  SB.cli.rpc("inst_names").then(function (r) { INST.names = ((r && r.data) || []).map(function (x) { return x.inst; }); cb(INST.names); }, function () { cb([]); });
}
function instPrin() { return (INST.mine || []).filter(function (m) { return m.role === "principal"; }); }
/* the institution rows in the registration form */
function instFieldsHTML(prin, list) {
  list = list && list.length ? list : [""];
  return '<fieldset class="instset"><legend>' + (prin ? "המוסד שאני מנהל/ת" : "המוסד שלי <small>(לא חובה)</small>") + '</legend>' +
    '<p class="small">' + (prin ? "כותבים את שם המוסד. מנהל האתר יאשר שאת/ה מנהל/ת המוסד, ואז יופיעו אצלך כל המורים והתלמידים שלו." : "מורים שכותבים את שם המוסד מצטרפים אליו, והתלמידים שלהם מוצגים גם למנהל/ת המוסד, לקריאה בלבד.") + '</p>' +
    '<div class="instrows">' + list.map(function (v, i) { return '<div class="instrow"><label class="field"><span class="vh">שם המוסד ' + (i + 1) + '</span><input class="instin" maxlength="60" list="instdl" autocomplete="organization" placeholder="למשל: תלמוד תורה אור החיים" value="' + esc(v) + '"></label>' + (i ? '<button type="button" class="btn sm quiet" data-instrm="' + i + '" aria-label="הסרת המוסד">✕</button>' : '') + '</div>'; }).join("") + '</div>' +
    '<datalist id="instdl"></datalist><button type="button" class="btn sm" id="instadd">➕ הוספת מוסד נוסף</button></fieldset>';
}
function instFieldsRead(host) { var seen = {}; return Array.prototype.map.call(host.querySelectorAll(".instin"), function (i) { return i.value.replace(/\s+/g, " ").trim().slice(0, 60); }).filter(function (v) { if (v.length < 2 || seen[v]) return false; seen[v] = 1; return true; }); }
function instFieldsBind(host, isPrin) {
  instNames(function (L) { var d = host.querySelector("#instdl"); if (d) d.innerHTML = L.map(function (x) { return '<option value="' + esc(x) + '">'; }).join(""); });
  function redraw(list) { host.innerHTML = instFieldsHTML(isPrin(), list); instFieldsBind(host, isPrin); }
  var a = host.querySelector("#instadd"); if (a) a.addEventListener("click", function () { var L = Array.prototype.map.call(host.querySelectorAll(".instin"), function (i) { return i.value; }); if (L.length >= 10) return; L.push(""); redraw(L); var ins = host.querySelectorAll(".instin"); ins[ins.length - 1].focus(); });
  Array.prototype.forEach.call(host.querySelectorAll("[data-instrm]"), function (b) { b.addEventListener("click", function () { var L = Array.prototype.map.call(host.querySelectorAll(".instin"), function (i) { return i.value; }); L.splice(+b.getAttribute("data-instrm"), 1); redraw(L); }); });
}
/* the personal area: my institutions */
(function () {
  var o = renderMe;
  renderMe = function () {
    o.apply(this, arguments);
    if (!SB.on || !SB.user) return;
    var sec = $("mesec"), host = $("main"); if (!host) return;
    var box = document.createElement("section"); box.className = "card instacc"; box.id = "instacc"; if (sec) host.insertBefore(box, sec); else host.appendChild(box);
    function draw() {
      var M = INST.mine || [];
      box.innerHTML = '<h2>המוסדות שלי</h2><p class="small">' + (SB.job === "principal" ? "מוסיפים את המוסדות שאת/ה מנהל/ת. מנהל האתר מאשר כל מוסד, ואז נפתחת הלשונית ׳המוסד שלי׳." : "כשמצטרפים למוסד, התלמידים שלך מוצגים גם למנהל/ת המוסד, לקריאה בלבד.") + '</p>' +
        (M.length ? '<ul class="instlist">' + M.map(function (m) { return '<li><b>' + esc(m.inst) + '</b><span class="small">' + (m.role === "principal" ? (m.ok ? "מנהל/ת המוסד ✓" : "מנהל/ת המוסד · ממתין לאישור מנהל האתר") : "צוות") + '</span><button class="btn sm quiet" data-instleave="' + esc(m.inst) + '">יציאה מהמוסד</button></li>'; }).join("") + '</ul>' : '<p class="small">עוד לא הצטרפת לאף מוסד.</p>') +
        '<form id="instaccf" class="row instaccf"><label class="field"><span>שם המוסד</span><input id="instaccn" maxlength="60" list="instdl2" placeholder="למשל: תלמוד תורה אור החיים"></label><datalist id="instdl2"></datalist>' +
        '<label class="field"><span>התפקיד במוסד</span><select id="instaccr"><option value="staff">צוות (מורה, מורת שילוב וכו׳)</option><option value="principal"' + (SB.job === "principal" ? " selected" : "") + '>מנהל/ת המוסד</option></select></label><button class="btn primary" type="submit">הוספה</button></form><p class="small" id="instaccmsg" role="status"></p>';
      instNames(function (L) { var d = $("instdl2"); if (d) d.innerHTML = L.map(function (x) { return '<option value="' + esc(x) + '">'; }).join(""); });
      $("instaccf").addEventListener("submit", function (e) {
        e.preventDefault(); var n = $("instaccn").value.replace(/\s+/g, " ").trim(), r = $("instaccr").value, msg = $("instaccmsg");
        if (n.length < 2) { msg.textContent = "כותבים את שם המוסד."; return; }
        msg.textContent = "מוסיף…";
        SB.cli.rpc("inst_join", { p_inst: n, p_role: r }).then(function (x) {
          if (x && x.error) { msg.textContent = "ההוספה לא הצליחה."; return; }
          if (r === "principal" && SB.job !== "principal") { try { SB.cli.rpc("set_my_job", { p_job: "principal" }); SB.job = "principal"; } catch (er) {} }
          instLoadMine(function () { draw(); var m2 = $("instaccmsg"); if (m2) m2.textContent = r === "principal" ? "נשלח לאישור מנהל האתר. אחרי האישור תופיע הלשונית ׳המוסד שלי׳." : "הצטרפת למוסד " + n + "."; });
        }, function () { msg.textContent = "אין חיבור לשרת."; });
      });
      Array.prototype.forEach.call(box.querySelectorAll("[data-instleave]"), function (b) { b.addEventListener("click", function () {
        if (!b.getAttribute("data-sure")) { b.setAttribute("data-sure", "1"); b.textContent = "בטוח? לחיצה נוספת"; return; }
        SB.cli.from("inst_members").delete().eq("user_id", SB.user.id).eq("inst", b.getAttribute("data-instleave")).then(function () { instLoadMine(draw); });
      }); });
    }
    if (INST.mine) draw(); else { box.innerHTML = '<p class="small">טוען…</p>'; instLoadMine(draw); }
  };
})();
/* the personal area has tabs (owner's decision): details and settings, messages with the site's admin, my institutions. #main[data-met] says which one is shown (CSS below) */
function meTab(t) { curId = null; SEC = null; ME.msg = ""; ME.nx = t; if (V.view === "me") { ME.tab = t; ME.nx = ""; renderMe(); } else go("me"); window.scrollTo(0, 0); }
(function () {
  var st = document.createElement("style"); st.textContent = '#main[data-met="set"] > #instacc, #main[data-met="set"] > #memsg, #main[data-met="msg"] > :not(.adm-head):not(.mets):not(#memsg), #main[data-met="inst"] > :not(.adm-head):not(.mets):not(#instacc) { display: none !important; } #memsg > .card { margin-top: 0; } .card:has(> .sbthread-big) { grid-template-columns: minmax(0, 1fr); } .card > .sbthread-big, .card > .sbsend { min-width: 0; max-width: 100%; } .sbthread-big { grid-template-columns: minmax(0, 1fr); } .instacc { padding-top: 22px !important; } .instacc h2 { margin-top: 0; } .instlist { list-style: none; margin: 14px 0; padding: 0; display: grid; gap: 8px; } .instlist li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; border: 1px solid var(--line); border-radius: 16px; padding: 8px 16px; } .instlist li .btn { margin-inline-start: auto; }'; document.head.appendChild(st);
  var oG = go; go = function (v) { if (v === "me" && V.view !== "me") { ME.tab = ME.nx || "set"; ME.nx = ""; } return oG.apply(this, arguments); };
  var oR = render; render = function () { var m = $("main"); if (m && V.view !== "me") m.removeAttribute("data-met"); return oR.apply(this, arguments); };
  var o = renderMe; renderMe = function () {
    o.apply(this, arguments);
    var m = $("main"), hd = m && m.querySelector(".adm-head"); if (V.view !== "me" || !hd || !SB.on || !SB.user) { if (m) m.removeAttribute("data-met"); return; }
    var T = [["set", "פרטים והגדרות"]].concat(SB.admin ? [] : [["msg", "הודעות"]], [["inst", "המוסדות שלי"]]); if (!T.some(function (x) { return x[0] === ME.tab; })) ME.tab = "set";
    m.setAttribute("data-met", ME.tab);
    hd.insertAdjacentHTML("afterend", '<div class="adm-tabs mets" role="tablist">' + T.map(function (x) { return '<button type="button" class="adm-tab" role="tab" data-met="' + x[0] + '" aria-selected="' + (ME.tab === x[0]) + '">' + x[1] + (x[0] === "msg" ? ' <span class="mbadge" id="sbmb3"' + (SB.unread ? '' : ' hidden') + '>' + (SB.unread || '') + '</span>' : '') + '</button>'; }).join("") + '</div>');
    Array.prototype.forEach.call(m.querySelectorAll(".mets [data-met]"), function (b) { b.addEventListener("click", function () { ME.tab = b.getAttribute("data-met"); ME.msg = ""; renderMe(); var x = $("main").querySelector('.mets [data-met="' + ME.tab + '"]'); if (x) x.focus({ preventScroll: true }); }); });
    if (ME.tab === "msg") { var d = document.createElement("div"); d.id = "memsg"; m.querySelector(".mets").insertAdjacentElement("afterend", d); renderSbMsg(); }
  };
  /* new messages: a number on the button "האזור האישי" of the dashboard */
  var bdg = function () { var b = $("tdme"); if (b && !SB.admin && !$("sbmb4")) b.insertAdjacentHTML("beforeend", ' <span class="mbadge" id="sbmb4"' + (SB.unread ? '' : ' hidden') + '>' + (SB.unread || '') + '</span>'); };
  var oD = renderTDash; renderTDash = function () { var r = oD.apply(this, arguments); bdg(); return r; };
  var oT = renderThera; renderThera = function () { var r = oT.apply(this, arguments); bdg(); return r; };
})();
/* the dashboard tab */
window.TDX = window.TDX || [];
TDX.push({ id: "inst", n: "🏫 המוסד שלי", at: 0, show: function () { return !!(SB.on && SB.user && (SB.job === "principal" || instPrin().length)); }, fn: function () { instTab(); } });
(function () {
  var o = renderTDash;
  renderTDash = function () {
    if (SB.on && SB.user && INST.mine === null) { INST.mine = []; instLoadMine(function () { if (V.view === "tdash") { if (instPrin().some(function (m) { return m.ok; }) && !TD.instSeen) { TD.instSeen = 1; TD.tab = "inst"; } renderTDash(); } }); }
    return o.apply(this, arguments);
  };
})();
function instLoad(inst, force) {
  var D = INST.data[inst];
  if (D && !force && (D.ok || D.err)) return Promise.resolve(D);
  INST.data[inst] = D = { busy: true };
  return Promise.all([SB.cli.rpc("inst_people", { p_inst: inst }), SB.cli.rpc("inst_learners", { p_inst: inst })]).then(function (r) {
    if (r[0].error || r[1].error) { D.busy = false; D.err = "לא הצלחתי לטעון את נתוני המוסד."; return D; }
    D.people = r[0].data || []; var nm = {}; D.people.forEach(function (u) { nm[u.user_id] = u.name || u.email; });
    D.learners = (r[1].data || []).filter(function (x) { return x.v && typeof x.v === "object"; }).map(function (x) { var p = norm(JSON.parse(JSON.stringify(x.v))); return { owner: x.owner_id, oname: nm[x.owner_id] || "", k: x.k, id: x.k.slice(x.k.indexOf("#") + 1), p: p, last: sbLast(p) }; });
    D.busy = false; D.ok = true; D.at = Date.now(); return D;
  }, function () { D.busy = false; D.err = "אין חיבור לשרת."; return D; });
}
function instCnt(p, f, from) { return (p[f] || []).filter(function (x) { return x && x.t >= from; }).length; }
function instTab() {
  var host = $("admbody"); if (!host) return;
  var P0 = instPrin(), ok = P0.filter(function (m) { return m.ok; });
  if (!P0.length) { host.innerHTML = '<section class="card"><h2>🏫 המוסד שלי</h2><p>עוד לא נוסף מוסד שאת/ה מנהל/ת. מוסיפים אותו באזור האישי, בלשונית ׳המוסדות שלי׳, ומנהל האתר מאשר.</p><div class="nav-row"><button class="btn primary" id="instgoacc">להוספת מוסד</button></div></section>'; $("instgoacc").addEventListener("click", function () { meTab("inst"); }); return; }
  if (!ok.length) { host.innerHTML = '<section class="card"><h2>🏫 המוסד שלי</h2><p>הבקשה לנהל את ' + P0.map(function (m) { return "<b>" + esc(m.inst) + "</b>"; }).join(", ") + ' ממתינה לאישור מנהל האתר. אחרי האישור יופיעו כאן כל המורים והתלמידים של המוסד.</p><p class="small">בינתיים אפשר לעבוד עם סולמות הקריאה והכתיבה כרגיל.</p></section>'; return; }
  if (!INST.cur || !ok.some(function (m) { return m.inst === INST.cur; })) INST.cur = ok[0].inst;
  var D = INST.data[INST.cur];
  if (!D || D.busy) { host.innerHTML = '<section class="card"><p>טוען את נתוני המוסד…</p></section>'; if (!D) instLoad(INST.cur).then(function () { if (V.view === "tdash" && TD.tab === "inst") instTab(); }); return; }
  if (D.err) { host.innerHTML = '<section class="card"><p class="sberr">' + esc(D.err) + '</p><button class="btn" id="instre">ניסיון נוסף</button></section>'; $("instre").addEventListener("click", function () { delete INST.data[INST.cur]; instTab(); }); return; }
  var now = Date.now(), wk = now - 7 * 864e5, mo = now - 30 * 864e5, L = D.learners, staff = D.people.filter(function (u) { return u.role === "staff"; });
  var head = '<section class="card insthead"><div class="adm-tools"><div><span class="eyebrow">ניהול מוסד</span><h2 style="margin:0">🏫 ' + esc(INST.cur) + '</h2><p class="small">הנתונים של המורים במוסד, לקריאה בלבד. עודכן ' + new Date(D.at).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }) + '.</p></div><div class="nav-row">' +
    (ok.length > 1 ? '<label class="field"><span class="vh">המוסד</span><select id="instsel">' + ok.map(function (m) { return '<option' + (m.inst === INST.cur ? " selected" : "") + '>' + esc(m.inst) + '</option>'; }).join("") + '</select></label>' : "") + '<button class="btn sm" id="instref">רענון</button></div></div>' +
    '<div class="adm-tabs instsub" role="tablist">' + [["ov", "סקירה"], ["staff", "מורים וצוות"], ["lrn", "תלמידים"], ["att", "יומן נוכחות"], ["rep", "דוחות"]].map(function (t) { return '<button role="tab" class="adm-tab" data-instt="' + t[0] + '" aria-selected="' + (INST.tab === t[0]) + '">' + t[1] + '</button>'; }).join("") + '</div></section>';
  function bindHead() {
    if ($("instsel")) $("instsel").addEventListener("change", function () { INST.cur = $("instsel").value; INST.tch = ""; instTab(); });
    $("instref").addEventListener("click", function () { delete INST.data[INST.cur]; instTab(); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-instt]"), function (b) { b.addEventListener("click", function () { INST.tab = b.getAttribute("data-instt"); instTab(); }); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-instv]"), function (b) { b.addEventListener("click", function () { var x = L.filter(function (y) { return y.k === b.getAttribute("data-instv") && y.owner === b.getAttribute("data-insto"); })[0]; if (x) instView(x); }); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-insttch]"), function (b) { b.addEventListener("click", function () { INST.tch = b.getAttribute("data-insttch"); INST.tab = "lrn"; instTab(); }); });
  }
  var h = head;
  if (INST.tab === "att") {
    var map = {}; L.filter(function (x) { return !INST.tch || x.owner === INST.tch; }).forEach(function (x) { map[x.owner + "|" + x.id] = x.p; });
    var pre = head + (staff.length > 1 ? '<section class="card attpick"><label class="field"><span>מורה</span><select id="instatt"><option value="">כל המוסד</option>' + D.people.map(function (u) { return '<option value="' + esc(u.user_id) + '"' + (INST.tch === u.user_id ? " selected" : "") + '>' + esc(u.name || u.email) + '</option>'; }).join("") + '</select></label></section>' : "");
    attRender(map, INST.cur, function () { if (V.view === "tdash" && TD.tab === "inst") instTab(); }, pre);
    bindHead(); if ($("instatt")) $("instatt").addEventListener("change", function () { INST.tch = $("instatt").value; instTab(); });
    return;
  }
  if (INST.tab === "ov") {
    var act = L.filter(function (x) { return x.last >= wk; }).length, nr = L.filter(function (x) { return secHas(x.p, "read"); }).length, nw = L.filter(function (x) { return secHas(x.p, "write"); }).length;
    var rds = 0, wrs = 0, gms = 0; L.forEach(function (x) { rds += instCnt(x.p, "reads", mo); wrs += instCnt(x.p, "writes", mo); gms += instCnt(x.p, "games", mo); });
    var byC = {}; L.forEach(function (x) { var c = x.p.cls || "ללא כיתה"; (byC[c] = byC[c] || []).push(x); });
    var waitW = 0; L.forEach(function (x) { (x.p.writes || []).forEach(function (w) { if (w.man === "wait") waitW++; }); });
    h += '<section class="tiles tdtiles"><div class="tile"><span class="lab">צוות</span><b>' + D.people.length + '</b><span class="sub">במוסד</span></div><div class="tile"><span class="lab">תלמידים</span><b>' + L.length + '</b><span class="sub">' + nr + ' בקריאה · ' + nw + ' בכתיבה</span></div><div class="tile"><span class="lab">פעילים השבוע</span><b>' + act + '</b><span class="sub">מתוך ' + L.length + '</span></div><div class="tile"><span class="lab">ב־30 יום</span><b>' + (rds + wrs + gms) + '</b><span class="sub">' + rds + ' קריאות · ' + wrs + ' כתיבות · ' + gms + ' משחקים</span></div></section>';
    if (waitW) h += '<section class="card"><p>✍️ ' + waitW + ' תרגילי כתיבה במחברת מחכים לבדיקת המורים.</p></section>';
    h += '<section class="card"><h2>לפי כיתות</h2>' + (L.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>כיתה</th><th>תלמידים</th><th>פעילים השבוע</th><th>דרגה ממוצעת</th><th>קריאות ב־30 יום</th><th>כתיבות ב־30 יום</th><th>' + MNAME.pace + ' (חציון)</th><th>' + MNAME.comp + ' (חציון)</th><th>מטרות מתחת לקו</th></tr></thead><tbody>' +
      Object.keys(byC).sort(function (a, b) { return a.localeCompare(b, "he"); }).map(function (c) { var X = byC[c]; return '<tr><td><b>' + esc(c) + '</b></td><td>' + X.length + '</td><td>' + X.filter(function (x) { return x.last >= wk; }).length + '</td><td>' + (Math.round(avg(X.map(function (x) { return x.p.level || 1; })) * 10) / 10) + '</td><td>' + X.reduce(function (s, x) { return s + instCnt(x.p, "reads", mo); }, 0) + '</td><td>' + X.reduce(function (s, x) { return s + instCnt(x.p, "writes", mo); }, 0) + '</td>' + instMet(X) + '</tr>'; }).join("") + '</tbody></table></div>' : '<p class="small">עוד אין תלמידים. כשמורים מצטרפים למוסד, התלמידים שלהם יופיעו כאן.</p>') + '</section>';
    var idle = L.filter(function (x) { return !x.last || x.last < now - 14 * 864e5; });
    if (idle.length) h += '<section class="card"><h2>לא היו פעילים יותר משבועיים</h2><p>' + idle.slice(0, 30).map(function (x) { return esc(x.p.name) + ' <span class="small">(' + esc(x.oname) + ')</span>'; }).join(" · ") + '</p></section>';
  } else if (INST.tab === "staff") {
    h += '<section class="card"><h2>מורים וצוות</h2><p class="small">מורים מצטרפים למוסד באזור האישי, בלשונית ׳המוסדות שלי׳, או בהרשמה, כשהם כותבים את שם המוסד בדיוק כך: <b>' + esc(INST.cur) + '</b>.</p>' + (D.people.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>תפקיד</th><th>אימייל</th><th>תלמידים</th><th>פעילות אחרונה</th><th></th></tr></thead><tbody>' +
      D.people.map(function (u) { var mine = L.filter(function (x) { return x.owner === u.user_id; }), last = Math.max.apply(null, [0].concat(mine.map(function (x) { return x.last; }))); return '<tr><td><b>' + esc(u.name || "—") + '</b>' + (u.role === "principal" ? ' <span class="small">(הנהלה)</span>' : "") + '</td><td>' + jobTag(u.job) + '</td><td dir="ltr">' + esc(u.email) + '</td><td>' + mine.length + (u.multi ? ' <span class="small" title="המורה במוסד נוסף: מוצגים רק התלמידים שהמוסד כתוב אצלם">*</span>' : "") + '</td><td>' + (last ? new Date(last).toLocaleDateString("he-IL") : "—") + '</td><td>' + (mine.length ? '<button class="btn sm" data-insttch="' + esc(u.user_id) + '">התלמידים</button> ' : "") + (u.role === "staff" ? '<button class="btn sm quiet" data-instrmu="' + esc(u.user_id) + '">הוצאה מהמוסד</button>' : "") + '</td></tr>'; }).join("") + '</tbody></table></div><p class="small">* מורה שעובד/ת גם במוסד אחר: מוצגים רק התלמידים ששם המוסד הזה כתוב אצלם.</p>' : '<p class="small">עוד אין צוות במוסד.</p>') + '</section>';
  } else if (INST.tab === "lrn") {
    var q = INST.q.trim(), F = L.filter(function (x) { return (!INST.tch || x.owner === INST.tch) && (!q || (x.p.name + " " + x.oname + " " + (x.p.cls || "")).indexOf(q) >= 0); }).sort(function (a, b) { return (a.p.cls || "").localeCompare(b.p.cls || "", "he") || a.p.name.localeCompare(b.p.name, "he"); });
    h += '<section class="card"><div class="sbfilters"><label class="field"><span class="vh">חיפוש</span><input id="instq" placeholder="חיפוש לפי תלמיד, מורה או כיתה" value="' + esc(INST.q) + '"></label><label class="field"><span>מורה</span><select id="instt"><option value="">כל המורים</option>' + D.people.map(function (u) { return '<option value="' + esc(u.user_id) + '"' + (INST.tch === u.user_id ? " selected" : "") + '>' + esc(u.name || u.email) + '</option>'; }).join("") + '</select></label></div>' +
      (F.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>תלמיד</th><th>כיתה</th><th>מורה</th><th>סולם</th><th>דרגה</th><th>פעילות אחרונה</th><th>קריאות ב־30 יום</th><th>כתיבות ב־30 יום</th><th></th></tr></thead><tbody>' +
        F.map(function (x) { var idle2 = !x.last || x.last < now - 14 * 864e5; return '<tr><td><b>' + esc(x.p.name) + '</b></td><td>' + esc(x.p.cls || "—") + '</td><td>' + esc(x.oname) + '</td><td>' + secLabel(x.p) + '</td><td>' + (x.p.level || 1) + '</td><td' + (idle2 ? ' class="sbidle"' : "") + '>' + (x.last ? new Date(x.last).toLocaleDateString("he-IL") : "—") + '</td><td>' + instCnt(x.p, "reads", mo) + '</td><td>' + instCnt(x.p, "writes", mo) + '</td><td><button class="btn sm primary" data-instv="' + esc(x.k) + '" data-insto="' + esc(x.owner) + '">דוח מלא</button></td></tr>'; }).join("") + '</tbody></table></div><p class="small">' + F.length + ' תלמידים. תאריך באדום: לא היה פעיל יותר משבועיים.</p>' : '<p class="small">אין תלמידים שמתאימים לחיפוש.</p>') + '</section>';
  } else if (INST.tab === "rep") {
    h += '<section class="card"><h2>דוחות המוסד</h2><p class="small">הורדה של קובץ שנפתח ב־Excel, או דוח מסודר להדפסה.</p><div class="nav-row"><button class="btn" id="instcsv">⬇ טבלת תלמידים (Excel)</button><button class="btn" id="instattcsv">⬇ נוכחות החודש (Excel)</button><button class="btn primary" id="insthtml">🖨 דוח מוסד להדפסה</button></div><p class="small" id="copied" role="status"></p></section>';
  }
  host.innerHTML = h; bindHead();
  if ($("instq")) { var qi = $("instq"); qi.addEventListener("input", function () { INST.q = qi.value; var pos = qi.selectionStart; instTab(); var n = $("instq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} }); }
  if ($("instt")) $("instt").addEventListener("change", function () { INST.tch = $("instt").value; instTab(); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-instrmu]"), function (b) { b.addEventListener("click", function () {
    if (!b.getAttribute("data-sure")) { b.setAttribute("data-sure", "1"); b.textContent = "בטוח? לחיצה נוספת"; return; }
    SB.cli.rpc("inst_remove", { p_inst: INST.cur, p_user: b.getAttribute("data-instrmu") }).then(function () { delete INST.data[INST.cur]; instTab(); });
  }); });
  var date = new Date().toISOString().slice(0, 10), safe = INST.cur.replace(/[\\/:*?"<>|]/g, "");
  if ($("instcsv")) $("instcsv").addEventListener("click", function () {
    saveFile("מוסד-" + safe + "-תלמידים-" + date + ".csv", sbCsv([["תלמיד", "כיתה", "מורה", "סולם", "דרגה", "פעילות אחרונה", "קריאות ב-30 יום", "כתיבות ב-30 יום", "משחקים ב-30 יום", "ימי נוכחות ב-30 יום"]].concat(L.map(function (x) { return [x.p.name, x.p.cls || "", x.oname, secLabel(x.p), x.p.level || 1, x.last ? new Date(x.last).toLocaleDateString("he-IL") : "", instCnt(x.p, "reads", mo), instCnt(x.p, "writes", mo), instCnt(x.p, "games", mo), instDays(x.p, mo)]; }))));
  });
  if ($("instattcsv")) $("instattcsv").addEventListener("click", function () {
    var d0 = new Date(); d0.setDate(1); d0.setHours(0, 0, 0, 0); var days = [], t = new Date(d0); while (t.getMonth() === d0.getMonth() && t <= new Date()) { days.push(instKey(t)); t.setDate(t.getDate() + 1); }
    saveFile("מוסד-" + safe + "-נוכחות-" + date.slice(0, 7) + ".csv", sbCsv([["תלמיד", "כיתה", "מורה"].concat(days.map(function (k) { return k.slice(8) + "/" + k.slice(5, 7); })).concat(["סה״כ"])].concat(L.map(function (x) { var row = days.map(function (k) { return attDays(x.p, k).length ? "✓" : ""; }); return [x.p.name, x.p.cls || "", x.oname].concat(row).concat([row.filter(Boolean).length]); }))));
  });
  if ($("insthtml")) $("insthtml").addEventListener("click", function () {
    var byC2 = {}; L.forEach(function (x) { var c = x.p.cls || "ללא כיתה"; (byC2[c] = byC2[c] || []).push(x); });
    var body = '<h1>דוח מוסד: ' + esc(INST.cur) + '</h1><p class="meta">הופק ב־' + new Date().toLocaleDateString("he-IL") + ' · ' + D.people.length + ' אנשי צוות · ' + L.length + ' תלמידים</p>' +
      Object.keys(byC2).sort(function (a, b) { return a.localeCompare(b, "he"); }).map(function (c) { return '<h2>' + esc(c) + '</h2><table><thead><tr><th>תלמיד</th><th>מורה</th><th>סולם</th><th>דרגה</th><th>פעילות אחרונה</th><th>ימי נוכחות (30 יום)</th><th>קריאות</th><th>כתיבות</th></tr></thead><tbody>' + byC2[c].map(function (x) { return '<tr><td>' + esc(x.p.name) + '</td><td>' + esc(x.oname) + '</td><td>' + secLabel(x.p) + '</td><td>' + (x.p.level || 1) + '</td><td>' + (x.last ? new Date(x.last).toLocaleDateString("he-IL") : "—") + '</td><td>' + instDays(x.p, mo) + '</td><td>' + instCnt(x.p, "reads", mo) + '</td><td>' + instCnt(x.p, "writes", mo) + '</td></tr>'; }).join("") + '</tbody></table>'; }).join("") + '<p class="meta">הדוח מיועד למעקב פנימי בלבד, ואינו אבחון.</p>';
    saveFile("דוח-מוסד-" + safe + "-" + date + ".html", '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>דוח מוסד</title><style>body{font-family:Arial,sans-serif;margin:24px;color:#222}h1{margin:0 0 4px}h2{margin:22px 0 6px;font-size:18px}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #ccc;padding:5px 8px;text-align:right}th{background:#f1ecff}.meta{color:#666;font-size:13px}</style></head><body>' + body + '</body></html>');
  });
}
function instKey(d) { d = new Date(d); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function instDays(p, from) { var s = {}; (p.att || []).forEach(function (a) { if (a && a.t >= from) s[instKey(a.t)] = 1; }); return Object.keys(s).length; }
/* a learner's full report, read only, then back to the institution */
function instView(x) {
  SB.prev = { P: P, PA: PA, curId: curId, SEC: SEC, ROLE: ROLE, TEACH: TEACH, LSKEY: LSKEY };
  SB.ro = true; SB.instBack = true; LSKEY = "sbro-view"; P = {}; P["sbro"] = norm(JSON.parse(JSON.stringify(x.p))); PA = P; curId = "sbro"; SEC = secOf(P.sbro); ROLE = null; TEACH = null;
  SB.roWho = P.sbro.name + " · " + x.oname; V.period = "a";
  applySettings(); go(SEC === "write" ? "wstats" : "stats"); window.scrollTo(0, 0);
}
(function () {
  var o = sbViewEnd;
  sbViewEnd = function () {
    if (!SB.instBack) return o.apply(this, arguments);
    SB.instBack = false; var pv = SB.prev; SB.ro = false; SB.prev = null;
    if (pv) { P = pv.P; PA = pv.PA; curId = null; SEC = null; ROLE = pv.ROLE; TEACH = pv.TEACH; LSKEY = pv.LSKEY; }
    try { LSO.rm.call(localStorage, "sbro-view"); } catch (e) {}
    applySettings(); TD.tab = "inst"; go("tdash"); window.scrollTo(0, 0);
  };
})();
/* the site admin verifies principals (on the admin overview) */
(function () {
  if (typeof sbAdmOv !== "function") return;
  var o = sbAdmOv;
  sbAdmOv = function (A) {
    o.apply(this, arguments);
    var host = $("sbtab"); if (!host || !SB.admin) return;
    SB.cli.from("inst_members").select("inst,user_id,role,ok,created_at").eq("role", "principal").order("created_at").then(function (r) {
      var rows = (r && r.data) || [], wait = rows.filter(function (x) { return !x.ok; }); if (!rows.length || SB.admTab !== "ov") return;
      var em = {}; (A.users || []).forEach(function (u) { em[u.id] = u; });
      var sec = document.createElement("section"); sec.className = "card instadm" + (wait.length ? " wrevcard" : "");
      sec.innerHTML = '<h2>🏫 מנהלי מוסדות' + (wait.length ? ' <span class="mbadge">' + wait.length + '</span>' : "") + '</h2><p class="small">מנהל/ת מוסד שאושר/ה רואה, לקריאה בלבד, את התלמידים של כל אנשי הצוות שהצטרפו למוסד. מאשרים רק אחרי שבודקים שזה באמת מנהל/ת המוסד.</p><div class="tscroll"><table class="rgtable"><thead><tr><th>מוסד</th><th>שם</th><th>אימייל</th><th>מצב</th><th></th></tr></thead><tbody>' +
        rows.map(function (x) { var u = em[x.user_id] || {}; return '<tr><td><b>' + esc(x.inst) + '</b></td><td>' + esc(u.full_name || "—") + '</td><td dir="ltr">' + esc(u.email || "") + '</td><td>' + (x.ok ? "מאושר/ת ✓" : "ממתין/ה לאישור") + '</td><td>' + (x.ok ? '<button class="btn sm quiet" data-instno="' + esc(x.user_id) + '" data-insti="' + esc(x.inst) + '">ביטול האישור</button>' : '<button class="btn sm primary" data-instyes="' + esc(x.user_id) + '" data-insti="' + esc(x.inst) + '">אישור</button> <button class="btn sm quiet" data-instdel="' + esc(x.user_id) + '" data-insti="' + esc(x.inst) + '">דחייה</button>') + '</td></tr>'; }).join("") + '</tbody></table></div>';
      host.insertBefore(sec, host.firstChild);
      function act(sel, fn) { Array.prototype.forEach.call(sec.querySelectorAll(sel), function (b) { b.addEventListener("click", function () { b.disabled = true; fn(b.getAttribute(sel.slice(1, -1)), b.getAttribute("data-insti")).then(function () { if (SB.admTab === "ov") sbAdmOv(A); }); }); }); }
      act("[data-instyes]", function (u, i) { return SB.cli.from("inst_members").update({ ok: true }).eq("user_id", u).eq("inst", i); });
      act("[data-instno]", function (u, i) { return SB.cli.from("inst_members").update({ ok: false }).eq("user_id", u).eq("inst", i); });
      act("[data-instdel]", function (u, i) { return SB.cli.from("inst_members").delete().eq("user_id", u).eq("inst", i); });
    }, function () {});
  };
})();

/* the same four metrics as the learner card, summed up per class for the principal (no names in the summary) */
function instMet(X) {
  var pc = [], cp = [], low = 0;
  X.forEach(function (x) { try { var M = cdMetrics(x.p); if (M.pace.cur) pc.push(M.pace.cur.v); if (M.comp.cur) cp.push(M.comp.cur.v); low += cdGoals(x.p).filter(function (g) { return g.s.k === "low" || g.s.k === "late"; }).length ? 1 : 0; } catch (e) {} });
  return '<td>' + (pc.length ? Math.round(median(pc)) : "—") + '</td><td>' + (cp.length ? Math.round(median(cp)) + "%" : "—") + '</td><td>' + low + '</td>';
}
