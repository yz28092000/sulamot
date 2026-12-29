/* =====================================================================
   Site only: the page for teachers and parents (what there is, signing up, a sample class).
   The main screen itself is open to everybody: block FRONT in new.html.
   ===================================================================== */
DEMOD.learners = [{ name: "נועם כ.", sec: "read", level: 1, prof: "up" }, { name: "שמואל ל.", sec: "read", level: 2, prof: "flat" }, { name: "יוסי מ.", sec: "write", level: 2, prof: "up" }, { name: "אהרן ד.", sec: "write", level: 1, prof: "down" }];
DEMOD.banner = "כיתה לדוגמה. שום דבר לא נשמר."; DEMOD.minutes = 60;
function sbModeBind() { each("[data-sbm]", function (b) { b.addEventListener("click", function () { SB.mode = b.getAttribute("data-sbm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); renderHeader(); window.scrollTo(0, 0); }); }); }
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
  var a = renderSbAuth; renderSbAuth = function () {
    var r = a.apply(this, arguments);
    if (SB.mode === "in") { var c = document.querySelector("#main .sbauth"); if (c) { c.insertAdjacentHTML("beforeend", '<p class="small"><button type="button" class="linkbtn" id="sbwhat">מה יש בסולמאות למורים ולהורים?</button></p>'); $("sbwhat").addEventListener("click", function () { SB.mode = "welcome"; renderSbAuth(); renderHeader(); window.scrollTo(0, 0); }); } }
    return r;
  };
})();
/* ---------- the opening screen ---------- */
renderSbWelcome = function () {
  var N = introNums(), shots = [["sc_story", "קוראים סיפור ברמה שלך, עם הקראה"], ["sc_home", "לכל תלמיד מחכות המשימות של היום"], ["sc_plan", "המורה רואה מה המצב ומה עושים עכשיו"]];
  $("main").innerHTML = '<section class="card sbauth sbwel"><div class="sbauth-logos">' + slmLogo("full") + '</div>' +
    '<h1>כל תלמיד מתקדם בקריאה, בקצב שלו</h1><p class="sbwel-lead">סיפורים, משחקים ודפי עבודה מוכנים, ברמה של כל תלמיד. <b>בלי הכנה מצידך.</b></p>' +
    (SB.msg ? '<p class="sbmsg" role="status"><span class="sberr">' + esc(SB.msg) + '</span></p>' : (SB.ok ? '<p class="sbmsg" role="status"><span class="sbok">' + esc(SB.ok) + '</span></p>' : '')) +
    '<div class="sbwel-btns"><button class="sbwel-btn up try" data-sbtry="1"><b>לנסות עכשיו</b><span>כל הסיפורים, המשחקים ודפי העבודה. בלי הרשמה</span></button><button class="sbwel-btn in" data-sbm="up"><b>הרשמה</b><span>שם ומייל. הקישור יגיע במייל אחרי אישור</span></button><button class="sbwel-btn in" data-sbm="in"><b>התחברות</b><span>כבר יש לי חשבון</span></button></div>' +
    '<p class="small sblegal"><a href="terms.html" target="_blank" rel="noopener">תקנון שימוש</a> · <a href="privacy.html" target="_blank" rel="noopener">מדיניות פרטיות</a> · <a href="accessibility.html" target="_blank" rel="noopener">הצהרת נגישות</a></p></section>' +
    '<section class="sbfor"><h2>למי זה מתאים</h2><div class="sbfor3">' + [
      ["מורים וצוותי חינוך", "לחינוך המיוחד, לשילוב ולכיתה רגילה. תוכנית אישית לכל תלמיד, דפים מוכנים ודוח להורים."],
      ["הורים", "תרגול קצר בבית, בקצב של הילד. התוכנה בוחרת מה מתאים לו היום."],
      ["ילדים ובני נוער", "עם קשיי קריאה, הבנת הנקרא או כתיבה, וגם עם לקויות למידה."]].map(function (x) { return '<div><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div>'; }).join("") + '</div></section>' +
    '<section class="sbshots"><h2>כך זה נראה</h2><div class="sbsh3">' + shots.map(function (x) { return '<figure><img src="art/' + x[0] + '.webp" alt="צילום מסך: ' + x[1] + '" width="900" height="640" loading="lazy"><figcaption>' + x[1] + '</figcaption></figure>'; }).join("") + '</div></section>' +
    '<div class="sbpitch">' + introPitchHTML(false) + '<div class="nav-row sbend"><button class="btn primary lg" data-sbtry="1">לנסות עכשיו</button><button class="btn lg" data-sbdemo="1">לראות כיתה לדוגמה</button><button class="btn lg" data-sbm="up">הרשמה</button></div></div>';
  sbModeBind(); each("[data-sbtry]", function (b) { b.addEventListener("click", frontGo); }); each("[data-sbdemo]", function (b) { b.addEventListener("click", demoStart); });
};
