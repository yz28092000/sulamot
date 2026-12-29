/* =====================================================================
   תוספות ניהול לגרסת האתר:
   1. מודעות עם תמונות ומסר מתחלף במסכי הבית ובמסך הכניסה
   2. הגדרות התוכנה (מסרים מתחלפים, ברירות מחדל ללומדים)
   3. סקירה ודוחות, כל הלומדים, נוכחות, הערכות
   ===================================================================== */

/* ---------- 1. config and announcements ---------- */
var SBA = { items: [], all: null, loaded: false, edit: null, msg: "", busy: false };
var SBA_VIEWS = { sbauth: 1, sbwait: 1, role: 1, tdash: 1, library: 1, picker: 1, wpick: 1, intro: 1, front: 1, door: 1 };
function sbCfgLoad() {
  if (!SB.cli) return Promise.resolve();
  var a = SB.cli.from("app_config").select("key,value").eq("key", "app").then(function (r) {
    if (r && !r.error && r.data && r.data[0] && r.data[0].value) { var v = r.data[0].value; CFG = Object.assign({}, CFG, JSON.parse(JSON.stringify(v))); }
  }, function () {});
  var b = sbAnnFetch();
  return Promise.all([a, b]).then(function () { SBA.loaded = true; if (SBA_VIEWS[V.view]) render(true); });
}
function sbAnnFetch() {
  return SB.cli.from("announcements").select("id,title,body,image_url,image_mobile_url,ann_size,link_url,active,public_too,sort,from_date,until,created_at").order("sort", { ascending: true }).then(function (r) {
    if (!r || r.error) return;
    var today = new Date().toISOString().slice(0, 10);
    SBA.items = (r.data || []).filter(function (x) { return x.active && (!x.until || x.until >= today) && (!x.from_date || x.from_date <= today) && (SB.on || x.public_too); })
      .sort(function (a, b) { return (a.sort - b.sort) || String(b.created_at).localeCompare(String(a.created_at)); });
  }, function () {});
}
function sbAnnImg(x, mob) { return (mob && x.image_mobile_url) || x.image_url || x.image_mobile_url || ""; }
function sbAnnCard(x, force) {
  var link = x.link_url && /^https:\/\//.test(x.link_url) ? x.link_url : "";
  var dimg = force ? sbAnnImg(x, force === "m") : sbAnnImg(x, false), mimg = force ? "" : (x.image_mobile_url && x.image_mobile_url !== dimg ? x.image_mobile_url : "");
  x = Object.assign({}, x, { image_url: dimg });
  var only = x.image_url && !x.title && !x.body && !link;
  var sz = Math.max(30, Math.min(160, parseInt(x.ann_size, 10) || 100));
  return '<article class="sbann-card' + (x.image_url ? "" : " noimg") + (only ? " imgonly" : "") + '"' + (only && sz !== 100 ? ' style="--anns:' + (sz / 100) + '"' : '') + '>' +
    (x.image_url ? '<div class="sbann-media" style="--annbg:url(&quot;' + esc(encodeURI(x.image_url)) + '&quot;)">' + (mimg ? '<picture><source media="(max-width: 640px)" srcset="' + esc(mimg) + '">' : '') + '<img class="sbann-img" src="' + esc(x.image_url) + '" alt="' + esc(x.title || "תמונה מהמודעה") + '" loading="lazy">' + (mimg ? '</picture>' : '') + sbAnnFx() +
      (x.id ? '<button type="button" class="sbann-full" data-annfull="' + esc(x.id) + '" aria-label="הצגת המודעה על כל המסך" title="על כל המסך"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' : '') + '</div>' : '') +
    (only ? '' : '<div class="sbann-txt">' + (x.title ? '<h3>' + esc(x.title) + '</h3>' : '') + (x.body ? '<p>' + esc(x.body) + '</p>' : '') +
    (link ? '<a class="btn sm" href="' + esc(link) + '" target="_blank" rel="noopener">לפרטים נוספים</a>' : '') + '</div>') + '</article>';
}
function sbAnnHTML() {
  var L = SBA.items; if (!L.length) return "";
  return '<section class="sbann" aria-label="מודעות"><div class="sbann-row' + (L.length === 1 ? " one" : "") + '">' + L.map(sbAnnCard).join("") + '</div></section>';
}
function sbAnnFx() { var h = '<span class="sbann-shine" aria-hidden="true"></span><span class="sbann-fx" aria-hidden="true">'; for (var i = 0; i < 12; i++) h += '<i></i>'; return h + '</span>'; }
var SBAF = { el: null, tm: null, back: null };
function sbAnnFullClose() {
  if (!SBAF.el) return; clearTimeout(SBAF.tm); var el = SBAF.el; SBAF.el = null;
  el.classList.add("out"); setTimeout(function () { try { el.remove(); } catch (e) {} }, 260);
  document.removeEventListener("keydown", sbAnnFullKey, true);
  try { if (SBAF.back) SBAF.back.focus(); } catch (e) {}
}
function sbAnnFullKey(e) { if (e.key === "Escape") { e.preventDefault(); sbAnnFullClose(); } else if (e.key === "Tab" && SBAF.el) { e.preventDefault(); SBAF.el.querySelector(".sbannfs-x").focus(); } }
function sbAnnFull(x, auto) {
  var mob = false; try { mob = window.matchMedia("(max-width: 640px), (orientation: portrait) and (max-width: 900px)").matches; } catch (e) {}
  if (x) x = Object.assign({}, x, { image_url: sbAnnImg(x, mob) });
  if (!x || !x.image_url || SBAF.el) return;
  var link = x.link_url && /^https:\/\//.test(x.link_url) ? x.link_url : "";
  var el = document.createElement("div"); el.className = "sbannfs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", x.title || "מודעה");
  el.innerHTML = '<div class="sbannfs-box"><img src="' + esc(x.image_url) + '" alt="' + esc(x.title || "תמונה מהמודעה") + '">' + sbAnnFx() + '</div>' +
    '<button type="button" class="sbannfs-x" aria-label="סגירת המודעה">✕</button>' +
    ((x.title || x.body || link) ? '<div class="sbannfs-txt">' + (x.title ? '<h3>' + esc(x.title) + '</h3>' : '') + (x.body ? '<p>' + esc(x.body) + '</p>' : '') + (link ? '<a class="btn sm" href="' + esc(link) + '" target="_blank" rel="noopener">לפרטים נוספים</a>' : '') + '</div>' : '') +
    (auto ? '<span class="sbannfs-bar" aria-hidden="true"></span>' : '');
  SBAF.back = document.activeElement; SBAF.el = el; document.body.appendChild(el);
  el.addEventListener("click", function (e) { if (!e.target.closest("a")) sbAnnFullClose(); });
  document.addEventListener("keydown", sbAnnFullKey, true);
  el.querySelector(".sbannfs-x").focus();
  if (auto) SBAF.tm = setTimeout(sbAnnFullClose, 10000);
}
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-annfull]"); if (!b) return;
  var id = b.getAttribute("data-annfull"), x = (SBA.items || []).filter(function (y) { return y.id === id; })[0]; if (x) sbAnnFull(x, false);
});
function sbAnnAuto() {
  var x = (SBA.items || []).filter(function (y) { return (y.image_url || y.image_mobile_url) && y.id; })[0]; if (!x) return;
  var key = "slm_annfs_" + x.id; try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) { return; }
  setTimeout(function () { sbAnnFull(x, true); }, 400);
}
function sbAnnInject() {
  if (!window.SB_CFG || SB.ro || !SBA_VIEWS[V.view]) return;
  /* registration, sign-in and password forms open clean, without announcements */
  if (V.view === "sbauth" && SB.mode && SB.mode !== "welcome") return;
  var m = $("main"); if (!m || m.querySelector(".sbann-wrap")) return;
  var ticker = (V.view === "sbauth" || V.view === "front" || V.view === "door" || V.view === "tdash" || V.view === "library" || V.view === "picker" || V.view === "wpick" || V.view === "sbwait") && !m.querySelector("#hmsgs") ? homeMsgsHTML() : "";
  var h = ticker + sbAnnHTML(); if (!h) return;
  var w = document.createElement("div"); w.className = "sbann-wrap"; w.innerHTML = h;
  m.insertBefore(w, m.firstChild);
  if (w.querySelector(".sbann")) try { sbAnnAuto(); } catch (e) {}
}
var SB_RENDER0 = render;
render = function (k) { SB_RENDER0(k); try { sbAnnInject(); } catch (e) {} };

