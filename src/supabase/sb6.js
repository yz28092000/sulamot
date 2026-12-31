/* ---------- join requests: name and email only; after approval, a personal link finishes the sign-up ---------- */
var SBJOIN = { su: "בקשת ההצטרפות שלך לסולמאות אושרה", body: "שלום {שם},\n\nבקשת ההצטרפות שלך לסולמאות אושרה.\nכדי להשלים את ההרשמה נכנסים לקישור האישי הזה, בוחרים תפקיד וסיסמה, ומתחילים:\n{קישור}\n\nהקישור אישי ומתאים לכתובת המייל הזאת בלבד. הוא בתוקף 30 יום.\n\nבברכה,\nצוות סולמאות" };
function sbJoinLink(tok) { return location.origin + location.pathname + "?join=" + tok; }
/* WhatsApp: opens WhatsApp with the message ready; the admin picks the contact */
var IC_WA = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="vertical-align:-3px;margin-inline-end:4px"><path fill="#25d366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M8.6 7.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.2.3 0 .5.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.4.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.8-.2 1.5s-1.4 1.3-1.9 1.3c-.5.1-1.1.2-3.5-.8-2.9-1.2-4.8-4.2-4.9-4.4-.2-.2-1.2-1.6-1.2-3s.8-2.1 1-2.3z"/></svg>';
/* a phone typed or picked: Israeli numbers become 972…; returns "" when it does not look like a phone */
function sbWaPhone(t) { var d = String(t || "").replace(/[^\d+]/g, ""); if (/^\+/.test(d)) d = d.slice(1); else if (/^00/.test(d)) d = d.slice(2); else if (/^0\d{8,9}$/.test(d)) d = "972" + d.slice(1); d = d.replace(/\D/g, ""); return d.length >= 9 && d.length <= 15 ? d : ""; }
function sbHasContacts() { return !!(navigator.contacts && navigator.contacts.select && window.ContactsManager); }
function sbJoinWa(r, phone) {
  var t = "שלום " + (r.name || "") + ",\nבקשת ההצטרפות שלך לסולמאות אושרה.\nלהשלמת ההרשמה נכנסים לקישור האישי, בוחרים תפקיד וסיסמה, ומתחילים:\n" + sbJoinLink(r.token) + "\n\nהקישור אישי ומתאים לכתובת המייל " + r.email + " בלבד. הוא בתוקף 30 יום.\nבברכה, צוות סולמאות";
  return "https://wa.me/" + (phone || "") + "?text=" + encodeURIComponent(t);
}
/* a general WhatsApp panel: pick a contact or type a number, then open WhatsApp with the text ready. o: { title, text, onSent } */
function sbWaPanel(host, o) {
  if (!host) return; var can = sbHasContacts();
  var url = function (n) { return "https://wa.me/" + (n || "") + "?text=" + encodeURIComponent(o.text); };
  host.innerHTML = '<div class="sbwap" role="group" aria-label="שליחה בוואטסאפ"><h3>' + IC_WA + esc(o.title) + '</h3>' +
    (can ? '<button class="btn primary" type="button" data-w="pick">בחירה מאנשי הקשר</button><p class="small">או מקלידים מספר:</p>' : '<p class="small">בטלפון אנדרואיד אפשר לבחור ישר מאנשי הקשר. כאן מקלידים את מספר הטלפון:</p>') +
    '<div class="plrow"><label class="field"><span>מספר טלפון</span><input data-w="ph" type="tel" dir="ltr" autocomplete="tel" placeholder="050-1234567"></label></div>' +
    '<p class="small" data-w="who" role="status"></p>' +
    '<div class="nav-row"><a class="btn primary off" data-w="go" target="_blank" rel="noopener" aria-disabled="true">פתיחה בוואטסאפ</a>' +
    '<a class="btn quiet" data-w="no" target="_blank" rel="noopener" href="' + esc(url("")) + '">בלי מספר (בוחרים בוואטסאפ)</a><button class="btn quiet" type="button" data-w="x">סגירה</button></div></div><style>.sbwap{margin:14px 0;padding:14px 16px;border:2px solid #25d36655;border-radius:14px;background:#f2fcf5;color:#1d2433}.sbwap h3{margin:0 0 10px;color:#1d2433}.sbwap .small{color:#3b4456}.sbwap .field{max-width:280px}.sbwap .off{opacity:.45;cursor:not-allowed}</style>';
  var q = function (k) { return host.querySelector('[data-w="' + k + '"]'); };
  var ph = q("ph"), go = q("go"), who = q("who");
  function upd(name) {
    var n = sbWaPhone(ph.value);
    if (n) { go.href = url(n); go.removeAttribute("aria-disabled"); go.classList.remove("off"); who.innerHTML = (name ? esc(name) + " · " : "") + '<span dir="ltr">+' + n + '</span>'; }
    else { go.removeAttribute("href"); go.setAttribute("aria-disabled", "true"); go.classList.add("off"); who.textContent = ph.value.trim() ? "המספר לא נראה תקין." : ""; }
  }
  upd(); ph.addEventListener("input", function () { upd(); });
  go.addEventListener("click", function (e) { if (!go.getAttribute("href")) { e.preventDefault(); ph.focus(); return; } if (o.onSent) o.onSent(); });
  q("no").addEventListener("click", function () { if (o.onSent) o.onSent(); });
  q("x").addEventListener("click", function () { host.innerHTML = ""; });
  if (q("pick")) q("pick").addEventListener("click", function () {
    navigator.contacts.select(["name", "tel"], { multiple: false }).then(function (L) {
      var c = L && L[0]; if (!c) return; var tels = (c.tel || []).filter(Boolean), nm = (c.name || [])[0] || "";
      if (!tels.length) { who.textContent = "לאיש הקשר הזה אין מספר טלפון."; return; }
      ph.value = tels[0]; upd(nm); if (sbWaPhone(tels[0])) go.focus();
    }, function () { who.textContent = "לא הצלחנו לפתוח את אנשי הקשר. אפשר להקליד מספר."; });
  });
  host.scrollIntoView({ block: "center" }); if (!can) ph.focus();
}
function sbJoinMsg(r) { var f = function (t) { return t.replace(/\{שם\}/g, r.name || "").replace(/\{קישור\}/g, sbJoinLink(r.token)); }; return { su: f(SBJOIN.su), body: f(SBJOIN.body) }; }

