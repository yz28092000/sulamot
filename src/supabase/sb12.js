/* ---------- the voice library: every sentence of the site, recorded once per voice on the server ----------
   the key of a recording is the plain text (no nikud), so it is found the same way with or without nikud;
   the text with nikud (from NK, or the text as written) is sent for the pronunciation. */
var CTTSL = { say: {}, stat: {}, statAt: {}, busy: false, msg: "", sel: { Puck: true, Kore: true }, items: null, engine: "" };
var CTTSQ = [["Puck", "קול גברי", "male"], ["Kore", "קול נשי", "female"]];
function cttsNorm(t) { return String(t || "").replace(/[֑-ׇ]/g, "").replace(/\s+/g, " ").trim().slice(0, 700); }
function cttsSay(t) {
  var k = cttsNorm(t); if (CTTSL.say[k]) return CTTSL.say[k];
  try { if (typeof NK === "object" && NK[k]) return NK[k]; } catch (e) {}
  return "";
}
function cttsUrl(text) {
  var k = CTTS.voice + "|" + cttsNorm(text); if (CTTS.cache[k]) return CTTS.cache[k];
  var body = { text: cttsNorm(text), voice: CTTS.voice }, s = cttsSay(text); if (s) body.say = s;
  var p = SB.cli.functions.invoke("tts", { body: body }).then(function (r) {
    var d = r && r.data; if (!d || !d.url) { CTTS.err = (d && d.error) || "error"; throw CTTS.err; } CTTS.err = ""; return d.url;
  });
  CTTS.cache[k] = p; p.then(null, function () { delete CTTS.cache[k]; });
  return p;
}
/* remember text that is spoken with nikud, so the recording uses that pronunciation */
(function () {
  var ss = window.speechSynthesis; if (!ss) return;
  var o = ss.speak.bind(ss);
  ss.speak = function (u) { try { if (u && /[ְ-ׇ]/.test(u.text || "")) { var k = cttsNorm(u.text); if (k) CTTSL.say[k] = String(u.text).replace(/\s+/g, " ").trim(); } } catch (e) {} return o(u); };
})();
(function () { var o = cttsInit; cttsInit = function () { var a = o.apply(this, arguments); try { SB.cli.functions.invoke("tts", { body: { ping: 1 } }).then(function (r) { CTTSL.engine = (r && r.data && r.data.engine) || ""; }, function () {}); } catch (e) {} return a; }; })();

