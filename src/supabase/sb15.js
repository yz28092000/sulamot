/* =====================================================================
   Site only: the opening screen, and "לנסות עכשיו": a taste without signing up.
   The taste runs in the sample mode (DEMO): nothing is saved and nothing is read from the server.
   ===================================================================== */
DEMOD.learners = [{ name: "נועם כ.", sec: "read", level: 1, prof: "up" }, { name: "שמואל ל.", sec: "read", level: 2, prof: "flat" }, { name: "יוסי מ.", sec: "write", level: 2, prof: "up" }, { name: "אהרן ד.", sec: "write", level: 1, prof: "down" }];
DEMOD.banner = "טעימה בלי הרשמה. שום דבר לא נשמר."; DEMOD.minutes = 60;
SBV.tryit = "לנסות עכשיו";
var TRYL = [
  ["story", "flm_lib", "לקרוא סיפור", "סיפור קצר, הקראה ושאלות הבנה."],
  ["game", "c_rhyme", "לשחק משחק", "מכונת החרוזים, משחק של כמה דקות."],
  ["ws", "c_plan", "להוריד דף עבודה", "דפים מוכנים להדפסה. עד " + 5 + " דפים בלי הרשמה."],
  ["dash", "c_look", "לראות את הצד של המורה", "כיתה לדוגמה, עם תוכנית אישית ודוחות."]
];
var TRYMAX = 5;
function tryCount() { try { return +(LSO.get.call(localStorage, "try_ws") || 0) || 0; } catch (e) { return 0; } }
/* one row in the visit statistics: which part was tried (no other data) */
function tryTrack(k) { try { if (!SB.cli) return; SB.cli.from("usage_events").insert([{ sid: sbSid(), view: "tryit", detail: (TRYL.filter(function (x) { return x[0] === k; })[0] || [])[2] || k, dev: sbDev(), role: "guest" }]).then(function () {}, function () {}); } catch (e) {} }
function renderSbTry() {
  $("main").innerHTML = '<section class="card sbauth sbtry"><h1>מה בא לך לנסות?</h1><p class="small">בלי הרשמה ובלי סיסמה. שום דבר לא נשמר.</p><div class="trygrid">' + TRYL.map(function (x) {
    return '<button type="button" class="trycard" data-try="' + x[0] + '"><img src="art/' + x[1] + '.webp" alt="" width="640" height="300" loading="lazy"><b>' + x[2] + '</b><span>' + x[3] + '</span></button>'; }).join("") + '</div>' +
    '<div class="nav-row"><button type="button" class="btn quiet" data-sbm="welcome">חזרה למסך הפתיחה</button><span class="sp"></span><button type="button" class="btn" data-sbm="up">הרשמה</button></div></section>';
  each("[data-try]", function (b) { b.addEventListener("click", function () { tryStart(b.getAttribute("data-try")); }); });
  sbModeBind();
}
function sbModeBind() { each("[data-sbm]", function (b) { b.addEventListener("click", function () { SB.mode = b.getAttribute("data-sbm"); SB.msg = ""; SB.ok = ""; renderSbAuth(); renderHeader(); window.scrollTo(0, 0); }); }); }
function tryStart(k) {
  tryTrack(k); DEMO.kind = k;
  if (k === "dash" || k === "ws") { demoStart(); return; }
  var c = DEMO.cfg || DEMOD; try { sbClearLocal(); } catch (e) {}
  DEMO.on = true; DEMO.t0 = Date.now(); mode = "local"; P = {}; PA = P; SEC = null; curId = null; TEACH = null; SL.t = null;
  DEMO.tm = setTimeout(demoEnd, Math.max(5, +c.minutes || 60) * 60000);
  guestIn("read"); NAVH = [];
  if (k === "game") gmOpen("rhyme"); else startStory(ST.filter(function (s) { return s.lvl === 1; })[0].id);
  window.scrollTo(0, 0);
}
/* leaving: back to the choice, or straight to the sign-up form */
demoEnd = function (to) {
  clearTimeout(DEMO.tm); DEMO.on = false; var sid = null; try { stopSpeech(); } catch (e) {}
  try { sid = sessionStorage.getItem("sb_sid"); sbClearLocal(); sessionStorage.clear(); if (sid) sessionStorage.setItem("sb_sid", sid); if (typeof to === "string") sessionStorage.setItem("sb_go", to); } catch (e) {}
  location.reload();
};
try { var sbGo = sessionStorage.getItem("sb_go"); if (sbGo === "up" || sbGo === "try") SB.mode = sbGo; sessionStorage.removeItem("sb_go"); } catch (e) {}
demoBar = function () {
  if ($("demobar")) { demoTick(); return; }
  var c = DEMO.cfg || DEMOD, d = document.createElement("div"); d.id = "demobar"; d.setAttribute("role", "status");
  d.innerHTML = '<span>' + esc(c.banner) + ' <b id="demot" hidden></b></span><button class="btn sm primary" id="demoup">להרשמה</button><button class="btn sm" id="demoout">לנסות משהו אחר</button>';
  document.body.insertBefore(d, document.body.firstChild);
  $("demoout").addEventListener("click", function () { demoEnd("try"); }); $("demoup").addEventListener("click", function () { demoEnd("up"); }); demoTick();
};
(function () {
  var o = render, out = { slogin: 1, role: 1, intro: 1, tlogin: 1, home: 1, picker: 1, sbauth: 1 };
  render = function () {
    /* in a taste there is no sign-in screen: leaving leads back to the choice */
    if (DEMO.on && DEMO.kind && out[V.view] && !(DEMO.kind === "dash" || DEMO.kind === "ws" ? Date.now() - DEMO.t0 < 4000 : false)) { demoEnd("try"); return; }
    if (DEMO.on && DEMO.kind === "ws" && !DEMO.wsd && V.view === "tdash" && Object.keys(P).length) { DEMO.wsd = 1; curId = null; WSB2.grp = "read"; WSB2.cat = "qcomp"; V.view = "wsprint"; }
    return o.apply(this, arguments);
  };
  var a = renderSbAuth; renderSbAuth = function () { if (SB.mode === "try") return renderSbTry(); return a.apply(this, arguments); };
  var w = renderWSPrint; renderWSPrint = function () {
    w.apply(this, arguments); if (!DEMO.on) return;
    var left = Math.max(0, TRYMAX - tryCount()), h = document.querySelector("#main .adm-head p"); if (h) h.insertAdjacentHTML("afterend", '<p class="tryleft" role="status">' + (left ? 'אפשר להוריד עוד ' + (left === 1 ? 'דף אחד' : left + ' דפים') + ' בלי הרשמה.' : 'הורדת 5 דפים. כדי להמשיך להוריד, נרשמים.') + '</p>');
    each(".wspbulk [data-prp]", function (b) { b.disabled = true; b.title = "אחרי הרשמה"; });
  };
  document.addEventListener("click", function (e) {
    if (!DEMO.on) return; var b = e.target && e.target.closest && e.target.closest("[data-prp],[data-prd]"); if (!b) return;
    if (/^A/.test(b.getAttribute("data-prp") || "")) return; /* the answers come with the sheet */
    var n = tryCount(); if (n >= TRYMAX) { e.preventDefault(); e.stopPropagation(); var t = document.querySelector(".tryleft"); if (t) t.scrollIntoView({ block: "center" }); return; }
    try { LSO.set.call(localStorage, "try_ws", String(n + 1)); } catch (x) {}
    setTimeout(function () { if (V.view === "wsprint") { var y = window.scrollY; renderWSPrint(); window.scrollTo(0, y); } }, 300);
  }, true);
})();
/* ---------- the opening screen ---------- */
renderSbWelcome = function () {
  var N = introNums(), shots = [["sc_story", "קוראים סיפור ברמה שלך, עם הקראה"], ["sc_home", "לכל תלמיד מחכות המשימות של היום"], ["sc_plan", "המורה רואה מה המצב ומה עושים עכשיו"]];
  $("main").innerHTML = '<section class="card sbauth sbwel"><div class="sbauth-logos">' + slmLogo("full") + '</div>' +
    '<h1>כל תלמיד מתקדם בקריאה, בקצב שלו</h1><p class="sbwel-lead">סיפורים, משחקים ודפי עבודה מוכנים, ברמה של כל תלמיד. <b>בלי הכנה מצידך.</b></p>' +
    (SB.msg ? '<p class="sbmsg" role="status"><span class="sberr">' + esc(SB.msg) + '</span></p>' : (SB.ok ? '<p class="sbmsg" role="status"><span class="sbok">' + esc(SB.ok) + '</span></p>' : '')) +
    '<div class="sbwel-btns"><button class="sbwel-btn up try" data-sbm="try"><b>לנסות עכשיו</b><span>סיפור, משחק או דף עבודה. בלי הרשמה</span></button><button class="sbwel-btn in" data-sbm="up"><b>הרשמה</b><span>שם ומייל. הקישור יגיע במייל אחרי אישור</span></button><button class="sbwel-btn in" data-sbm="in"><b>התחברות</b><span>כבר יש לי חשבון</span></button></div>' +
    '<p class="small sblegal"><a href="terms.html" target="_blank" rel="noopener">תקנון שימוש</a> · <a href="privacy.html" target="_blank" rel="noopener">מדיניות פרטיות</a> · <a href="accessibility.html" target="_blank" rel="noopener">הצהרת נגישות</a></p></section>' +
    '<section class="sbfor"><h2>למי זה מתאים</h2><div class="sbfor3">' + [
      ["מורים וצוותי חינוך", "לחינוך המיוחד, לשילוב ולכיתה רגילה. תוכנית אישית לכל תלמיד, דפים מוכנים ודוח להורים."],
      ["הורים", "תרגול קצר בבית, בקצב של הילד. התוכנה בוחרת מה מתאים לו היום."],
      ["ילדים ובני נוער", "עם קשיי קריאה, הבנת הנקרא או כתיבה, וגם עם לקויות למידה."]].map(function (x) { return '<div><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div>'; }).join("") + '</div></section>' +
    '<section class="sbshots"><h2>כך זה נראה</h2><div class="sbsh3">' + shots.map(function (x) { return '<figure><img src="art/' + x[0] + '.webp" alt="צילום מסך: ' + x[1] + '" width="900" height="640" loading="lazy"><figcaption>' + x[1] + '</figcaption></figure>'; }).join("") + '</div></section>' +
    '<div class="sbpitch">' + introPitchHTML(false) + '<div class="nav-row sbend"><button class="btn primary lg" data-sbm="try">לנסות עכשיו</button><button class="btn lg" data-sbm="up">הרשמה</button></div></div>';
  sbModeBind();
};