/* the personal link's form */
function renderSbJoin() {
  var J = SB.join = SB.join || { st: "load" };
  var head = '<section class="card sbauth"><div class="sbauth-logos">' + slmLogo("full") + '</div>';
  if (J.st === "load") {
    $("main").innerHTML = head + '<h1>השלמת ההרשמה</h1><p>בודק את הקישור…</p></section>';
    SB.cli.rpc("join_info", { p_token: SB.joinTok }).then(function (r) {
      var x = r && !r.error && r.data && r.data[0];
      if (x) { J.st = "form"; J.name = x.name; J.email = x.email; } else J.st = "bad";
      renderSbJoin(); window.scrollTo(0, 0);
    }, function () { J.st = "bad"; renderSbJoin(); });
    return;
  }
  if (J.st === "bad") {
    $("main").innerHTML = head + '<h1>הקישור לא בתוקף</h1><p>אולי כבר השתמשו בו, או שעברו יותר מ־30 יום מהאישור. אם כבר השלמת את ההרשמה, נכנסים עם המייל והסיסמה. אחרת אפשר לשלוח בקשת הצטרפות חדשה.</p><div class="nav-row"><button class="btn primary" data-sbjm="in">התחברות</button><button class="btn" data-sbjm="up">בקשת הצטרפות</button></div></section>';
    each("[data-sbjm]", function (b) { b.addEventListener("click", function () { SB.joinTok = null; SB.join = null; SB.mode = b.getAttribute("data-sbjm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); }); });
    return;
  }
  $("main").innerHTML = head + '<h1>השלמת ההרשמה</h1><p class="small">הבקשה שלך אושרה. נשאר לבדוק את השם, לבחור תפקיד ולהגדיר סיסמה. אחר כך נכנסים מיד.</p>' +
    '<form id="sbjf" novalidate><label class="field"><span>שם מלא</span><input id="sbjn" autocomplete="name" maxlength="80" required value="' + esc(J.name || "") + '"></label>' +
    '<label class="field"><span>אימייל</span><input id="sbje" type="email" dir="ltr" autocomplete="username" readonly value="' + esc(J.email || "") + '"></label>' +
    '<label class="field"><span>התפקיד שלי</span><select id="sbjj" required><option value="">בוחרים תפקיד…</option>' + JOBORD.map(function (j) { return '<option value="' + j + '"' + (J.job === j ? ' selected' : '') + '>' + esc(JOBS[j].n) + '</option>'; }).join("") + '</select></label>' +
    '<div id="sbjinst">' + instFieldsHTML(J.job === "principal", J.insts || [""]) + '</div>' +
    '<label class="field"><span>סיסמה</span><input id="sbjp" type="password" autocomplete="new-password" minlength="8" required></label><p class="small">לפחות 8 תווים, עם אותיות וספרות.</p><label class="field"><span>הסיסמה שוב</span><input id="sbjp2" type="password" autocomplete="new-password" required></label>' +
    '<label class="sbagree"><input type="checkbox" id="sbjagr"> <span>קראתי ואני מסכים/ה ל<a href="terms.html" target="_blank" rel="noopener">תקנון השימוש</a> ול<a href="privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a></span></label>' +
    '<p class="sbmsg" id="sbjmsg" role="status"></p><div class="nav-row"><button class="btn primary lg" type="submit" id="sbjgo">יצירת החשבון וכניסה</button></div></form></section>';
  try { $("sbjj").focus(); } catch (e) {}
  instFieldsBind($("sbjinst"), function () { return $("sbjj").value === "principal"; });
  $("sbjj").addEventListener("change", function () { J.insts = instFieldsRead($("sbjinst")); J.job = $("sbjj").value; $("sbjinst").innerHTML = instFieldsHTML(J.job === "principal", J.insts.length ? J.insts : [""]); instFieldsBind($("sbjinst"), function () { return $("sbjj").value === "principal"; }); });
  $("sbjf").addEventListener("submit", function (e) {
    e.preventDefault();
    var nm = $("sbjn").value.trim(), jb = $("sbjj").value, pw = $("sbjp").value, m = $("sbjmsg");
    function bad(t) { m.innerHTML = '<span class="sberr">' + esc(t) + '</span>'; }
    if (!nm) return bad("כותבים שם מלא.");
    if (!JOBS[jb]) return bad("בוחרים תפקיד.");
    var insts = instFieldsRead($("sbjinst")); J.insts = insts;
    if (jb === "principal" && !insts.length) return bad("מנהל/ת מוסד כותב/ת את שם המוסד.");
    if (sbPwBad(pw)) return bad(sbPwBad(pw));
    if (pw !== $("sbjp2").value) return bad("שתי הסיסמאות לא זהות.");
    if (!$("sbjagr").checked) return bad("כדי ליצור חשבון צריך לאשר את תקנון השימוש ואת מדיניות הפרטיות.");
    var btn = $("sbjgo"); btn.disabled = true; m.textContent = "יוצר את החשבון…"; J.name = nm; J.job = jb;
    SB.cli.functions.invoke("join-complete", { body: { token: SB.joinTok, name: nm, job: jb, password: pw, insts: insts } }).then(function (r) {
      var d = (r && r.data) || {};
      if (typeof d === "string") try { d = JSON.parse(d); } catch (x) { d = {}; }
      if (!d.ok) {
        btn.disabled = false;
        if (d.error === "exists") return bad("כבר יש חשבון עם המייל הזה. נכנסים איתו, או בוחרים ׳שכחתי סיסמה׳ במסך ההתחברות.");
        if (d.error === "bad_token") { J.st = "bad"; return renderSbJoin(); }
        return bad("יצירת החשבון לא הצליחה. מנסים שוב בעוד רגע.");
      }
      m.textContent = "החשבון נוצר ✓ נכנס…";
      return SB.cli.auth.signOut().then(null, function () {}).then(function () { return SB.cli.auth.signInWithPassword({ email: J.email, password: pw }); }).then(function (s) {
        if (s.error || !s.data || !s.data.user) { SB.joinTok = null; SB.join = null; SB.mode = "in"; SB.ok = "החשבון נוצר. נכנסים עם המייל והסיסמה שבחרת."; SB.msg = ""; renderSbAuth(); return; }
        var u = s.data.user; SB.joinTok = null; SB.join = null; SB.mode = "in";
        try { if (typeof e2eWithPassword === "function") e2eWithPassword(pw, u.id); } catch (x) {}
        sbEnter(u);
      });
    }, function () { btn.disabled = false; bad("אין חיבור לשרת. בודקים את האינטרנט ומנסים שוב."); });
  });
}

/* admin: the requests, approval, and the email with the link */
function sbJoinHTML(A) {
  var L = A.joins || []; if (!L.length) return '';
  var pend = L.filter(function (r) { return r.status === "pending"; }), appr = L.filter(function (r) { return r.status === "approved"; });
  var h = '<section class="card sbpend" id="sbjoins"><h2 style="margin-top:0">בקשות הצטרפות' + (pend.length ? ' <span class="mbadge">' + pend.length + '</span>' : '') + '</h2><p class="small">' + (SB.mailOff ? 'מאשרים בקשה, ואז שולחים לה את הקישור האישי במייל דרך Gmail.' : 'מאשרים בקשה, והקישור האישי נשלח אוטומטית למייל שבבקשה.') + ' בקישור המצטרף בוחר תפקיד וסיסמה, והחשבון נפתח כבר מאושר.</p>';
  h += '<div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>אימייל</th><th>נשלחה</th><th>מצב</th><th></th></tr></thead><tbody>' + pend.concat(appr).map(function (r) {
    var act;
    if (r.status === "pending") act = '<button class="btn sm primary" data-sbja="' + esc(r.id) + '">אישור ושליחת קישור</button> <button class="btn sm quiet" data-sbjr="' + esc(r.id) + '">דחייה</button>';
    else { var mm = sbJoinMsg(r); act = (SB.mailOff ? '' : '<button class="btn sm' + (r.sent_at ? '' : ' primary') + '" data-sbjauto="' + esc(r.id) + '">' + (r.sent_at ? "שליחה אוטומטית שוב" : "שליחה אוטומטית") + '</button> ') + '<a class="btn sm' + (r.sent_at || !SB.mailOff ? ' quiet' : ' primary') + '" target="_blank" rel="noopener" data-sbjs="' + esc(r.id) + '" href="' + esc(gmailUrl(r.email, mm.su, mm.body, SB_CFG.admin)) + '">' + (r.sent_at ? "שליחה שוב ב־Gmail" : "שליחת הקישור ב־Gmail") + '</a> <button class="btn sm quiet sbwa" data-sbwa="' + esc(r.id) + '">' + IC_WA + 'שליחה בוואטסאפ</button> <button class="btn sm quiet" data-sbjc="' + esc(r.id) + '">העתקת המייל</button> <button class="btn sm quiet" data-sbjr="' + esc(r.id) + '">ביטול</button>'; }
    var st = r.status === "pending" ? "ממתינה לאישור" : (r.sent_at ? "אושרה, הקישור נשלח " + new Date(r.sent_at).toLocaleDateString("he-IL") : "אושרה, הקישור עוד לא נשלח");
    return '<tr' + (A.joinHi === r.id ? ' class="sbsel"' : '') + '><td>' + esc(r.name) + ((A.joinsPast || {})[String(r.email).toLowerCase()] ? ' <span class="small">(' + (A.joinsPast[String(r.email).toLowerCase()] === "done" ? "היה רשום בעבר" : "בקשה קודמת בוטלה") + ')</span>' : '') + '</td><td dir="ltr">' + esc(r.email) + '</td><td>' + esc(sbWhen(r.created_at)) + '</td><td>' + st + '</td><td>' + act + '</td></tr>';
  }).join("") + '</tbody></table></div><div id="sbwapanel"></div><p class="small" id="sbjnote" role="status">' + esc(A.joinNote || "") + '</p></section>';
  return h;
}
function sbJoinBind(A) {
  var host = $("sbjoins"); if (!host) return;
  function byId(id) { return (A.joins || []).filter(function (r) { return r.id === id; })[0]; }
  function note(t) { A.joinNote = t; var n = $("sbjnote"); if (n) n.textContent = t; }
  function viaRpc(id, r, b) {
    return SB.cli.rpc("approve_join", { p_id: id }).then(function (x) {
      if (x.error || !x.data) { if (b) b.disabled = false; note("האישור נכשל: " + ((x.error && x.error.message) || "")); return; }
      r.status = "approved"; r.token = x.data; r.approved_at = r.approved_at || new Date().toISOString(); A.joinHi = id;
      A.joinNote = "הבקשה של " + r.name + " אושרה. עכשיו לוחצים ׳שליחת הקישור ב־Gmail׳ או ׳שליחה בוואטסאפ׳ ושולחים את ההודעה שנפתחת.";
      sbMsgPoll(); renderSbAdmin(); var s = document.querySelector('[data-sbjs="' + id + '"]'); if (s) { s.scrollIntoView({ block: "center" }); try { s.focus(); } catch (e) {} }
    }, function () { if (b) b.disabled = false; note("האישור נכשל."); });
  }
  function send(id, b) {
    var r = byId(id); if (!r) return; b.disabled = true; note("שולח את הקישור ל־" + r.email + "…");
    SB.cli.functions.invoke("join-notify", { body: { id: id } }).then(function (x) {
      var d = (x && x.data) || {}; if (typeof d === "string") try { d = JSON.parse(d); } catch (e) { d = {}; }
      if (!d.ok) return viaRpc(id, r, b);
      r.status = "approved"; r.token = d.token; r.approved_at = r.approved_at || new Date().toISOString(); A.joinHi = id;
      if (d.sent) { r.sent_at = new Date().toISOString(); A.joinNote = "הבקשה של " + r.name + " אושרה, והקישור נשלח אוטומטית ל־" + r.email + "."; }
      else { if (d.reason === "no_mail_service") SB.mailOff = true; A.joinNote = "הבקשה של " + r.name + " אושרה, אבל השליחה האוטומטית " + (d.reason === "no_mail_service" ? "עוד לא הוגדרה" : "נכשלה") + ". לוחצים ׳שליחת הקישור ב־Gmail׳ או ׳שליחה בוואטסאפ׳ ושולחים את ההודעה שנפתחת."; }
      sbMsgPoll(); renderSbAdmin();
    }, function () { viaRpc(id, r, b); });
  }
  each("[data-sbja]", function (b) { b.addEventListener("click", function () { send(b.getAttribute("data-sbja"), b); }); });
  each("[data-sbjauto]", function (b) { b.addEventListener("click", function () { send(b.getAttribute("data-sbjauto"), b); }); });
  each("[data-sbjs]", function (a) { a.addEventListener("click", function () {
    var id = a.getAttribute("data-sbjs"), r = byId(id); if (!r || r.sent_at) return; var t = new Date().toISOString();
    setTimeout(function () { SB.cli.from("join_requests").update({ sent_at: t }).eq("id", id).then(function (x) { if (!x || !x.error) { r.sent_at = t; A.joinNote = "הקישור סומן כנשלח ל־" + r.email + "."; if (V.view === "sbadmin") renderSbAdmin(); } }, function () {}); }, 600);
  }); });
  function markSent(id) {
    var r = byId(id); if (!r || r.sent_at) return; var t = new Date().toISOString();
    setTimeout(function () { SB.cli.from("join_requests").update({ sent_at: t }).eq("id", id).then(function (x) { if (!x || !x.error) { r.sent_at = t; A.joinNote = "הקישור סומן כנשלח ל־" + r.name + "."; if (V.view === "sbadmin") renderSbAdmin(); } }, function () {}); }, 1200);
  }
  /* WhatsApp: pick the person from the phone's contacts (or type the number), then open WhatsApp straight to them */
  each("[data-sbwa]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-sbwa"), r = byId(id), host = $("sbwapanel"); if (!r || !host) return;
    var can = sbHasContacts();
    host.innerHTML = '<div class="sbwap" role="group" aria-label="שליחה בוואטסאפ"><h3>' + IC_WA + 'שליחת הקישור בוואטסאפ ל־' + esc(r.name) + '</h3>' +
      (can ? '<button class="btn primary" type="button" id="sbwapick">בחירה מאנשי הקשר</button><p class="small">או מקלידים מספר:</p>' : '<p class="small">בטלפון אנדרואיד אפשר לבחור ישר מאנשי הקשר. כאן מקלידים את מספר הטלפון:</p>') +
      '<div class="plrow"><label class="field"><span>מספר טלפון</span><input id="sbwaph" type="tel" dir="ltr" autocomplete="tel" placeholder="050-1234567"></label></div>' +
      '<p class="small" id="sbwawho" role="status"></p>' +
      '<div class="nav-row"><a class="btn primary" id="sbwago" target="_blank" rel="noopener" aria-disabled="true">פתיחה בוואטסאפ</a>' +
      '<a class="btn quiet" id="sbwano" target="_blank" rel="noopener" href="' + esc(sbJoinWa(r)) + '">בלי מספר (בוחרים בוואטסאפ)</a><button class="btn quiet" type="button" id="sbwax">סגירה</button></div></div><style>.sbwap{margin:14px 0;padding:14px 16px;border:2px solid #25d36655;border-radius:14px;background:#f2fcf5}.sbwap h3{margin:0 0 10px}.sbwap .field{max-width:280px}#sbwago.off{opacity:.45;cursor:not-allowed}</style>';
    var ph = $("sbwaph"), go = $("sbwago"), who = $("sbwawho");
    function upd(name) {
      var n = sbWaPhone(ph.value);
      if (n) { go.href = sbJoinWa(r, n); go.removeAttribute("aria-disabled"); go.classList.remove("off"); who.innerHTML = (name ? esc(name) + " · " : "") + '<span dir="ltr">+' + n + '</span>'; }
      else { go.removeAttribute("href"); go.setAttribute("aria-disabled", "true"); go.classList.add("off"); who.textContent = ph.value.trim() ? "המספר לא נראה תקין." : ""; }
    }
    upd(); ph.addEventListener("input", function () { upd(); });
    go.addEventListener("click", function (e) { if (!go.getAttribute("href")) { e.preventDefault(); ph.focus(); return; } markSent(id); });
    $("sbwano").addEventListener("click", function () { markSent(id); });
    $("sbwax").addEventListener("click", function () { host.innerHTML = ""; });
    if ($("sbwapick")) $("sbwapick").addEventListener("click", function () {
      navigator.contacts.select(["name", "tel"], { multiple: false }).then(function (L) {
        var c = L && L[0]; if (!c) return; var tels = (c.tel || []).filter(Boolean), nm = (c.name || [])[0] || "";
        if (!tels.length) { who.textContent = "לאיש הקשר הזה אין מספר טלפון."; return; }
        ph.value = tels[0]; upd(nm); if (sbWaPhone(tels[0])) go.focus();
      }, function () { who.textContent = "לא הצלחנו לפתוח את אנשי הקשר. אפשר להקליד מספר."; });
    });
    host.scrollIntoView({ block: "center" }); if (!can) ph.focus();
  }); });
  each("[data-sbjc]", function (b) { b.addEventListener("click", function () { var r = byId(b.getAttribute("data-sbjc")); if (!r) return; var mm = sbJoinMsg(r); copyText(mm.body, $("sbjnote")); note("נוסח המייל עם הקישור הועתק. אפשר להדביק אותו בכל תוכנת מייל."); }); });
  each("[data-sbjr]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-sbjr"), r = byId(id);
    if (A.joinDel !== id) { A.joinDel = id; b.textContent = "ללחוץ שוב לאישור"; return; }
    A.joinDel = null; b.disabled = true;
    SB.cli.from("join_requests").update({ status: "rejected", token: null }).eq("id", id).then(function (x) {
      if (x && x.error) { b.disabled = false; note("הפעולה נכשלה."); return; }
      A.joins = A.joins.filter(function (y) { return y.id !== id; }); A.joinNote = (r ? r.name : "הבקשה") + " הוסרה מהרשימה."; sbMsgPoll(); renderSbAdmin();
    }, function () { b.disabled = false; });
  }); });
}

