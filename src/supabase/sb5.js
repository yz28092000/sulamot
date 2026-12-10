/* ---------- sharing a learner with other staff ----------
   The learner stays with the teacher who created it. Staff it is shared with see it in their class,
   marked as shared, and their changes are saved back to the owner's row through update_shared_learner. */
SB.share = { ok: false, rows: {}, t: {} };
function sbShareKey(id) { return "kx-class-" + SB.user.id + "#" + id; }
function sbShareLoad() {
  if (!SB.on || !SB.user) return Promise.resolve();
  return SB.cli.rpc("my_shared_learners").then(function (r) {
    if (r.error) { SB.share.ok = false; return; }
    SB.share.ok = true;
    (r.data || []).forEach(function (x) {
      var id = String(x.k).split("#")[1]; if (!id || !x.v || P[id] && !SHARED[id]) return;
      P[id] = norm(JSON.parse(JSON.stringify(x.v))); SHARED[id] = { owner: x.owner_id, k: x.k, by: x.owner_name || "", bj: x.owner_job || "" };
    });
    try { paRebuild(); } catch (e) {}
    if (V.view === "tdash") renderTDash();
  }, function () { SB.share.ok = false; });
}
function sbSharePush(id) {
  var s = SHARED[id]; if (!s || !P[id]) return;
  clearTimeout(SB.share.t[id]);
  SB.share.t[id] = setTimeout(function () {
    sbStat("saving");
    SB.cli.rpc("update_shared_learner", { p_owner: s.owner, p_k: s.k, p_v: P[id] }).then(function (r) { sbStat(r.error || r.data === false ? "err" : "ok"); }, function () { sbStat("err"); });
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
      m.textContent = (r.data || em) + " נוסף/ה לצוות."; $("she").value = ""; list();
    }, function () { m.textContent = "ההוספה נכשלה."; });
  });
  list();
}
