/* ---------- sharing a learner with other staff ----------
   The learner stays with the teacher who created it. Staff it is shared with see it in their class,
   marked as shared, and their changes are saved back to the owner's row through update_shared_learner. */
SB.share = { ok: false, rows: {}, t: {}, mine: {}, base: {} };
/* ---------- several people work on one learner: a three-way merge, so nobody overwrites what another one added ----------
   base = the last state both sides knew, loc = here (changed in place), srv = the server now. Lists of records are merged one by one (by id, or by time and kind). */
function sbMKey(x) { return x.id ? "i" + x.id : "t" + x.t + "|" + (x.g || x.c || x.sid || x.s || "") + "|" + (x.q === undefined ? "" : x.q); }
function sbMList(a) { return Array.isArray(a) && a.every(function (x) { return x && typeof x === "object" && !Array.isArray(x) && (x.id || x.t); }); }
/* the server returns the keys of an object in another order, so objects are compared with sorted keys */
function sbCanon(v) { return JSON.stringify(v, function (k, x) { if (!x || typeof x !== "object" || Array.isArray(x)) return x; var o = {}; Object.keys(x).sort().forEach(function (y) { o[y] = x[y]; }); return o; }); }
function sbMerge3(base, loc, srv) {
  var ch = false, J = sbCanon, obj = function (x) { return x && typeof x === "object" && !Array.isArray(x); }; base = obj(base) ? base : {};
  Object.keys(Object.assign({}, loc, srv)).forEach(function (k) {
    var b = base[k], l = loc[k], s = srv[k]; if (J(l) === J(s) || J(s) === J(b)) return; /* the server did not change it */
    if (J(l) === J(b)) { if (s === undefined) delete loc[k]; else loc[k] = s; ch = true; return; }
    if (sbMList(l) && sbMList(s) && (b === undefined || sbMList(b)) && (l.length || s.length)) {
      var B = {}, S = {}, L = {}, add = 0; (b || []).forEach(function (x) { B[sbMKey(x)] = J(x); }); s.forEach(function (x) { S[sbMKey(x)] = x; }); l.forEach(function (x) { L[sbMKey(x)] = 1; });
      for (var i = l.length - 1; i >= 0; i--) { var q = sbMKey(l[i]), y = S[q]; if (!y) { if (B[q] !== undefined) { l.splice(i, 1); ch = true; } } else if (J(y) !== J(l[i]) && B[q] !== J(y)) { if (B[q] === J(l[i])) Object.keys(l[i]).forEach(function (z) { if (!(z in y)) delete l[i][z]; }); if (B[q] === J(l[i]) || B[q] === undefined) Object.assign(l[i], y); else sbMerge3(JSON.parse(B[q]), l[i], y); ch = true; } }
      s.forEach(function (x) { var q = sbMKey(x); if (!L[q] && B[q] === undefined) { l.push(x); add = 1; ch = true; } });
      if (add && l.every(function (x) { return x.t; })) l.sort(function (x, y) { return x.t - y.t; });
    } else if (obj(l) && obj(s)) { if (sbMerge3(b, l, s)) ch = true; }
  });
  return ch;
}
function sbNormed(v) { return norm(JSON.parse(typeof v === "string" ? v : JSON.stringify(v))); }
/* brings in what others changed. ids: which learners (none = all the shared ones). Resolves to the ids that changed */
function sbSharePull(ids) {
  if (!SB.on || SB.ro || !SB.user) return Promise.resolve([]);
  var want = function (id) { return !ids || ids.indexOf(id) >= 0; }, out = [], me = SB.user.id, mk = sbMineIds().filter(want).map(sbShareKey), jobs = [];
  if (SB.share.ok && Object.keys(SHARED).some(want)) jobs.push(SB.cli.rpc("my_shared_learners").then(function (r) {
    if (r.error) throw r.error; (r.data || []).forEach(function (x) { var id = String(x.k).split("#")[1]; if (!SHARED[id] || !P[id] || !x.v || !want(id)) return; var v = sbNormed(x.v), b = SB.share.base[id]; SB.share.base[id] = JSON.stringify(v); if (sbMerge3(b ? JSON.parse(b) : v, P[id], v)) out.push(id); });
  }));
  /* first only the times; the records themselves only where something was saved since */
  if (mk.length) jobs.push(SB.cli.from("user_data").select("k,updated_at").eq("owner_id", me).like("k", "kx-class-%#%").limit(1000).then(function (r) {
    if (r.error) throw r.error; SB.vers = SB.vers || {}; var nk = (r.data || []).filter(function (x) { return mk.indexOf(x.k) >= 0 && (!x.updated_at || SB.vers[x.k] !== x.updated_at); }).map(function (x) { return x.k; }), ps = []; for (var i = 0; i < nk.length; i += 40) ps.push(SB.cli.from("user_data").select("k,v,updated_at").eq("owner_id", me).in("k", nk.slice(i, i + 40)));
    return Promise.all(ps).then(function (a) { var o = { data: [] }; a.forEach(function (x) { if (x.error) throw x.error; o.data = o.data.concat(x.data || []); }); return o; });
  }).then(function (r) {
    (r.data || []).forEach(function (x) { SB.vers[x.k] = x.updated_at; }); (r.data || []).forEach(function (x) { var id = x.k.split("#")[1], raw = JSON.stringify(x.v); if (!P[id] || !x.v || !SB.last[x.k] || SB.last[x.k] === raw || sbCanon(JSON.parse(SB.last[x.k])) === sbCanon(x.v)) return; var ch = sbMerge3(sbNormed(SB.last[x.k]), P[id], sbNormed(x.v)); SB.last[x.k] = raw; if (ch) out.push(id); });
  }));
  return Promise.all(jobs).then(function () { return out; });
}
/* my learners that somebody else may save: shared with staff, or with a code to enter from another computer */
function sbMineIds() { return Object.keys(P).filter(function (id) { return !SHARED[id] && !FOREIGN[id] && !isGuest(id) && (P[id].hc || SB.share.mine[sbShareKey(id)]); }); }
function sbShareKey(id) { return "kx-class-" + SB.user.id + "#" + id; }
function sbShareLoad() {
  if (!SB.on || !SB.user) return Promise.resolve();
  return SB.cli.rpc("my_shared_learners").then(function (r) {
    if (r.error) { SB.share.ok = false; return; }
    SB.share.ok = true;
    (r.data || []).forEach(function (x) {
      var id = String(x.k).split("#")[1]; if (!id || !x.v || P[id] && !SHARED[id]) return;
      P[id] = norm(JSON.parse(JSON.stringify(x.v))); SHARED[id] = { owner: x.owner_id, k: x.k, by: x.owner_name || "", bj: x.owner_job || "" }; SB.share.base[id] = JSON.stringify(P[id]);
    });
    SB.cli.from("learner_shares").select("k").eq("owner_id", SB.user.id).then(function (q) { ((q && q.data) || []).forEach(function (x) { SB.share.mine[x.k] = 1; }); }, function () {});
    try { paRebuild(); } catch (e) {}
    if (V.view === "tdash") renderTDash();
  }, function () { SB.share.ok = false; });
}
function sbSharePush(id) {
  var s = SHARED[id]; if (!s || !P[id]) return;
  clearTimeout(SB.share.t[id]);
  SB.share.t[id] = setTimeout(function () {
    sbStat("saving");
    sbSharePull([id]).then(function () { if (!P[id] || !SHARED[id]) return; var j = JSON.stringify(P[id]); return SB.cli.rpc("update_shared_learner", { p_owner: s.owner, p_k: s.k, p_v: JSON.parse(j) }).then(function (r) { var bad = r.error || r.data === false; if (!bad) SB.share.base[id] = j; sbStat(bad ? "err" : "ok"); }); }).then(null, function () { sbStat("err"); });
  }, 900);
}
(function () {
  var orig = persist;
  persist = function (id) { if (SHARED[id]) { sbSharePush(id); return; } return orig.apply(this, arguments); };
  var origRm = removeProfile;
  removeProfile = function (id) {
    var s = SHARED[id];
    if (s) { SB.cli.from("learner_shares").delete().eq("owner_id", s.owner).eq("k", s.k).eq("member_id", SB.user.id).then(function () {}, function () {}); delete SHARED[id]; delete P[id]; try { paRebuild(); } catch (e) {} return; }
    return origRm.apply(this, arguments);
  };
})();
function sbSetJob(j) {
  if (!SB.on && !SB.user) return;
  SB.cli.rpc("set_my_job", { p_job: j }).then(function (r) { if (r && r.error) SB.cli.from("profiles").update({ job: j }).eq("id", SB.user.id).then(function () {}, function () {}); }, function () {});
}
function sbShareHTML(id) {
  if (!SB.on || !SB.share.ok) return '<p class="small">אפשר לשתף לומד עם מורה, מורה שילוב, קלינאי/ת תקשורת, מרפא/ה בעיסוק או הורה, כשכל אחד נכנס לאתר עם החשבון שלו.</p>';
  var h = '<ul class="pllist" id="shl"><li><span class="small">טוען את הצוות…</span></li></ul><p class="small" id="shsug"></p>';
  if (SHARED[id]) return '<p>הלומד שותף איתך על ידי <b>' + esc(SHARED[id].by || "מורה אחר") + '</b>. מה שכותבים כאן נשמר אצלו, וכל הצוות רואה אותו.</p>' + h;
  return '<p class="small">מוסיפים לצוות איש צוות או הורה לפי המייל שלו. גם הוא צריך חשבון מאושר באתר. הוא יראה את הלומד אצלו, יוכל לעבוד איתו ולכתוב ביומן, וכל הצוות יראה את מה שנכתב.</p>' + h +
    '<form id="shf" class="plrow"><label class="field"><span>המייל של מי שמצטרף לצוות</span><input id="she" type="email" dir="ltr" autocomplete="off" required></label><button class="btn" type="submit">הוספה לצוות</button></form><p class="small" id="shm" role="status"></p>';
}
function sbShareBind(id) {
  if (!SB.on || !SB.share.ok || !$("shl")) return;
  var sh = SHARED[id], owner = sh ? sh.owner : SB.user.id, k = sh ? sh.k : sbShareKey(id);
  function list() {
    SB.cli.rpc("learner_team", { p_owner: owner, p_k: k }).then(function (r) {
      var L = (r && r.data) || [], ul = $("shl"); if (!ul) return;
      if (r && r.error) { ul.innerHTML = ''; return; }
      if (!sh && !L.some(function (x) { return x.is_owner; })) L.unshift({ member_id: SB.user.id, name: sbName(), job: SB.job, is_owner: true });
      ul.innerHTML = L.map(function (x) {
        var me = x.member_id === SB.user.id;
        return '<li><span><b>' + esc(x.name || x.email || "") + (me ? ' (אני)' : '') + '</b> ' + jobTag(x.job) + (x.is_owner ? ' <span class="small">יצר/ה את הלומד</span>' : '') + (x.email && !me ? '<span class="small" dir="ltr">' + esc(x.email) + '</span>' : '') + '</span>' +
          (!sh && !x.is_owner ? '<button class="btn sm quiet" data-shx="' + esc(x.member_id) + '">הוצאה מהצוות</button>' : '') + '</li>';
      }).join("");
      var have = {}; L.forEach(function (x) { if (x.job) have[x.job] = 1; }); have[SB.job] = 1;
      var miss = ((JOBS[SB.job] || {}).team || []).filter(function (j) { return !have[j]; });
      if ($("shsug")) $("shsug").textContent = miss.length ? "עוד אין בצוות: " + miss.map(function (j) { return JOBS[j].n; }).join(", ") + ". אפשר להוסיף אותם לפי המייל." : "";
      each("[data-shx]", function (b) { b.addEventListener("click", function () { SB.cli.from("learner_shares").delete().eq("owner_id", SB.user.id).eq("k", k).eq("member_id", b.getAttribute("data-shx")).then(function () { list(); }); }); });
    }, function () {});
  }
  if ($("shf")) $("shf").addEventListener("submit", function (e) {
    e.preventDefault(); var em = $("she").value.trim(), m = $("shm");
    m.textContent = "מוסיף…";
    sbFlush().then(function () { return SB.cli.rpc("share_learner", { p_k: k, p_email: em }); }).then(function (r) {
      if (r.error) { m.textContent = "ההוספה נכשלה: " + (r.error.message || ""); return; }
      if (r.data === "not_found") { m.textContent = "לא נמצא חשבון מאושר עם המייל הזה. מי שמצטרף צריך להירשם לאתר ולקבל אישור."; return; }
      if (r.data === "self") { m.textContent = "זה המייל שלך."; return; }
      SB.share.mine[k] = 1; m.textContent = (r.data || em) + " נוסף/ה לצוות."; $("she").value = ""; list();
    }, function () { m.textContent = "ההוספה נכשלה."; });
  });
  list();
}
/* the owner's own save of a learner that others work on: first bring in their changes */
(function () {
  var o = sbFlush;
  sbFlush = function () {
    var a = arguments, me = this; if (!SB.on || SB.ro || SB.busy || !SB.user || !sbMineIds().length || !Object.keys(SB.q).length) return o.apply(me, a);
    return sbSharePull(sbMineIds()).then(function (c) { if (!c.length) return; c.forEach(function (id) { persist(id); }); return new Promise(function (ok) { setTimeout(ok, 800); }); }).then(null, function () {}).then(function () { return o.apply(me, a); });
  };
})();
/* once a minute, while staff look at the dashboard: what the others sent or changed */
function sbShareTick() {
  if (!SB.on || document.hidden || ROLE !== "teacher" || ["tdash", "plan"].indexOf(V.view) < 0 && !(V.view === "card" && CD.tab !== "team")) return Promise.resolve();
  var n0 = 0, cnt = function () { return matIds().reduce(function (a, id) { return a + matIn(id).filter(function (m) { return !m.sn; }).length; }, 0); }; n0 = cnt();
  return sbSharePull().then(function (c) { if (!c.length) return; c.forEach(function (id) { if (!SHARED[id]) persist(id); });
    var ae = document.activeElement, busy = $("matbox") || ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName); if (V.view === "tdash" && TD.tab === "stu" && !TD.edit && !busy) { var y = window.scrollY; tStu(); window.scrollTo(0, y); }
    if (cnt() > n0) { var t = document.createElement("div"); t.className = "h2toast show"; t.setAttribute("role", "status"); t.innerHTML = '<span class="h2bi">✉</span><div><b>התקבל חומר חדש</b><span>מחכה ברשימת התלמידים</span></div>'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 6000); }
  }, function () {});
}
setInterval(sbShareTick, 60000);
/* the staff of a learner, for the material tab */
matTeam = function (id, cb) {
  if (!SB.on || !SB.share.ok || !SB.user) { cb(null); return; } var sh = SHARED[id], owner = sh ? sh.owner : SB.user.id, k = sh ? sh.k : sbShareKey(id);
  SB.cli.rpc("learner_team", { p_owner: owner, p_k: k }).then(function (r) { cb(r.error ? [] : r.data || [], !sh); }, function () { cb([], !sh); });
};
matTeam.add = function (id, em, cb) {
  var k = sbShareKey(id); sbFlush().then(function () { return SB.cli.rpc("share_learner", { p_k: k, p_email: em }); }).then(function (r) {
    if (r.error) return cb("ההוספה נכשלה. מנסים שוב בעוד רגע."); if (r.data === "not_found") return cb("לא נמצא חשבון מאושר עם המייל הזה. מי שמצטרף צריך להירשם לאתר ולקבל אישור.", 0, 1); if (r.data === "self") return cb("זה המייל שלך.");
    SB.share.mine[k] = 1; cb((r.data || em) + " נוסף/ה לצוות.", 1);
  }, function () { cb("ההוספה נכשלה."); });
};