/* everything the site reads aloud that is known in advance */
function cttsLibItems() {
  if (CTTSL.items) return CTTSL.items;
  var out = [], seen = {};
  function add(t, p, g) { t = cttsNorm(t); if (!t || !/[א-ת]/.test(t) || seen[t]) return; seen[t] = 1; out.push({ t: t, s: cttsSay(t) || null, p: p, g: g }); }
  try { ST.forEach(function (st) { add(st.title, 1, "st"); st.s.forEach(function (x) { add(x, 1, "st"); }); }); } catch (e) {}
  try { ST.forEach(function (st) { (st.q || []).forEach(function (q) { add(q.q, 2, "q"); (q.o || []).forEach(function (x) { add(x, 2, "q"); }); if (q.x) add(q.x, 3, "q"); }); }); } catch (e) {}
  try { (typeof SSBANK !== "undefined" ? SSBANK : []).forEach(function (x) { add(x, 3, "gs"); }); } catch (e) {}
  try { (typeof SCBANK !== "undefined" ? SCBANK : []).forEach(function (x) { add(x.a, 3, "gs"); add(x.b, 3, "gs"); }); } catch (e) {}
  try { Object.keys(typeof SOCMISS !== "undefined" ? SOCMISS : {}).forEach(function (w) { add(w, 4, "w"); }); } catch (e) {}
  try { (typeof LCW !== "undefined" ? LCW : []).forEach(function (w) { add(w, 4, "w"); }); } catch (e) {}
  CTTSL.items = out; return out;
}
var CTTSG = { st: "סיפורים", q: "שאלות ותשובות", gs: "משפטים במשחקים", w: "מילים במשחקים" };
function cttsHashV(v, t) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode("v2|" + v + "|" + t)).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
/* how much of the library is ready in one voice: { all, ready, by: {group: [ready, all]}, left } */
function cttsLibStat(v, force) {
  if (!force && CTTSL.stat[v] && Date.now() - (CTTSL.statAt[v] || 0) < 600000) return Promise.resolve(CTTSL.stat[v]);
  if (!(window.crypto && crypto.subtle && SB.cli)) return Promise.reject("nohash");
  var items = cttsLibItems();
  return Promise.all(items.map(function (x) { return cttsHashV(v, x.t); })).then(function (hs) {
    var chunks = []; for (var i = 0; i < hs.length; i += 1000) chunks.push(hs.slice(i, i + 1000));
    return Promise.all(chunks.map(function (c) { return SB.cli.functions.invoke("tts", { body: { lib_stat: c } }).then(function (r) { return (r && r.data) || {}; }); })).then(function (rs) {
      var have = {}, left = 0; rs.forEach(function (d) { (d.have || []).forEach(function (h) { have[h] = 1; }); left = d.left || left; if (d.engine) CTTSL.engine = d.engine; });
      var st = { all: items.length, ready: 0, by: {}, left: left };
      items.forEach(function (x, k) { var b = st.by[x.g] = st.by[x.g] || [0, 0]; b[1]++; if (have[hs[k]]) { b[0]++; st.ready++; } });
      CTTSL.stat[v] = st; CTTSL.statAt[v] = Date.now(); return st;
    });
  });
}
function cttsPct(st) { return st && st.all ? Math.round(st.ready / st.all * 100) : 0; }

/* the voice panel: one click for a male or a female voice, and how much of the library is ready */
(function () {
  var o = ttsPanel;
  ttsPanel = function () {
    o.apply(this, arguments);
    var sec = document.querySelector("#ttsdlg .cttsbox"); if (!sec) return;
    var d = document.createElement("div"); d.className = "cttsq";
    d.innerHTML = '<span class="cttsql">בחירה מהירה:</span>' + CTTSQ.map(function (q) { return '<button type="button" class="chip" data-cttsq="' + q[0] + '" aria-pressed="' + (CTTS.voice === q[0]) + '">' + q[1] + '</button>'; }).join("") + '<span class="small" id="cttslib" aria-live="polite"></span>';
    var h3 = sec.querySelector("h3"); if (h3) h3.parentNode.insertBefore(d, h3.nextSibling); else sec.insertBefore(d, sec.firstChild);
    each("[data-cttsq]", function (b) { b.addEventListener("click", function () { CTTS.voice = b.getAttribute("data-cttsq"); CTTS.on = true; try { localStorage.setItem("slm_tts_cv", CTTS.voice); localStorage.setItem("slm_tts_cloud", "1"); } catch (e) {} ttsPanel(); CTTSX.direct = true; ttsSample(TTS.voice); }); });
    var lab = $("cttslib"); if (!lab) return;
    lab.textContent = "בודק כמה מהספרייה מוכן בקול הזה…";
    cttsLibStat(CTTS.voice).then(function (st) { var l = $("cttslib"); if (l) l.textContent = "בספריית הקריינות: " + cttsPct(st) + "% מוכן בקול הזה. משפט שעוד לא מוכן מוקרא בקול של המכשיר."; }, function () { var l = $("cttslib"); if (l) l.textContent = ""; });
  };
})();

