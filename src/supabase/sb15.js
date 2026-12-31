/* =====================================================================
   Site only: the page for teachers and parents (what there is, signing up, a sample class).
   It is the entrance (view "door"), before the main screen (block FRONT in new.html).
   ===================================================================== */
DEMOD.learners = [{ name: "נועם כ.", sec: "read", level: 1, prof: "up" }, { name: "שמואל ל.", sec: "read", level: 2, prof: "flat" }, { name: "יוסי מ.", sec: "write", level: 2, prof: "up" }, { name: "אהרן ד.", sec: "write", level: 1, prof: "down" }];
DEMOD.banner = "כיתה לדוגמה. שום דבר לא נשמר."; DEMOD.minutes = 60;
function sbModeBind() { each("[data-sbm]", function (b) { b.addEventListener("click", function () { if (V.view === "door") V.view = "sbauth"; SB.mode = b.getAttribute("data-sbm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); renderHeader(); window.scrollTo(0, 0); }); }); }
/* leaving the sample class: to the main screen, or straight to the sign-up form */
demoEnd = function (to) {
  clearTimeout(DEMO.tm); DEMO.on = false; var sid = null; try { stopSpeech(); } catch (e) {}
  try { sid = sessionStorage.getItem("sb_sid"); sbClearLocal(); sessionStorage.clear(); if (sid) sessionStorage.setItem("sb_sid", sid); if (typeof to === "string") sessionStorage.setItem("sb_go", to); } catch (e) {}
  location.reload();
};
try { var sbGo = sessionStorage.getItem("sb_go"); if (sbGo === "up") SB.mode = sbGo; sessionStorage.removeItem("sb_go"); } catch (e) {}
demoBar = function () {
  if ($("demobar")) { demoTick(); return; }
  var c = DEMO.cfg || DEMOD, d = document.createElement("div"); d.id = "demobar"; d.setAttribute("role", "status");
  d.innerHTML = '<span>' + esc(c.banner) + ' <b id="demot" hidden></b></span><button class="btn sm primary" id="demoup">להרשמה</button><button class="btn sm" id="demoout">יציאה</button>';
  document.body.insertBefore(d, document.body.firstChild);
  $("demoout").addEventListener("click", function () { demoEnd(); }); $("demoup").addEventListener("click", function () { demoEnd("up"); }); demoTick();
};
(function () {
  var o = render, out = { slogin: 1, role: 1, intro: 1, tlogin: 1, home: 1, picker: 1, sbauth: 1 };
  render = function () {
    /* the sample class has no sign-in screens: leaving it leads to the main screen */
    if (DEMO.on && out[V.view] && Date.now() - DEMO.t0 > 4000) { demoEnd(); return; }
    return o.apply(this, arguments);
  };
})();
/* ---------- the three sample screens of the opening page, drawn from text and lines (no picture files). Sizes are the pixels of a 900 x 640 screen; --u = one such pixel ---------- */
function sbShot(k) {
  var u = function (n) { return "calc(var(--u)*" + n + ")"; }, NV = "#16214F", MU = "#4E587F", h = "";
  /* text: right edge, middle line, size, words, weight, colour, a = reading font, h = heading font */
  function t(x, y, s, w, wt, c, f) { h += '<span class="' + (f || "") + '" style="right:' + u(900 - x) + ';top:' + u(y) + ';font-size:' + u(s) + ';font-weight:' + (wt || 400) + ';color:' + (c || NV) + '">' + w + '</span>'; }
  function b(x, y, w, hh, r, bg, bd) { h += '<i style="left:' + u(x) + ';top:' + u(y) + ';width:' + u(w) + ';height:' + u(hh) + ';border-radius:' + u(r) + ';background:' + (bg || "none") + (bd ? ';box-shadow:inset 0 0 0 max(.6px,' + u(1.2) + ') ' + bd : "") + '"></i>'; }
  function ic(x, y, s, d) { h += '<svg viewBox="0 0 24 24" style="left:' + u(x) + ';top:' + u(y) + ';width:' + u(s) + ';height:' + u(s) + '">' + d + '</svg>'; }
  /* a button: the words in the middle of a box */
  function bt(x, y, w, hh, r, dark, tx, s, sh) { b(x, y, w, hh, r, dark ? "#1B2A63" : "#fff", dark ? "" : "#DDE4F3"); h += '<span class="mid h" style="left:' + u(x + (sh || 0)) + ';width:' + u(w) + ';top:' + u(y + hh / 2) + ';font-size:' + u(s) + ';font-weight:500;color:' + (dark ? "#fff" : NV) + '">' + tx + '</span>'; }
  var LN = "#DDE4F3", MS = "#EEF1FD";
  if (k === "story") {
    b(0, 16, 900, 1, 0, "#E3E6EC"); b(18, 45, 864, 700, 30, "#fff", LN);
    b(761, 75, 94, 25, 11, "#1F7F4C"); t(843, 87, 12.4, "דרגה 1 · בסיסי", 600, "#fff"); t(757, 87, 13.4, "בית ספר וחברים · 26 מילים", 400, MU);
    t(855, 135, 31, "הַמַּפְתֵּחַ הָאָבוּד", 500, NV, "h"); b(707, 170, 148, 38, 14, "#fff", LN); ic(824, 180, 18, '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.800"/><path d="M3.500 17l5.500-4 4 3 3-2.500 4.500 4"/>'); t(818, 189, 15, "תמונה של הסיפור", 600);
    b(63, 234, 792, 64, 16, "#E3EAF8"); b(703, 244, 140, 44, 15, "#1B2A63"); h += '<svg class="fill" viewBox="0 0 10 12" style="left:' + u(816) + ';top:' + u(260) + ';width:' + u(9) + ';height:' + u(12) + '"><path d="M0 0L10 6L0 12z"/></svg>'; t(803, 266, 16, "הקראת הקטע", 500, "#fff", "h"); bt(602, 244, 90, 44, 15, 0, "כלי קריאה", 16);
    ["יוֹסִי חָזַר מִבֵּית הַסֵּפֶר.", "הוּא חִיפֵּשׂ אֶת הַמַּפְתֵּחַ בַּתִּיק.", "הַמַּפְתֵּחַ לֹא הָיָה שָׁם.", "יוֹסִי נִזְכַּר שֶׁהִנִּיחַ אוֹתוֹ עַל הַסַּפְסָל בַּגִּינָּה.", "הוּא רָץ לַגִּינָּה וּמָצָא אֶת הַמַּפְתֵּחַ."].forEach(function (s, i) { t(825, 327.500 + i * 74.300, 14.5, i + 1, 700, MU, "a"); t(789, 330.500 + i * 74.300, 25.4, s, 400, NV, "a"); });
  } else if (k === "home") {
    h += '<span class="lg" style="right:' + u(17) + ';top:' + u(36) + ';width:' + u(146) + '">' + slmLogo("h") + '</span>'; t(729, 38, 13, "סולם לקריאה", 400, MU);
    [[880, "🏠", "היום שלי", 855, 1], [771, "👤", "האזור שלי", 746], [628, "📚", "ספרייה", 603], [532, "🎮", "משחקים", 507], [426, "📄", "דפי עבודה", 400], [309, "🎬", "סרטים", 283]].forEach(function (m) { ic(m[0] - 18, 88, 18, LXI[m[1]]); t(m[3], 97, 17, m[2], m[4] ? 700 : 400, m[4] ? NV : "#34406F"); });
    b(797, 115, 87, 3, 2, "#DDA63C"); b(656, 88, 17, 17, 9, "#D9342B"); h += '<span class="mid" style="left:' + u(656) + ';width:' + u(17) + ';top:' + u(97) + ';font-size:' + u(11) + ';font-weight:700;color:#fff">3</span>';
    t(217, 97, 17, "יציאה", 400, "#34406F"); b(122, 78, 38, 38, 12, "#E3EAF8"); h += '<span class="mid" style="left:' + u(122) + ';width:' + u(38) + ';top:' + u(97) + ';font-size:' + u(18) + ';font-weight:700">ש</span>'; t(112, 84, 16, "שמואל ל.", 700); t(112, 111, 13.4, "0 שלבים", 400, MU); b(0, 136, 900, 1, 0, "#E3E6EC");
    b(794, 179, 84, 84, 24, MS); h += '<span class="mid h" style="left:' + u(794) + ';width:' + u(84) + ';top:' + u(221) + ';font-size:' + u(38) + ';font-weight:500">ש</span>'; b(866, 171, 22, 22, 11, "#D9342B"); h += '<span class="mid" style="left:' + u(866) + ';width:' + u(22) + ';top:' + u(182) + ';font-size:' + u(12) + ';font-weight:700;color:#fff">3</span>';
    t(772, 195, 17, "ערב טוב", 400, MU); t(772, 237, 48, "שלום שמואל ל.", 500, NV, "h"); b(16, 303, 868, 500, 30, "#fff", LN); t(855, 348, 27.4, "המשימות של היום", 500, NV, "h"); b(613, 342, 38, 20, 10, "#E3EAF8"); h += '<span class="mid h" style="left:' + u(613) + ';width:' + u(38) + ';top:' + u(352) + ';font-size:' + u(13) + ';font-weight:600">1/4</span>';
    b(45, 398, 810, 76, 22, MS); b(805, 420, 32, 32, 16, "#fff", "#D5DCEE"); t(791, 435, 17.5, "לשחק משחק אחד", 500); bt(63, 412, 108, 48, 16, 1, "להתחיל", 18);
    b(45, 484, 810, 80, 22, MS); b(805, 508, 32, 32, 16, "#fff", "#D5DCEE"); t(791, 512, 17.5, "השלב הבא במסלול: אותיות השימוש", 500); t(791, 538, 13.5, "משחק: המילה המסתתרת", 400, MU); bt(63, 500, 108, 48, 16, 0, "להתחיל", 18);
    b(45, 574, 810, 76, 22, MS); b(805, 596, 32, 32, 16, "#fff", "#D5DCEE"); t(791, 612, 17.5, "למלא דף עבודה: הבנת הנקרא (רמה 2)", 500); bt(63, 588, 108, 48, 16, 0, "להתחיל", 18);
  } else {
    b(18, -60, 864, 78, 30, "#E9EEFC"); b(16, 50, 868, 277, 30, "#fff", LN); t(857, 93, 24, "מה המצב", 500, NV, "h");
    [[680, 177, "צלילים ואותיות", 3], [505, 167, "קריאת מילים", 2], [337, 160, "שטף קריאה", 2], [162, 167, "הבנת הנקרא", 3]].forEach(function (c) { b(c[0], 136, c[1], 44, 14, MS); t(c[0] + c[1] - 14, 158, 17, c[2] + ' <b class="h" style="font-weight:500">&nbsp;דרגה ' + c[3] + '</b>', 400); });
    [[857, "15%", "כתיב"], [785, "42%", "משחקים"], [706, "4", "ימי תרגול השבוע"]].forEach(function (c) { t(c[0], 223, 28, c[1], 500, NV, "h"); t(c[0], 250, 15.5, c[2], 400, MU); });
    t(857, 288, 13.6, "האחוזים הם בסולם כללי: כל דרגה היא 20%. הצלחה מלאה בדרגה 1 היא 20%, בדרגה 2 40%, בדרגה 3 60%, בדרגה 4 80% ובדרגה 5 100%.", 400, MU);
    b(16, 345, 868, 240, 30, "#fff", LN); t(857, 388, 24, "מה עושים עכשיו", 500, NV, "h"); t(857, 444, 14, "קריאה", 400, MU); t(812, 444, 17, "אותיות השימוש", 600); t(857, 483, 14, "3 משימות פתוחות אצל התלמיד.", 400, MU);
    bt(678, 511, 179, 47, 16, 1, "שליחת חומר מתאים", 18); bt(456, 511, 212, 47, 16, 0, "פתיחת המסך של נועם כ.", 18); b(16, 603, 868, 200, 30, "#fff", LN);
  }
  return '<div class="sbscr" role="img"><div dir="rtl" aria-hidden="true">' + h + '</div></div>';
}
/* ---------- the guide film, for everybody: visitors and signed-in teachers (owner's decision) ---------- */
/* video/sulamot-guide.mp4 (made outside the site). Nothing is loaded before the press; the cover is drawn in code, so it needs no picture file. A new film: replace the file and raise ?v= */
var GUIDEV = "video/sulamot-guide.mp4?v=2";
function sbVidPill() { return '<div class="dr-vid"><button type="button" data-sbvid="go"><i aria-hidden="true"></i><span><b>איך זה עובד?</b> סרטון קצר</span></button></div>'; }
function sbVidHTML() {
  return '<section class="sbvid" id="sbvid"><h2>סיור קצר באתר</h2><p>מהכניסה ועד הדוח למורה, בשתי דקות וחצי.</p><div class="sbvidbox"><button type="button" class="sbvidcov" data-sbvid="play" aria-label="הפעלת הסרטון: כך משתמשים באתר, שתי דקות וחצי">' + HEROSVG +
    '<span class="sbvidt"><b>כך משתמשים באתר</b><span>שתי דקות וחצי, עם מוזיקה וכתוביות</span></span><i class="dr-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16.500 5.200v13.600a1 1 0 01-1.550.830L5.200 13a1.200 1.200 0 010-2l9.750-6.630a1 1 0 011.550.830z"/></svg></i></button></div></section>';
}
function sbVidPlay(box) {
  box = box || document.querySelector(".sbvidbox"); if (!box) return;
  var v = box.querySelector("video"); if (v) { v.play().catch(function () {}); return; }
  v = document.createElement("video"); v.controls = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-label", "סרטון הדרכה: כך משתמשים באתר סולמאות");
  v.onerror = function () { box.innerHTML = '<p class="sbvider" role="status">הסרטון לא נטען. אפשר לנסות שוב מאוחר יותר, או להיכנס ב"לנסות עכשיו" ולהכיר את האתר מבפנים.</p>'; };
  v.src = GUIDEV; box.innerHTML = ""; box.appendChild(v); v.focus({ preventScroll: true }); v.play().catch(function () {});
}
function sbVidBind() { each("[data-sbvid]", function (b) { b.addEventListener("click", function () { if (b.getAttribute("data-sbvid") === "go") { var s = $("sbvid"); s.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } sbVidPlay(); }); }); }
/* a signed-in teacher goes straight to the dashboard and does not pass the entrance, so the film opens from there too, in a window of its own */
function sbVidOpen() {
  var d = document.createElement("dialog"), b = document.querySelector("[data-sbviddlg]"); d.className = "sbviddlg"; d.setAttribute("aria-label", "סרטון הדרכה");
  d.innerHTML = '<div class="sbvidtop"><b>כך משתמשים באתר</b><button type="button" class="btn sm">סגירה</button></div><div class="sbvidbox"></div>';
  var x = function () { var v = d.querySelector("video"); if (v) { v.onerror = null; v.pause(); v.removeAttribute("src"); v.load(); } if (d.open) d.close(); d.remove(); if (b && b.isConnected) b.focus(); };
  d.querySelector("button").addEventListener("click", x); d.addEventListener("cancel", function (e) { e.preventDefault(); x(); }); d.addEventListener("click", function (e) { if (e.target === d) x(); });
  document.body.appendChild(d); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); sbVidPlay(d.querySelector(".sbvidbox"));
}
function sbVidDash() {
  if (V.view !== "tdash" || ROLE !== "teacher" || isThera() || document.querySelector("[data-sbviddlg]")) return; var sp = document.querySelector("#main .crumb .sp"); if (!sp) return;
  var b = document.createElement("button"); b.type = "button"; b.className = "btn quiet sm"; b.setAttribute("data-sbviddlg", "1"); b.textContent = "סרטון הדרכה"; b.addEventListener("click", sbVidOpen); sp.after(b);
}
new MutationObserver(function () { try { sbVidDash(); } catch (e) {} }).observe($("main"), { childList: true, subtree: true });
/* ---------- the opening screen ---------- */
renderSbWelcome = function () {
  var N = introNums(), shots = [["sc_story", "קוראים סיפור ברמה שלך, עם הקראה"], ["sc_home", "לכל תלמיד מחכות המשימות של היום"], ["sc_plan", "המורה רואה מה המצב ומה עושים עכשיו"]];
  $("main").innerHTML = '<section class="card sbauth sbwel"><div class="sbauth-logos">' + slmLogo("full") + '</div>' +
    '<h1>כל תלמיד מתקדם בקריאה, בקצב שלו</h1><p class="sbwel-lead">סיפורים, משחקים ודפי עבודה מוכנים, ברמה של כל תלמיד. <b>בלי הכנה מצידך.</b></p>' +
    (SB.msg ? '<p class="sbmsg" role="status"><span class="sberr">' + esc(SB.msg) + '</span></p>' : (SB.ok ? '<p class="sbmsg" role="status"><span class="sbok">' + esc(SB.ok) + '</span></p>' : '')) +
    doorBtns(SB.on ? "" : '<div class="dr-acc"><div class="dr-tx"><b><span class="ggn">עוד אין לך חשבון?</span><span class="ggb">מורים, הורים ומטפלים</span></b><span><span class="ggn">שם ומייל, והקישור מגיע אחרי אישור</span><span class="ggb">כניסה או הרשמה בלחיצה</span></span></div><div class="dr-ab">' + ggBtn("המשך עם Google") + '<button type="button" class="dr-reg reg" data-sbm="up">הרשמה<span class="ggb"> במייל</span></button></div></div>') +
    sbVidPill() + '<p class="small sblegal"><a href="terms.html" target="_blank" rel="noopener">תקנון שימוש</a> · <a href="privacy.html" target="_blank" rel="noopener">מדיניות פרטיות</a> · <a href="accessibility.html" target="_blank" rel="noopener">הצהרת נגישות</a></p></section>' + sbVidHTML() +
    '<section class="sbfor"><h2>למי זה מתאים</h2><div class="sbfor3">' + [
      ["מורים וצוותי חינוך", "לחינוך המיוחד, לשילוב ולכיתה רגילה. תוכנית אישית לכל תלמיד, דפים מוכנים ודוח להורים."],
      ["הורים", "תרגול קצר בבית, בקצב של הילד. התוכנה בוחרת מה מתאים לו היום."],
      ["ילדים ובני נוער", "עם קשיי קריאה, הבנת הנקרא או כתיבה, וגם עם לקויות למידה."]].map(function (x) { return '<div><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div>'; }).join("") + '</div></section>' +
    '<section class="sbshots"><h2>כך זה נראה</h2><div class="sbsh3">' + shots.map(function (x) { return '<figure>' + sbShot(x[0].slice(3)).replace('role="img"', 'role="img" aria-label="דוגמה למסך: ' + x[1] + '"') + '<figcaption>' + x[1] + '</figcaption></figure>'; }).join("") + '</div></section>' +
    '<div class="sbpitch">' + introPitchHTML(false) + '<div class="nav-row sbend"><button class="btn primary lg" data-sbtry="1">לנסות עכשיו</button><button class="btn lg" data-sbdemo="1">לראות כיתה לדוגמה</button>' + (SB.on ? '' : '<button class="btn lg" data-sbm="up">הרשמה</button>') + '</div></div>';
  sbModeBind(); doorBind(); ggBind(); sbVidBind(); each("[data-sbtry]", function (b) { b.addEventListener("click", frontGo); }); each("[data-sbdemo]", function (b) { b.addEventListener("click", demoStart); });
};
renderDoor = function () { renderSbWelcome(); SB.msg = ""; SB.ok = ""; };