/* admin: delete an account for good */
function sbDelAccHTML(u, n) {
  return '<div class="sbdelbox" role="group" aria-label="מחיקת חשבון"><h3>מחיקת החשבון של ' + esc(u.full_name || u.email) + '</h3>' +
    '<p>המחיקה היא לצמיתות ואי אפשר לשחזר אותה. יימחקו החשבון, ' + (n === 1 ? 'התלמיד שלו וכל הנתונים שלו' : (n ? n + ' התלמידים שלו וכל הנתונים שלהם' : 'כל הנתונים שלו')) + ', ההודעות וההקלטות שלו, והשיתופים עם אנשי צוות. לומדים ששותפו איתו על ידי מורים אחרים נשארים אצלם.</p>' +
    '<p class="small">אם רוצים רק לעצור את הגישה, עדיף ׳חסימה׳: אפשר לבטל אותה בכל זמן.</p>' +
    '<form id="sbdelf" class="plrow"><label class="field"><span>כדי לאשר, מקלידים את המייל של החשבון</span><input id="sbdele" type="email" dir="ltr" autocomplete="off" placeholder="' + esc(u.email) + '"></label>' +
    '<button class="btn sbdanger" type="submit" id="sbdelgo" disabled>מחיקה לצמיתות</button><button class="btn quiet" type="button" id="sbdelx">ביטול</button></form><p class="small" id="sbdelm" role="status"></p></div>';
}
function sbDelAccBind(A) {
  each("[data-sbdel]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-sbdel"); A.delSel = A.delSel === id ? null : id; renderSbAdmin(); var e = $("sbdele"); if (e) { e.scrollIntoView({ block: "center" }); e.focus(); } }); });
  var f = $("sbdelf"); if (!f) return;
  var u = A.users.filter(function (x) { return x.id === A.delSel; })[0]; if (!u) return;
  var inp = $("sbdele"), go = $("sbdelgo"), m = $("sbdelm");
  inp.addEventListener("input", function () { go.disabled = inp.value.trim().toLowerCase() !== String(u.email).toLowerCase(); });
  $("sbdelx").addEventListener("click", function () { A.delSel = null; renderSbAdmin(); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); if (go.disabled) return;
    go.disabled = true; inp.disabled = true; m.textContent = "מוחק…";
    SB.cli.functions.invoke("admin-delete-user", { body: { id: u.id, email: u.email } }).then(function (r) {
      var d = (r && r.data) || {}; if (typeof d === "string") try { d = JSON.parse(d); } catch (x) { d = {}; }
      if (!d.ok) { go.disabled = false; inp.disabled = false; m.textContent = "המחיקה לא הצליחה" + (d.error === "not_allowed" ? ": רק המנהל יכול למחוק חשבונות." : (d.error === "bad_target" ? ": אי אפשר למחוק את חשבון המנהל." : ". מנסים שוב בעוד רגע.")); return; }
      A.users = A.users.filter(function (x) { return x.id !== u.id; }); A.learners = A.learners.filter(function (x) { return x.owner !== u.id; });
      if (A.sel === u.id) A.sel = null; A.delSel = null; A.joinNote = ""; renderSbAdmin();
      var c = $("copied"); if (c) c.textContent = "החשבון של " + (u.full_name || u.email) + " נמחק.";
    }, function () { go.disabled = false; inp.disabled = false; m.textContent = "אין חיבור לשרת. מנסים שוב."; });
  });
}