/* admin: the voice library tab */
(function () {
  var oT = sbAdmTabs;
  sbAdmTabs = function () { return oT().replace(/<\/div>\s*$/, '<button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === "tts") + '" data-sbt="tts">ספריית קריינות</button></div>'); };
  var oR = renderSbAdmin;
  renderSbAdmin = function () {
    var t = SB.admTab;
    if (t === "tts" && SB.adm && !SB.adm.loading && !SB.adm.err) {
      SB.admTab = "__x"; oR.apply(this, arguments); SB.admTab = t;
      var m = $("main"), tabs = m.querySelector(".adm-tabs"); if (!tabs) return;
      tabs.outerHTML = sbAdmTabs();
      each("[data-sbt]", function (b) { b.addEventListener("click", function () { SB.admTab = b.getAttribute("data-sbt"); renderSbAdmin(); }); });
      var after = m.querySelector(".adm-tabs"); while (after.nextSibling) after.nextSibling.remove();
      after.insertAdjacentHTML("afterend", '<div id="sbtab"></div>');
      sbAdmTts(); return;
    }
    oR.apply(this, arguments);
  };
})();
function sbAdmTts() {
  var box = $("sbtab"); if (!box) return;
  var items = cttsLibItems(), chars = items.reduce(function (a, x) { return a + (x.s || x.t).length; }, 0), vs = CTTSV.map(function (v) { return v[0]; });
  var eng = CTTSL.engine === "cloud" ? "גוגל, קולות עבריים ייעודיים (Chirp 3 HD)" : (CTTSL.engine === "gemini" ? "Gemini, במסלול החינמי (מוגבל לכמה משפטים ביום)" : "בודק…");
  var h = '<section class="card"><h2>ספריית הקריינות</h2><p class="small">כל מה שהאתר מקריא: ' + items.length + ' משפטים ומילים (' + chars.toLocaleString("he-IL") + ' תווים). כל משפט מוקלט פעם אחת לכל קול ונשמר, ומאותו רגע הוא מוקרא מיד, בלי עלות ובלי המתנה. הניקוד נשלח יחד עם הטקסט, כדי שההגייה תהיה נכונה.</p>' +
    '<p><b>מנוע ההקלטה:</b> ' + eng + '</p>' +
    '<div class="tscroll"><table class="rgtable"><thead><tr><th>קול</th><th>מוכן</th>' + Object.keys(CTTSG).map(function (g) { return '<th>' + CTTSG[g] + '</th>'; }).join("") + '<th>להכין</th></tr></thead><tbody>' +
    vs.map(function (v) { var st = CTTSL.stat[v], lab = (CTTSV.filter(function (x) { return x[0] === v; })[0] || [v, v])[1];
      return '<tr><td><b>' + esc(lab) + '</b><br><span class="small">' + v + '</span></td><td>' + (st ? '<b>' + cttsPct(st) + '%</b><div class="cttsbar"><i style="width:' + cttsPct(st) + '%"></i></div>' : '<button class="btn sm quiet" data-ttsst="' + v + '">לבדוק</button>') + '</td>' +
        Object.keys(CTTSG).map(function (g) { var b = st && st.by[g]; return '<td>' + (b ? b[0] + ' / ' + b[1] : '—') + '</td>'; }).join("") +
        '<td><label class="cttschk"><input type="checkbox" data-ttsv="' + v + '"' + (CTTSL.sel[v] ? " checked" : "") + '> לספרייה</label></td></tr>'; }).join("") + '</tbody></table></div>' +
    '<div class="nav-row"><button class="btn primary" id="ttslibgo"' + (CTTSL.busy ? " disabled" : "") + '>הכנת הספרייה לקולות שסומנו</button><button class="btn" id="ttsstall">בדיקת כל הקולות</button></div>' +
    '<p class="small" id="ttslibmsg" role="status">' + esc(CTTSL.msg) + '</p></section>' +
    '<section class="card"><h2>כדי שהספרייה תתמלא מהר</h2><p class="small">במסלול החינמי של Gemini אפשר להקליט רק כ־10 משפטים ביום, ולכן הספרייה מתמלאת לאט מאוד. יש שתי דרכים לפתור את זה. אחרי כל אחת מהן הספרייה מתמלאת לבד ברקע, כמה מאות משפטים בכל שעה.</p>' +
    '<h3>דרך מומלצת: קולות עבריים ייעודיים של גוגל</h3><ol class="cttsol">' +
    '<li>נכנסים ל־console.cloud.google.com ויוצרים פרויקט.</li>' +
    '<li>מפעילים חיוב (Billing) לפרויקט. מיליון התווים הראשונים בכל חודש בחינם, והספרייה כולה בקול אחד היא כ־' + Math.ceil(chars / 1000) + ' אלף תווים.</li>' +
    '<li>מפעילים את Cloud Text-to-Speech API.</li>' +
    '<li>בתפריט APIs &amp; Services, בוחרים Credentials, יוצרים API key ומגבילים אותו ל־Text-to-Speech בלבד.</li>' +
    '<li>ב־Supabase: Edge Functions, ואז Secrets. מוסיפים סוד בשם <b dir="ltr">GOOGLE_TTS_KEY</b> עם המפתח.</li></ol>' +
    '<h3>דרך שנייה: חיוב למפתח Gemini הקיים</h3><p class="small">ב־aistudio.google.com מפעילים חיוב למפתח שכבר מחובר. הקולות נשארים אותם קולות, והמגבלה היומית עולה.</p></section>';
  box.innerHTML = h;
  each("[data-ttsv]", function (c) { c.addEventListener("change", function () { CTTSL.sel[c.getAttribute("data-ttsv")] = c.checked; }); });
  each("[data-ttsst]", function (b) { b.addEventListener("click", function () { b.disabled = true; b.textContent = "בודק…"; cttsLibStat(b.getAttribute("data-ttsst"), true).then(sbAdmTts, sbAdmTts); }); });
  $("ttsstall").addEventListener("click", function () { CTTSL.msg = "בודק את כל הקולות…"; sbAdmTts(); var ch = Promise.resolve(); vs.forEach(function (v) { ch = ch.then(function () { return cttsLibStat(v, true).then(null, function () {}); }); }); ch.then(function () { CTTSL.msg = ""; sbAdmTts(); }); });
  $("ttslibgo").addEventListener("click", function () {
    var sel = vs.filter(function (v) { return CTTSL.sel[v]; }); if (!sel.length) { CTTSL.msg = "מסמנים לפחות קול אחד."; sbAdmTts(); return; }
    CTTSL.busy = true; CTTSL.msg = "מוסיף לתור…"; sbAdmTts();
    var its = items.map(function (x) { return { t: x.t, s: x.s, p: x.p }; }), added = 0, err = "", ch = Promise.resolve();
    for (var i = 0; i < its.length; i += 500) (function (part) { ch = ch.then(function () { return SB.cli.functions.invoke("tts", { body: { lib_add: part, voices: sel } }).then(function (r) { var d = (r && r.data) || {}; if (d.error) err = d.error; added += d.added || 0; }); }); })(its.slice(i, i + 500));
    ch.then(function () {
      CTTSL.busy = false; CTTSL.msg = err ? (err === "not_allowed" ? "רק מנהל האתר יכול להכין את הספרייה." : "משהו לא הצליח: " + err) : (added ? "נוספו " + added + " הקלטות לתור. הן מוכנות ברקע, לפי הסדר: סיפורים, שאלות, משחקים ומילים." : "כל המשפטים כבר בתור או מוכנים.");
      sel.forEach(function (v) { delete CTTSL.stat[v]; }); sbAdmTts();
    }, function () { CTTSL.busy = false; CTTSL.msg = "החיבור נכשל. נסו שוב."; sbAdmTts(); });
  });
}
(function () { var st = document.createElement("style"); st.textContent = ".cttsq{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0 10px}.cttsql{font-weight:700}#cttslib{flex:1 1 100%}.cttsbar{height:6px;border-radius:3px;background:#eeeaf8;margin-top:4px;min-width:60px}.cttsbar i{display:block;height:100%;border-radius:3px;background:#3730a3}.cttsol li{margin:4px 0;line-height:1.6}.cttschk{display:flex;align-items:center;gap:6px;white-space:nowrap}"; document.head.appendChild(st); })();