/* image: shrink to at most 1600px and save as JPEG, so pages stay fast */
function sbShrink(file) {
  return new Promise(function (res, rej) {
    if (!/^image\//.test(file.type)) { rej(new Error("זה לא קובץ תמונה.")); return; }
    if (file.type === "image/gif") { res(file); return; }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var mx = 1600, w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, mx / Math.max(w, h));
      var c = document.createElement("canvas"); c.width = Math.round(w * s); c.height = Math.round(h * s);
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function (b) { b ? res(b) : rej(new Error("לא הצלחתי לעבד את התמונה.")); }, "image/jpeg", 0.85);
    };
    img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("לא הצלחתי לפתוח את התמונה.")); };
    img.src = url;
  });
}
function sbUpload(file) {
  return sbShrink(file).then(function (blob) {
    var ext = blob.type === "image/gif" ? "gif" : "jpg", path = "ann/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    return SB.cli.storage.from("media").upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000", upsert: false }).then(function (r) {
      if (r && r.error) throw r.error;
      return SB.cli.storage.from("media").getPublicUrl(path).data.publicUrl;
    });
  });
}

/* ---------- admin: announcements and settings tab ---------- */
function sbAnnImgField(E, key, id, label, hint) {
  var u = E[key];
  return '<div class="field sbannimgf"><span>' + label + '</span><div class="sbannimg">' + (u ? '<img src="' + esc(u) + '" alt="">' : '<span class="small">אין תמונה</span>') +
    '<label class="btn sm"><input type="file" data-annfile="' + key + '" accept="image/png,image/jpeg,image/webp,image/gif" hidden>' + (u ? "החלפה" : "בחירת תמונה") + '</label>' + (u ? '<button type="button" class="btn sm quiet" data-annrm="' + key + '">הסרה</button>' : '') + '</div><span class="small">' + hint + '</span></div>';
}
function sbAnnPrevHTML(E) {
  var x = { title: (E.title || "").trim(), body: (E.body || "").trim(), image_url: E.image_url, image_mobile_url: E.image_mobile_url, link_url: E.link_url, ann_size: E.ann_size };
  return '<div class="sbprevd"><span class="small">במחשב</span><div class="sbann-row one">' + sbAnnCard(x, "d") + '</div></div><div class="sbprevm"><span class="small">בטלפון</span><div class="sbann-row one">' + sbAnnCard(x, "m") + '</div></div>';
}
function sbAdmAnn(A) {
  var host = $("sbtab"); if (!host) return;
  if (SBA.all === null) {
    host.innerHTML = '<section class="card"><p>טוען…</p></section>';
    SB.cli.from("announcements").select("*").order("sort", { ascending: true }).then(function (r) {
      SBA.all = r && !r.error ? (r.data || []) : []; if (r && r.error) SBA.msg = "לא הצלחתי לטעון את המודעות: " + (r.error.message || "");
      if (V.view === "sbadmin" && SB.admTab === "ann") sbAdmAnn(A);
    }, function () { SBA.all = []; sbAdmAnn(A); });
    return;
  }
  var L = SBA.all.slice().sort(function (a, b) { return (a.sort - b.sort) || String(b.created_at).localeCompare(String(a.created_at)); });
  var E = SBA.edit, today = new Date().toISOString().slice(0, 10);
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">מודעות במסך הבית</h2><p class="small">מודעות עם טקסט ותמונה שמופיעות בראש מסכי הבית של המורים והתלמידים. אפשר לבחור שמודעה תופיע גם במסך הכניסה, לפני שנכנסים לחשבון.</p></div><div class="nav-row"><button class="btn sm primary" id="annnew">+ מודעה חדשה</button></div></div><p class="small" id="annmsg" role="status">' + esc(SBA.msg || "") + '</p></section>';
  if (E) {
    h += '<section class="card sbannedit"><h3 style="margin-top:0">' + (E.id ? "עריכת מודעה" : "מודעה חדשה") + '</h3><form id="annf" novalidate>' +
      '<label class="field"><span>כותרת</span><input id="annt" maxlength="120" value="' + esc(E.title || "") + '"></label>' +
      '<label class="field"><span>טקסט המודעה</span><textarea id="annb" rows="4" maxlength="2000">' + esc(E.body || "") + '</textarea></label>' +
      '<div class="sbannimgs">' + sbAnnImgField(E, "image_url", "d", "תמונה למחשבים", "מומלץ תמונה לרוחב, למשל 1600 על 900 פיקסלים.") +
      sbAnnImgField(E, "image_mobile_url", "m", "תמונה לטלפונים", "מומלץ תמונה לאורך, למשל 1080 על 1350 פיקסלים. אם אין, בטלפון מוצגת תמונת המחשב.") + '</div>' +
      '<p class="small">שתי התמונות לא חובה. תמונה גדולה מוקטנת אוטומטית.</p>' +
      '<div class="field sbannsz"><span id="annszl">גודל המודעה באתר: <b id="annszv">' + (E.ann_size || 100) + '%</b></span><div class="sbannszrow"><button type="button" class="btn sm" data-annsz="-10" aria-label="הקטנה">−</button><input type="range" id="annsz" min="30" max="160" step="5" value="' + (E.ann_size || 100) + '" aria-labelledby="annszl"><button type="button" class="btn sm" data-annsz="10" aria-label="הגדלה">+</button><button type="button" class="btn sm quiet" data-annsz="0">רגיל</button></div><span class="small">חל על מודעה שהיא תמונה בלבד. המסגרת מתאימה את עצמה לגודל התמונה. בתצוגה המקדימה רואים את השינוי מיד.</span></div>' +
      '<label class="field"><span>קישור לפרטים נוספים (לא חובה, מתחיל ב־https://)</span><input id="annl" dir="ltr" maxlength="600" value="' + esc(E.link_url || "") + '"></label>' +
      '<div class="sbannopts"><label><input type="checkbox" id="anna"' + (E.active !== false ? " checked" : "") + '> מוצגת עכשיו</label><label><input type="checkbox" id="annp"' + (E.public_too !== false ? " checked" : "") + '> גם במסך הכניסה, למבקרים שלא נכנסו</label><label>מוצגת מתאריך (לא חובה) <input type="date" id="annf0" value="' + esc(E.from_date || "") + '"></label><label>מוצגת עד (לא חובה) <input type="date" id="annu" value="' + esc(E.until || "") + '" min="' + today + '"></label></div>' +
      '<p class="sbmsg" id="annfmsg" role="status"></p><div class="nav-row"><button class="btn primary" type="submit" id="anngo">' + IC.save + 'שמירה ופרסום</button><button class="btn quiet" type="button" id="anncancel">ביטול</button></div></form>' +
      '<h4>תצוגה מקדימה</h4><div id="annprev" class="sbannprev2">' + sbAnnPrevHTML(E) + '</div></section>';
  }
  h += '<section class="card"><h3 style="margin-top:0">כל המודעות</h3>' + (L.length ? '<div class="sbannlist">' + L.map(function (x, i) {
    var exp = x.until && x.until < today, soon = x.from_date && x.from_date > today, st = !x.active ? "מוסתרת" : (exp ? "פג תוקף" : (soon ? "תעלה ב־" + new Date(x.from_date).toLocaleDateString("he-IL") : "מוצגת"));
    return '<div class="sbannli' + (!x.active || exp || soon ? " off" : "") + '">' + (sbAnnImg(x, false) ? '<img src="' + esc(sbAnnImg(x, false)) + '" alt="">' : '<span class="sbannnoimg" aria-hidden="true">📢</span>') +
      '<div class="sbannlit"><b>' + esc(x.title || (x.body || "").slice(0, 40) || "מודעה עם תמונה") + '</b><span class="small">' + st + (x.public_too ? " · גם במסך הכניסה" : " · רק למשתמשים מחוברים") + (x.image_url && x.image_mobile_url ? " · תמונה למחשב ולטלפון" : (x.image_mobile_url ? " · תמונה לטלפון בלבד" : "")) + (x.until ? " · עד " + esc(new Date(x.until).toLocaleDateString("he-IL")) : "") + '</span></div>' +
      '<div class="nav-row">' + (i > 0 ? '<button class="btn sm quiet" data-annup="' + esc(x.id) + '" aria-label="הזזה למעלה">▲</button>' : '') + '<button class="btn sm" data-annon="' + esc(x.id) + '">' + (x.active ? "הסתרה" : "הצגה") + '</button><button class="btn sm" data-annedit="' + esc(x.id) + '">עריכה</button>' +
      (SBA.del === x.id ? '<button class="btn sm" data-anndel2="' + esc(x.id) + '">למחוק?</button><button class="btn sm quiet" data-anndel0="1">ביטול</button>' : '<button class="btn sm quiet" data-anndel="' + esc(x.id) + '">מחיקה</button>') + '</div></div>';
  }).join("") + '</div>' : '<p class="small">עוד אין מודעות. לוחצים ׳מודעה חדשה׳.</p>') + '</section>';
  h += sbSettingsHTML();
  host.innerHTML = h; SBA.msg = "";
  function reload() { SBA.all = null; sbAnnFetch().then(function () { sbAdmAnn(A); }); }
  function msg(t) { var e = $("annmsg"); if (e) e.textContent = t; }
  $("annnew").addEventListener("click", function () { SBA.edit = { active: true, public_too: true }; sbAdmAnn(A); var t = $("annt"); if (t) t.focus(); });
  each("[data-annedit]", function (b) { b.addEventListener("click", function () { var x = SBA.all.filter(function (y) { return y.id === b.getAttribute("data-annedit"); })[0]; if (x) { SBA.edit = JSON.parse(JSON.stringify(x)); sbAdmAnn(A); window.scrollTo(0, 0); } }); });
  each("[data-annon]", function (b) { b.addEventListener("click", function () { var x = SBA.all.filter(function (y) { return y.id === b.getAttribute("data-annon"); })[0]; if (!x) return; SB.cli.from("announcements").update({ active: !x.active }).eq("id", x.id).then(function (r) { if (r && r.error) return msg("השינוי לא נשמר."); reload(); }); }); });
  each("[data-annup]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-annup"), i = L.map(function (y) { return y.id; }).indexOf(id); if (i < 1) return;
    var arr = L.slice(); var t = arr[i]; arr[i] = arr[i - 1]; arr[i - 1] = t;
    Promise.all(arr.map(function (y, k) { return y.sort === k ? null : SB.cli.from("announcements").update({ sort: k }).eq("id", y.id); })).then(reload, reload);
  }); });
  each("[data-anndel]", function (b) { b.addEventListener("click", function () { SBA.del = b.getAttribute("data-anndel"); sbAdmAnn(A); }); });
  each("[data-anndel0]", function (b) { b.addEventListener("click", function () { SBA.del = null; sbAdmAnn(A); }); });
  each("[data-anndel2]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-anndel2"), x = SBA.all.filter(function (y) { return y.id === id; })[0]; SBA.del = null;
    SB.cli.from("announcements").delete().eq("id", id).then(function (r) { if (r && r.error) return msg("המחיקה לא הצליחה."); sbRmImg(x && x.image_url); sbRmImg(x && x.image_mobile_url); SBA.msg = "המודעה נמחקה."; reload(); });
  }); });
  if (E) {
    function prev() { E.title = $("annt").value; E.body = $("annb").value; E.link_url = $("annl").value.trim(); $("annprev").innerHTML = sbAnnPrevHTML(E); }
    ["annt", "annb", "annl"].forEach(function (id) { $(id).addEventListener("input", prev); });
    E._new = E._new || {};
    function setSz(v) { v = Math.max(30, Math.min(160, Math.round(v / 5) * 5)); E.ann_size = v; $("annsz").value = v; $("annszv").textContent = v + "%"; prev(); }
    $("annsz").addEventListener("input", function () { setSz(+$("annsz").value); });
    each("[data-annsz]", function (b) { b.addEventListener("click", function () { var d = +b.getAttribute("data-annsz"); setSz(d ? (E.ann_size || 100) + d : 100); }); });
    $("anncancel").addEventListener("click", function () { if (!E._saved) Object.keys(E._new).forEach(function (k) { if (E._new[k]) sbRmImg(E[k]); }); SBA.edit = null; sbAdmAnn(A); });
    each("[data-annrm]", function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-annrm"); prev(); if (E._new[k]) sbRmImg(E[k]); E[k] = null; E._new[k] = false; sbAdmAnn(A); }); });
    each("[data-annfile]", function (inp) { inp.addEventListener("change", function () {
      var k = inp.getAttribute("data-annfile"), f = inp.files && inp.files[0]; if (!f) return; prev();
      if (f.size > 15 * 1048576) { $("annfmsg").textContent = "הקובץ גדול מדי."; return; }
      $("annfmsg").textContent = "מעלה את התמונה…";
      sbUpload(f).then(function (url) { if (E._new[k]) sbRmImg(E[k]); E[k] = url; E._new[k] = true; sbAdmAnn(A); }, function (e) { $("annfmsg").innerHTML = '<span class="sberr">ההעלאה נכשלה: ' + esc((e && e.message) || "") + '</span>'; });
    }); });
    $("annf").addEventListener("submit", function (e) {
      e.preventDefault(); prev();
      var o = { title: E.title.trim(), body: E.body.trim(), image_url: E.image_url || null, image_mobile_url: E.image_mobile_url || null, ann_size: E.ann_size || 100, link_url: E.link_url || null, active: $("anna").checked, public_too: $("annp").checked, from_date: $("annf0").value || null, until: $("annu").value || null };
      if (o.link_url && !/^https:\/\//.test(o.link_url)) { $("annfmsg").innerHTML = '<span class="sberr">הקישור צריך להתחיל ב־https://</span>'; return; }
      if (o.from_date && o.until && o.until < o.from_date) { $("annfmsg").innerHTML = '<span class="sberr">תאריך הסיום מוקדם מתאריך ההתחלה.</span>'; return; }
      if (!o.title && !o.body && !o.image_url && !o.image_mobile_url) { $("annfmsg").innerHTML = '<span class="sberr">כותבים כותרת או טקסט, או מוסיפים תמונה.</span>'; return; }
      $("anngo").disabled = true; $("annfmsg").textContent = "שומר…";
      var q = E.id ? SB.cli.from("announcements").update(o).eq("id", E.id) : SB.cli.from("announcements").insert(Object.assign(o, { sort: -Math.round(Date.now() / 1000) }));
      q.then(function (r) {
        if (r && r.error) { $("anngo").disabled = false; $("annfmsg").innerHTML = '<span class="sberr">השמירה נכשלה: ' + esc(r.error.message || "") + '</span>'; return; }
        E._saved = true; SBA.edit = null; SBA.msg = "המודעה נשמרה" + (!o.active ? "." : (o.from_date && o.from_date > today ? " ותעלה לאתר ב־" + new Date(o.from_date).toLocaleDateString("he-IL") + "." : " ומוצגת עכשיו במסך הבית.")); reload();
      }, function () { $("anngo").disabled = false; $("annfmsg").textContent = "השמירה נכשלה."; });
    });
  }
  sbSettingsBind(A);
}
function sbRmImg(url) {
  if (!url || !SB.cli) return; var m = String(url).match(/\/media\/(ann\/[^?#]+)/); if (!m) return;
  SB.cli.storage.from("media").remove([m[1]]).then(function () {}, function () {});
}

/* ---------- 2. program settings: rotating messages and learner defaults ---------- */
var SBSET = null;
function sbSettingsHTML() {
  if (!SBSET) { SBSET = JSON.parse(JSON.stringify({ msgs: CFG.msgs || [], msgInt: CFG.msgInt || 8, defs: CFG.defs || {} })); }
  var d = SBSET.defs;
  function tg(k, v, cur, t) { return '<button type="button" class="chip" data-stk="' + k + '" data-stv="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + t + '</button>'; }
  return '<section class="card"><h2 style="margin-top:0">מסרים מתחלפים</h2><p class="small">שורות קצרות שמתחלפות אחת אחרי השנייה בראש מסכי הבית ובמסך הכניסה. מתאים להודעות קצרות כמו ׳חג שמח!׳ או ׳נוספו סיפורים חדשים׳.</p><div id="stmlist"></div><div class="nav-row"><button type="button" class="btn sm" id="stmadd">+ מסר חדש</button></div>' +
    '<div class="row"><span>זמן לכל מסר</span>' + [5, 8, 12].map(function (x) { return '<button type="button" class="chip" data-stint="' + x + '" aria-pressed="' + (SBSET.msgInt === x) + '">' + x + ' שניות</button>'; }).join("") + '</div></section>' +
    '<section class="card"><h2 style="margin-top:0">ברירות מחדל ללומדים חדשים</h2><p class="small">חל על לומדים שנוצרים מעכשיו. כל לומד יכול לשנות לעצמו בהתאמות.</p>' +
    '<div class="row"><span>מצב רגוע</span>' + tg("calm", "1", d.calm || "1", "פועל") + tg("calm", "0", d.calm || "1", "כבוי") + '</div>' +
    '<div class="row"><span>קצב במשחקים</span>' + tg("tp", "0", d.m27 && d.tp || "0", "בלי לחץ זמן") + tg("tp", "1", d.m27 && d.tp || "0", "עם זמן") + '</div>' +
    '<div class="row"><span>צלילים</span>' + tg("snd", "1", d.snd || "1", "פועלים") + tg("snd", "0", d.snd || "1", "כבויים") + '</div>' +
    '<div class="row"><span>ניקוד</span>' + tg("nk", "a", d.m27 && d.nk || "a", "לפי הרמה") + tg("nk", "1", d.m27 && d.nk || "a", "עם ניקוד") + tg("nk", "0", d.m27 && d.nk || "a", "בלי ניקוד") + '</div></section>' +
    '<div class="nav-row adm-save"><button class="btn primary lg" id="stsave">' + IC.save + 'שמירת ההגדרות</button><span class="small" id="stmsg" role="status"></span></div>';
}
function sbSettingsBind(A) {
  if (!$("stsave")) return;
  function mlist() {
    var el = $("stmlist"); if (!el) return;
    el.innerHTML = SBSET.msgs.length ? SBSET.msgs.map(function (m, i) { return '<div class="cfmrow' + (m.on === false ? " off" : "") + '"><span class="cfmn">' + (i + 1) + '</span><textarea class="wta cfmt" rows="2" maxlength="220" data-stm="' + i + '" placeholder="כותבים מסר קצר">' + esc(m.t || "") + '</textarea><div class="nav-row"><button type="button" class="btn sm" data-stmon="' + i + '">' + (m.on === false ? "הצגה" : "הסתרה") + '</button>' + (i ? '<button type="button" class="btn sm quiet" data-stmup="' + i + '">▲</button>' : '') + '<button type="button" class="btn sm quiet" data-stmdel="' + i + '">מחיקה</button></div></div>'; }).join("") : '<p class="small">אין מסרים.</p>';
    each("[data-stm]", function (t) { t.addEventListener("input", function () { SBSET.msgs[+t.getAttribute("data-stm")].t = t.value; }); });
    each("[data-stmon]", function (b) { b.addEventListener("click", function () { var m = SBSET.msgs[+b.getAttribute("data-stmon")]; m.on = m.on === false; mlist(); }); });
    each("[data-stmdel]", function (b) { b.addEventListener("click", function () { SBSET.msgs.splice(+b.getAttribute("data-stmdel"), 1); mlist(); }); });
    each("[data-stmup]", function (b) { b.addEventListener("click", function () { var i = +b.getAttribute("data-stmup"), x = SBSET.msgs[i]; SBSET.msgs[i] = SBSET.msgs[i - 1]; SBSET.msgs[i - 1] = x; mlist(); }); });
  }
  mlist();
  $("stmadd").addEventListener("click", function () { if (SBSET.msgs.length >= 12) return; SBSET.msgs.push({ t: "", on: true }); mlist(); var ts = document.querySelectorAll("[data-stm]"); if (ts.length) ts[ts.length - 1].focus(); });
  each("[data-stint]", function (b) { b.addEventListener("click", function () { SBSET.msgInt = +b.getAttribute("data-stint"); each("[data-stint]", function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  each("[data-stk]", function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-stk"); if (!SBSET.defs.m27) { SBSET.defs.m27 = 1; delete SBSET.defs.nk; delete SBSET.defs.tp; } SBSET.defs[k] = b.getAttribute("data-stv"); each('[data-stk="' + k + '"]', function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  $("stsave").addEventListener("click", function () {
    var val = { msgs: SBSET.msgs.map(function (m) { return { t: String(m.t || "").trim().slice(0, 220), on: m.on !== false }; }).filter(function (m) { return m.t; }), msgInt: SBSET.msgInt, defs: SBSET.defs };
    $("stmsg").textContent = "שומר…";
    SB.cli.from("app_config").upsert({ key: "app", value: val, updated_at: new Date().toISOString() }, { onConflict: "key" }).then(function (r) {
      if (r && r.error) { $("stmsg").textContent = "השמירה נכשלה: " + (r.error.message || ""); return; }
      CFG = Object.assign({}, CFG, JSON.parse(JSON.stringify(val))); SBSET.msgs = val.msgs; mlist(); $("stmsg").textContent = "ההגדרות נשמרו.";
    }, function () { $("stmsg").textContent = "השמירה נכשלה."; });
  });
}

/* ---------- 3a. overview and reports ---------- */
function sbDayK(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function sbAdmOv(A) {
  var host = $("sbtab"); if (!host) return;
  var admId = SB.user.id, users = A.users.filter(function (u) { return u.id !== admId; });
  var appr = users.filter(function (u) { return u.status === "approved"; }).length, pend = users.filter(function (u) { return u.status === "pending"; }).length;
  var wk = Date.now() - 7 * 864e5, act7 = A.learners.filter(function (x) { return x.last >= wk; }).length;
  var T = { reads: 0, games: 0, writes: 0, ws: 0 }, days = {}, n14 = 14, end = new Date(); end.setHours(0, 0, 0, 0);
  A.learners.forEach(function (x) { ["reads", "games", "writes", "ws"].forEach(function (f) { (x.p[f] || []).forEach(function (e) { if (!e || !e.t) return; T[f]++; var k = sbDayK(e.t); days[k] = (days[k] || 0) + 1; }); }); });
  var vals = [], labs = [];
  for (var i = n14 - 1; i >= 0; i--) { var d = new Date(end.getTime() - i * 864e5); vals.push(days[sbDayK(d)] || 0); labs.push(d.getDate() + "/" + (d.getMonth() + 1)); }
  var alerts = [];
  if (pend) alerts.push(['acc', pend === 1 ? "בקשת הצטרפות אחת ממתינה לאישור" : pend + " בקשות הצטרפות ממתינות לאישור"]);
  if (SB.fbNew) alerts.push(['fb', SB.fbNew === 1 ? "פנייה חדשה אחת" : SB.fbNew + " פניות חדשות"]);
  if (SB.unread) alerts.push(['msg', SB.unread === 1 ? "הודעה חדשה ממורה" : SB.unread + " הודעות חדשות ממורים"]);
  var recent = users.filter(function (u) { return u.last_seen; }).sort(function (a, b) { return String(b.last_seen).localeCompare(String(a.last_seen)); }).slice(0, 6);
  var h = '<section class="card"><h2 style="margin-top:0">סקירה</h2>' + (alerts.length ? '<div class="sbalerts">' + alerts.map(function (a) { return '<button class="sbalert" data-sbgo="' + a[0] + '">' + esc(a[1]) + ' ›</button>'; }).join("") + '</div>' : '<p class="small">אין משימות שממתינות לך. הכול מעודכן ✓</p>') + '</section>';
  h += '<section class="tiles sbtiles">' + [["חשבונות פעילים", appr], ["ממתינים לאישור", pend], ["לומדים", A.learners.length], ["לומדים פעילים השבוע", act7], ["סיפורים שנקראו", T.reads], ["משחקים ששוחקו", T.games], ["דפי עבודה", T.ws], ["תרגילי כתיבה", T.writes]].map(function (x) { return '<div class="tile"><span class="lab">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join("") + '</section>';
  h += '<section class="sbugrid"><div class="card"><h3 style="margin-top:0">פעילות הלמידה ב־14 הימים האחרונים</h3><p class="small">סיפורים, משחקים, דפי עבודה ותרגילי כתיבה, יחד.</p>' + sbCols(vals, labs, 2) + '</div>' +
    '<div class="card"><h3 style="margin-top:0">נכנסו לאחרונה</h3>' + (recent.length ? '<ul class="sbrecent">' + recent.map(function (u) { return '<li><b>' + esc(u.full_name || u.email) + '</b><span class="small">' + esc(sbWhen(u.last_seen)) + '</span></li>'; }).join("") + '</ul>' : '<p class="small">עוד אין כניסות.</p>') + '</div></section>';
  h += '<section class="card"><h2 style="margin-top:0">דוחות</h2><p class="small">דוחות להורדה. קובץ HTML נפתח בדפדפן, ומשם אפשר להדפיס או לשמור כ־PDF. קובץ CSV נפתח באקסל.</p><div class="sbreps">' +
    [["full", "דוח ניהול מלא", "חשבונות, לומדים, פעילות ודירוגים, בקובץ מעוצב אחד."], ["acc", "רשימת החשבונות", "שם, מייל, מצב, תאריך הרשמה וכניסה אחרונה (אקסל)."], ["lrn", "כל הלומדים וההתקדמות", "סולם, דרגה, פעילות וציונים לכל לומד (אקסל)."], ["use", "דוח שימוש באתר", "כניסות, מסכים, מכשירים ושעות (בלשונית ׳שימוש באתר׳)."], ["fb", "פניות ודירוגים", "כל הפניות עם הדירוגים (בלשונית ׳פניות ודירוגים׳)."]].map(function (r) { return '<button class="sbrep" data-sbrep="' + r[0] + '"><b>' + r[1] + '</b><span class="small">' + r[2] + '</span></button>'; }).join("") +
    '</div><p class="small" id="sbrepmsg" role="status"></p></section>';
  host.innerHTML = h;
  each("[data-sbgo]", function (b) { b.addEventListener("click", function () { SB.admTab = b.getAttribute("data-sbgo"); renderSbAdmin(); }); });
  each("[data-sbrep]", function (b) { b.addEventListener("click", function () { sbMakeRep(A, b.getAttribute("data-sbrep")); }); });
}
function sbCsv(rows) { var qq = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }; return "﻿" + rows.map(function (r) { return r.map(qq).join(","); }).join("\r\n"); }
function sbLrnRow(x, em) {
  var u = em[x.owner] || {}, p = x.p, ws = p.ws || [], rd = (p.reads || []).filter(function (r) { return typeof r.sc === "number"; });
  return { acc: u.full_name || u.email || "", mail: u.email || "", name: p.name, sec: secLabel(p), lvl: p.level, last: x.last, reads: (p.reads || []).length, games: (p.games || []).length, writes: (p.writes || []).length, ws: ws.length, wsAvg: gsAvg(ws.map(function (w) { return gsRec(w, p); })), rdAvg: gsAvg(rd.map(function (r) { return gsPc((STORY[r.s] || {}).lvl, r.sc); })), aloud: (p.aloud || []).length };
}
function sbMakeRep(A, kind) {
  var date = new Date().toISOString().slice(0, 10), em = {}; A.users.forEach(function (u) { em[u.id] = u; });
  var note = $("sbrepmsg"), stl = { approved: "פעיל", pending: "ממתין לאישור", blocked: "חסום" };
  if (kind === "use" || kind === "fb") { SB.admTab = kind; renderSbAdmin(); return; }
  if (kind === "acc") { saveFile("סולמאות-חשבונות-" + date + ".csv", sbCsv([["שם", "אימייל", "מצב", "דרך הרשמה", "נרשם", "כניסה אחרונה", "לומדים"]].concat(A.users.map(function (u) { return [u.full_name, u.email, stl[u.status] || u.status, u.provider === "google" ? "Google" : "מייל וסיסמה", u.created_at ? new Date(u.created_at).toLocaleDateString("he-IL") : "", u.last_seen ? new Date(u.last_seen).toLocaleString("he-IL") : "", A.learners.filter(function (x) { return x.owner === u.id; }).length]; })))); if (note) note.textContent = "הקובץ ירד."; return; }
  if (kind === "lrn") { saveFile("סולמאות-לומדים-" + date + ".csv", sbCsv([["חשבון", "אימייל", "לומד", "סולם", "דרגה", "פעילות אחרונה", "סיפורים", "הצלחה בשאלות (סולם כללי)", "משחקים", "תרגילי כתיבה", "דפי עבודה", "הצלחה בדפי עבודה (סולם כללי)", "קריאות בקול"]].concat(A.learners.map(function (x) { var r = sbLrnRow(x, em); return [r.acc, r.mail, r.name, r.sec, r.lvl, r.last ? new Date(r.last).toLocaleDateString("he-IL") : "", r.reads, r.rdAvg == null ? "" : r.rdAvg + "%", r.games, r.writes, r.ws, r.wsAvg == null ? "" : r.wsAvg + "%", r.aloud]; })))); if (note) note.textContent = "הקובץ ירד."; return; }
  var e = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function tbl(head, rows) { return '<table><thead><tr>' + head.map(function (x) { return '<th>' + e(x) + '</th>'; }).join("") + '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + e(x) + '</td>'; }).join("") + '</tr>'; }).join("") : '<tr><td colspan="' + head.length + '">אין נתונים</td></tr>') + '</tbody></table>'; }
  var T = { reads: 0, games: 0, writes: 0, ws: 0 }, wk = Date.now() - 7 * 864e5, mo = Date.now() - 30 * 864e5;
  A.learners.forEach(function (x) { ["reads", "games", "writes", "ws"].forEach(function (f) { T[f] += (x.p[f] || []).length; }); });
  var fbP = SB.cli.from("feedback").select("rating").then(function (r) { return r && !r.error ? r.data || [] : []; }, function () { return []; });
  if (note) note.textContent = "מכין את הדוח…";
  fbP.then(function (fb) {
    var rated = fb.filter(function (x) { return x.rating; }), avgR = rated.length ? (rated.reduce(function (s, x) { return s + x.rating; }, 0) / rated.length).toFixed(1) : "—";
    var lr = A.learners.map(function (x) { return sbLrnRow(x, em); }).sort(function (a, b) { return (b.last || 0) - (a.last || 0); });
    var html = '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>סולמאות – דוח ניהול</title><style>body{font:14px/1.6 Arial,"Segoe UI",sans-serif;color:#1d1a33;margin:0;padding:28px max(16px,4vw)}h1{margin:0;color:#4b2bd6;font-size:1.9rem}h2{font-size:1.2rem;margin:26px 0 8px;border-bottom:2px solid #e2ddf3;padding-bottom:4px}.sub{color:#5b5675;margin:2px 0 16px}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.k div{border:1px solid #e2ddf3;border-radius:12px;padding:10px 12px}.k b{display:block;font-size:1.6rem;color:#4b2bd6}table{border-collapse:collapse;width:100%;margin:6px 0;font-size:.92rem}th,td{border:1px solid #e2ddf3;padding:5px 7px;text-align:right}th{background:#f3f0ff}.foot{margin-top:30px;color:#5b5675;font-size:.85rem}@media print{body{padding:0}h2{break-after:avoid}tr{break-inside:avoid}}</style></head><body>' +
      '<h1>סולמאות · דוח ניהול</h1><p class="sub">הופק ב־' + e(new Date().toLocaleString("he-IL")) + '</p>' +
      '<h2>תמונת מצב</h2><div class="k">' + [["חשבונות", A.users.length], ["ממתינים לאישור", A.users.filter(function (u) { return u.status === "pending"; }).length], ["לומדים", A.learners.length], ["פעילים השבוע", A.learners.filter(function (x) { return x.last >= wk; }).length], ["פעילים בחודש", A.learners.filter(function (x) { return x.last >= mo; }).length], ["סיפורים שנקראו", T.reads], ["משחקים", T.games], ["דפי עבודה", T.ws], ["תרגילי כתיבה", T.writes], ["דירוג ממוצע", avgR + (rated.length ? " (" + rated.length + ")" : "")]].map(function (x) { return '<div>' + e(x[0]) + '<b>' + e(x[1]) + '</b></div>'; }).join("") + '</div>' +
      '<h2>חשבונות</h2>' + tbl(["שם", "אימייל", "מצב", "נרשם", "כניסה אחרונה", "לומדים"], A.users.map(function (u) { return [u.full_name, u.email, stl[u.status] || u.status, u.created_at ? new Date(u.created_at).toLocaleDateString("he-IL") : "", u.last_seen ? new Date(u.last_seen).toLocaleDateString("he-IL") : "", A.learners.filter(function (x) { return x.owner === u.id; }).length]; })) +
      '<h2>לומדים</h2>' + tbl(["לומד", "חשבון", "סולם", "דרגה", "פעילות אחרונה", "סיפורים", "הצלחה בשאלות (סולם כללי)", "משחקים", "דפי עבודה", "הצלחה בדפים (סולם כללי)", "כתיבה"], lr.map(function (r) { return [r.name, r.acc, r.sec, r.lvl, r.last ? new Date(r.last).toLocaleDateString("he-IL") : "—", r.reads, r.rdAvg == null ? "—" : r.rdAvg + "%", r.games, r.ws, r.wsAvg == null ? "—" : r.wsAvg + "%", r.writes]; })) +
      '<p class="foot">כדי לשמור כ־PDF: פותחים את הקובץ בדפדפן ← הדפסה ← שמירה כ־PDF.</p></body></html>';
    saveFile("סולמאות-דוח-ניהול-" + date + ".html", html); if (note) note.textContent = "הדוח ירד.";
  });
}

/* ---------- 3b. all learners ---------- */
var SBL = { q: "", sec: "all", sort: "last" };
function sbAdmLrn(A) {
  var host = $("sbtab"); if (!host) return;
  var em = {}; A.users.forEach(function (u) { em[u.id] = u; });
  var q = SBL.q.trim().toLowerCase();
  var L = A.learners.filter(function (x) { var u = em[x.owner] || {}; return (SBL.sec === "all" || secHas(x.p, SBL.sec)) && (!q || (x.p.name + " " + (u.full_name || "") + " " + (u.email || "")).toLowerCase().indexOf(q) >= 0); });
  L.sort(function (a, b) { return SBL.sort === "name" ? a.p.name.localeCompare(b.p.name, "he") : (SBL.sort === "lvl" ? (b.p.level - a.p.level) : (b.last - a.last)); });
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">כל הלומדים</h2><p class="small">' + A.learners.length + ' לומדים בכל החשבונות. לוחצים ׳דוח מלא׳ כדי לראות את כל ההתקדמות של לומד.</p></div></div>' +
    '<div class="sbfilters"><label class="field"><span class="vh">חיפוש</span><input id="lrq" placeholder="חיפוש לפי שם לומד או חשבון" value="' + esc(SBL.q) + '"></label>' +
    '<div class="nav-row">' + [["all", "הכול"], ["read", "סולם קריאה"], ["write", "סולם כתיבה"]].map(function (x) { return '<button class="btn sm' + (SBL.sec === x[0] ? " primary" : "") + '" data-lrs="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>' +
    '<label class="field sbsort"><span>מיון</span><select id="lrsort"><option value="last"' + (SBL.sort === "last" ? " selected" : "") + '>פעילות אחרונה</option><option value="name"' + (SBL.sort === "name" ? " selected" : "") + '>שם</option><option value="lvl"' + (SBL.sort === "lvl" ? " selected" : "") + '>דרגה</option></select></label></div></section>';
  h += '<section class="card">' + (L.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>לומד</th><th>חשבון</th><th>סולם</th><th>דרגה</th><th>פעילות אחרונה</th><th>סיפורים</th><th>משחקים</th><th>דפי עבודה</th><th>כתיבה</th><th></th></tr></thead><tbody>' + L.map(function (x) {
    var r = sbLrnRow(x, em), idle = !x.last || x.last < Date.now() - 14 * 864e5;
    return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.acc) + '</td><td>' + r.sec + '</td><td>' + r.lvl + '</td><td' + (idle ? ' class="sbidle"' : '') + '>' + (r.last ? esc(new Date(r.last).toLocaleDateString("he-IL")) : "—") + '</td><td>' + r.reads + (r.rdAvg != null ? ' · ' + r.rdAvg + '%' : '') + '</td><td>' + r.games + '</td><td>' + r.ws + (r.wsAvg != null ? ' · ' + r.wsAvg + '%' : '') + '</td><td>' + r.writes + '</td><td><button class="btn sm primary" data-sbv="' + esc(x.k) + '" data-sbo="' + esc(x.owner) + '">' + IC.chart + 'דוח מלא</button></td></tr>';
  }).join("") + '</tbody></table></div><p class="small">תאריך באדום: לא היה פעיל יותר משבועיים.</p>' : '<p class="small">אין לומדים שמתאימים לחיפוש.</p>') + '</section>';
  host.innerHTML = h;
  var qi = $("lrq"); qi.addEventListener("input", function () { SBL.q = qi.value; var pos = qi.selectionStart; sbAdmLrn(A); var n = $("lrq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
  each("[data-lrs]", function (b) { b.addEventListener("click", function () { SBL.sec = b.getAttribute("data-lrs"); sbAdmLrn(A); }); });
  $("lrsort").addEventListener("change", function () { SBL.sort = this.value; sbAdmLrn(A); });
  each("[data-sbv]", function (b) { b.addEventListener("click", function () { var x = A.learners.filter(function (y) { return y.k === b.getAttribute("data-sbv") && y.owner === b.getAttribute("data-sbo"); })[0]; if (x) sbView(x); }); });
}

/* ---------- 3c. attendance across accounts (reuses the teacher's attendance journal, read only) ---------- */
var SBATT = { owner: null };
function sbAdmAtt(A) {
  var host = $("sbtab"); if (!host) return;
  var owners = A.users.filter(function (u) { return A.learners.some(function (x) { return x.owner === u.id; }); }).sort(function (a, b) { return (a.full_name || a.email).localeCompare(b.full_name || b.email, "he"); });
  if (!owners.length) { host.innerHTML = '<section class="card"><h2 style="margin-top:0">יומן נוכחות</h2><p>עוד אין לומדים באף חשבון.</p></section>'; return; }
  if (!SBATT.owner || !owners.some(function (u) { return u.id === SBATT.owner; })) SBATT.owner = owners[0].id;
  var u = owners.filter(function (x) { return x.id === SBATT.owner; })[0], map = {};
  A.learners.filter(function (x) { return x.owner === u.id; }).forEach(function (x) { map[x.id] = x.p; });
  var pre = '<section class="card attpick"><label class="field"><span>החשבון</span><select id="sbatto">' + owners.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === u.id ? " selected" : "") + '>' + esc(x.full_name || x.email) + '</option>'; }).join("") + '</select></label><p class="small">היומן מתמלא לבד: בכל פעם שתלמיד נכנס לתוכנה נרשמים התאריך והשעה. כאן רואים את היומן של כל חשבון, לקריאה בלבד.</p></section>';
  host.innerHTML = '<div id="admbody"></div>';
  attRender(map, u.full_name || u.email, function () { if (V.view === "sbadmin" && SB.admTab === "att") sbAdmAtt(A); }, pre);
  var sel = $("sbatto"); if (sel) sel.addEventListener("change", function () { SBATT.owner = sel.value; sbAdmAtt(A); });
}

/* ---------- 3d. reading and writing assessments of all teachers (read only) ---------- */
var SBASM = { rows: null, open: null };
function sbAdmAsm(A) {
  var host = $("sbtab"); if (!host) return;
  if (!SBASM.rows) {
    host.innerHTML = '<section class="card"><p>טוען הערכות…</p></section>';
    sbAll(function () { return SB.cli.from("user_data").select("owner_id,k,v").like("k", "slm_asm%"); }).then(function (rows) {
      var out = [];
      rows.forEach(function (r) { var arr = []; try { arr = JSON.parse((r.v && r.v.__s) || "[]") || []; } catch (e) {} if (Array.isArray(arr)) arr.forEach(function (x) { if (x && x.a) out.push({ owner: r.owner_id, x: x }); }); });
      out.sort(function (a, b) { return (b.x.upd || b.x.t || 0) - (a.x.upd || a.x.t || 0); });
      SBASM.rows = out; if (V.view === "sbadmin" && SB.admTab === "asm") sbAdmAsm(A);
    }, function (e) { host.innerHTML = '<section class="card"><p class="sberr">לא הצלחתי לטעון: ' + esc((e && e.message) || "") + '</p></section>'; });
    return;
  }
  var em = {}; A.users.forEach(function (u) { em[u.id] = u; });
  if (SBASM.open) {
    var c = SBASM.open, a = c.x.a;
    host.innerHTML = '<section class="card"><div class="adm-tools"><div><span class="eyebrow">דוח הערכת קריאה וכתיבה</span><h2>' + esc(a.name || "") + '</h2><p class="small">מאת ' + esc((em[c.owner] || {}).full_name || (em[c.owner] || {}).email || "") + ' · לקריאה בלבד</p></div><div class="nav-row"><button class="btn sm" id="sbasmback">‹ לכל ההערכות</button><button class="btn sm primary" id="sbasmdl">' + IC.save + 'הורדת הדוח</button></div></div></section><section class="card asm-rep">' + asmReportBody(c.x, false) + '</section>';
    $("sbasmback").addEventListener("click", function () { SBASM.open = null; sbAdmAsm(A); });
    $("sbasmdl").addEventListener("click", function () { saveFile("הערכת-קריאה-וכתיבה-" + (a.name || "").replace(/\s+/g, "-") + "-" + (a.date || "") + ".html", asmReportFile(c.x)); });
    window.scrollTo(0, 0); return;
  }
  var L = SBASM.rows;
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">הערכות קריאה וכתיבה</h2><p class="small">כל ההערכות שהמורים מילאו, לקריאה בלבד. הערכה חדשה ממלאים מתוך לוח המורה, בלשונית ׳הערכות׳.</p></div><div class="nav-row"><button class="btn sm" id="sbasmref">רענון</button></div></div></section>';
  h += '<section class="card">' + (L.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>שם הנבדק</th><th>תאריך</th><th>מעריך</th><th>חשבון</th><th>שכבת התערבות</th><th></th></tr></thead><tbody>' + L.map(function (r, i) {
    var a = r.x.a, tr = { t: -1 }; try { tr = aTier(aScores(a)); } catch (e) {}
    var u = em[r.owner] || {};
    return '<tr><td>' + esc(a.name || "ללא שם") + '</td><td>' + esc(a.date || fmtD(r.x.t)) + '</td><td>' + esc(a.evaluator || "") + '</td><td>' + esc(u.full_name || u.email || "") + '</td><td>' + (tr.t >= 0 ? esc(tr.n.split(":")[0]) : "—") + '</td><td><button class="btn sm primary" data-sbasm="' + i + '">דוח</button></td></tr>';
  }).join("") + '</tbody></table></div>' : '<p class="small">עוד אין הערכות.</p>') + '</section>';
  host.innerHTML = h;
  $("sbasmref").addEventListener("click", function () { SBASM.rows = null; sbAdmAsm(A); });
  each("[data-sbasm]", function (b) { b.addEventListener("click", function () { SBASM.open = L[+b.getAttribute("data-sbasm")]; sbAdmAsm(A); }); });
}