/* the personal area, site parts: name in the account, password, deleting the account, display synced to the account */
var SBME = { open: false };
function sbGoogle() { return ((SB.user && SB.user.app_metadata) || {}).provider === "google"; }
function sbUiSave(o) {
  clearTimeout(SBME.t);
  SBME.t = setTimeout(function () { SB.cli.auth.updateUser({ data: { ui: o } }).then(function (r) { if (r && r.data && r.data.user) SB.user = r.data.user; }, function () {}); }, 600);
}
function sbMeName(n) {
  return Promise.all([SB.cli.auth.updateUser({ data: { full_name: n } }), SB.cli.from("profiles").update({ full_name: n }).eq("id", SB.user.id)]).then(function (r) {
    if (r[0] && r[0].error) throw r[0].error; if (r[0] && r[0].data && r[0].data.user) SB.user = r[0].data.user;
    var m = tLocal(); if (m[SB.user.id]) { m[SB.user.id].n = n; lsSet("slm_teachers", JSON.stringify(m)); }
    try { render(); } catch (e) {}
  });
}
function sbMeSecurityHTML() {
  if (sbGoogle()) return '<p class="small">נכנסת עם חשבון Google, ולכן הסיסמה מנוהלת שם.</p>';
  return '<form id="mepw" class="plform" novalidate><div class="plrow"><label class="field"><span>הסיסמה הנוכחית</span><input id="mepo" type="password" autocomplete="current-password"></label><label class="field"><span>סיסמה חדשה</span><input id="mepn" type="password" autocomplete="new-password" minlength="8" placeholder="8 תווים לפחות, אותיות וספרות"></label><label class="field"><span>הסיסמה החדשה שוב</span><input id="mepn2" type="password" autocomplete="new-password"></label></div><div class="nav-row"><button class="btn" type="submit" id="mepgo">החלפת הסיסמה</button></div><p class="small" id="mepm" role="status"></p></form><p class="small">ההודעות המוצפנות ממשיכות להיפתח גם עם הסיסמה החדשה.</p>';
}
function sbMeDeleteHTML() {
  var u = SB.user || {};
  if (SB.admin) return '<section class="card"><h2>מחיקת החשבון</h2><p class="small">את חשבון המנהל אי אפשר למחוק מכאן.</p></section>';
  var h = '<section class="card sbdelbox"><h2>מחיקת החשבון</h2><p>המחיקה היא לצמיתות ואי אפשר לשחזר אותה. יימחקו החשבון, כל התלמידים שלך והנתונים שלהם, ההודעות וההקלטות, והשיתופים עם אנשי צוות. לומדים שמורים אחרים שיתפו איתך יישארו אצלם.</p><p class="small">אחרי המחיקה אפשר להצטרף מחדש בבקשת הצטרפות רגילה, אבל הנתונים הקודמים לא יחזרו. כדאי להוריד קודם את הדוחות שרוצים לשמור.</p>';
  if (!SBME.open) return h + '<div class="nav-row"><button class="btn sbdanger" id="sbmedel">מחיקת החשבון שלי</button></div></section>';
  return h + '<form id="sbmef" class="plform" novalidate>' + (sbGoogle() ? '' : '<label class="field"><span>הסיסמה שלך, לאישור</span><input id="sbmep" type="password" autocomplete="current-password"></label>') +
    '<label class="field"><span>מקלידים את המייל שלך, כדי לאשר שזה בכוונה</span><input id="sbmee" type="email" dir="ltr" autocomplete="off" placeholder="' + esc(u.email || "") + '"></label>' +
    '<div class="nav-row"><button class="btn sbdanger" type="submit" id="sbmego" disabled>מחיקה לצמיתות</button><button class="btn quiet" type="button" id="sbmex">ביטול</button></div><p class="small" id="sbmem" role="status"></p></form></section>';
}
function sbMeBind() {
  var u = SB.user || {};
  if ($("mepw")) $("mepw").addEventListener("submit", function (e) {
    e.preventDefault(); var o = $("mepo").value, n = $("mepn").value, m = $("mepm");
    if (!o) { m.textContent = "כותבים את הסיסמה הנוכחית."; return; }
    if (sbPwBad(n)) { m.textContent = sbPwBad(n); return; }
    if (n !== $("mepn2").value) { m.textContent = "שתי הסיסמאות החדשות לא זהות."; return; }
    $("mepgo").disabled = true; m.textContent = "בודק…";
    SB.cli.auth.signInWithPassword({ email: u.email, password: o }).then(function (r) {
      if (r.error) throw new Error("bad");
      return SB.cli.auth.updateUser({ password: n });
    }).then(function (r) {
      if (r && r.error) throw new Error("upd");
      /* keep the encrypted messages readable: reseal the private key with the new password */
      var re = (typeof E2E !== "undefined" && E2E.st === "ready" && E2E.priv) ? e2eSeal(E2E.priv, n).then(function (s) { return SB.cli.from("msg_vault").update({ wrapped: s.wrapped, salt: s.salt, iv: s.iv, iters: s.iters, updated_at: new Date().toISOString() }).eq("user_id", u.id); }) : Promise.resolve();
      return re.then(null, function () {});
    }).then(function () { ME.msg = "הסיסמה הוחלפה."; renderMe(); }, function (er) { $("mepgo").disabled = false; m.textContent = er && er.message === "bad" ? "הסיסמה הנוכחית לא נכונה." : "ההחלפה לא הצליחה. מנסים שוב."; });
  });
  if ($("sbmedel")) $("sbmedel").addEventListener("click", function () { SBME.open = true; renderMe(); var e = $("sbmep") || $("sbmee"); if (e) { e.scrollIntoView({ block: "center" }); e.focus(); } });
  var f = $("sbmef"); if (!f) return;
  var em = $("sbmee"), go = $("sbmego"), m = $("sbmem");
  em.addEventListener("input", function () { go.disabled = em.value.trim().toLowerCase() !== String(u.email || "").toLowerCase(); });
  $("sbmex").addEventListener("click", function () { SBME.open = false; renderMe(); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); if (go.disabled) return;
    var pw = $("sbmep") ? $("sbmep").value : null;
    if (!sbGoogle() && !pw) { m.textContent = "כותבים את הסיסמה."; return; }
    go.disabled = true; m.textContent = "בודק…";
    var check = sbGoogle() ? Promise.resolve({}) : SB.cli.auth.signInWithPassword({ email: u.email, password: pw });
    check.then(function (r) {
      if (r && r.error) { go.disabled = false; m.textContent = "הסיסמה לא נכונה."; return; }
      m.textContent = "מוחק את החשבון…";
      return SB.cli.functions.invoke("delete-my-account", { body: { email: em.value.trim() } }).then(function (x) {
        var d = (x && x.data) || {}; if (typeof d === "string") try { d = JSON.parse(d); } catch (y) { d = {}; }
        if (!d.ok) { go.disabled = false; m.textContent = "המחיקה לא הצליחה. מנסים שוב בעוד רגע, או פונים למנהל האתר."; return; }
        clearTimeout(SB.t); SB.q = {}; SBME.open = false;
        try { sbClearLocal(); } catch (y) {}
        SB.bye = "החשבון שלך נמחק. תודה שהשתמשת בסולמאות."; sbLogout();
      });
    }).then(null, function () { go.disabled = false; m.textContent = "אין חיבור לשרת. מנסים שוב."; });
  });
}
/* the name in the top bar opens the personal area */
document.addEventListener("click", function (e) { var t = e.target && e.target.closest && e.target.closest(".sbme"); if (t && ROLE === "teacher" && SB.on) { if (SB.unread && !SB.admin && e.target.closest("#sbmb")) sbMsgOpen(); else meGo(); } });
