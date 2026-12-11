/* ---------- a high-quality reading voice from the server (Gemini), kept per sentence ---------- */
var CTTS = { on: true, ready: false, voice: "Puck", cache: {}, audio: null, err: "" };
var CTTSV = [["Kore", "קול נשי, רגוע"], ["Aoede", "קול נשי, חם"], ["Leda", "קול נשי, צעיר"], ["Zephyr", "קול נשי, בהיר"], ["Puck", "קול גברי, עליז"], ["Charon", "קול גברי, רציני"], ["Orus", "קול גברי, יציב"], ["Fenrir", "קול גברי, נמרץ"]];
try { CTTS.on = localStorage.getItem("slm_tts_cloud") !== "0"; CTTS.voice = localStorage.getItem("slm_tts_cv") || "Puck"; } catch (e) {}
function cttsActive() { return !!(CTTS.on && CTTS.ready && window.SB_CFG && SB.on && SB.cli); }
function cttsInit() {
  if (!SB.cli || CTTS.asked) return; CTTS.asked = true;
  SB.cli.functions.invoke("tts", { body: { ping: 1 } }).then(function (r) { CTTS.ready = !!(r && r.data && r.data.on); try { updateTtsUi(); } catch (e) {} }, function () {});
}
(function () { var o = sbAiInit; sbAiInit = function () { var a = o.apply(this, arguments); try { cttsInit(); } catch (e) {} return a; }; })();
function cttsUrl(text) {
  var k = CTTS.voice + "|" + text; if (CTTS.cache[k]) return CTTS.cache[k];
  var p = SB.cli.functions.invoke("tts", { body: { text: text, voice: CTTS.voice } }).then(function (r) {
    var d = r && r.data; if (!d || !d.url) { CTTS.err = (d && d.error) || "error"; throw CTTS.err; } CTTS.err = ""; return d.url;
  });
  CTTS.cache[k] = p; p.then(null, function () { delete CTTS.cache[k]; });
  return p;
}
(function () {
  var ss = window.speechSynthesis; if (!ss) return;
  var oSpeak = ss.speak.bind(ss), oCancel = ss.cancel.bind(ss), oPause = ss.pause.bind(ss), oResume = ss.resume.bind(ss), tok = 0;
  ss.speak = function (u) {
    if (!cttsActive() || !u || !/[א-ת]/.test(u.text || "")) return oSpeak(u);
    var my = ++tok, done = false;
    function fallback() { if (my !== tok || done) return; done = true; CTTS.audio = null; oSpeak(u); }
    cttsUrl(u.text).then(function (url) {
      if (my !== tok) return;
      var a = new Audio(url); CTTS.audio = a;
      try { a.preservesPitch = true; a.playbackRate = Math.max(0.6, Math.min(1.4, (+u.rate || 1) / 0.9)); } catch (e) {}
      a.onplay = function () { if (u.onstart) try { u.onstart({}); } catch (e) {} };
      a.onended = function () { if (my !== tok) return; done = true; if (CTTS.audio === a) CTTS.audio = null; if (u.onend) try { u.onend({}); } catch (e) {} };
      a.onerror = fallback;
      var pr = a.play(); if (pr && pr.catch) pr.catch(fallback);
    }, fallback);
  };
  ss.cancel = function () { tok++; if (CTTS.audio) { try { CTTS.audio.pause(); } catch (e) {} CTTS.audio = null; } oCancel(); };
  ss.pause = function () { if (CTTS.audio) { try { CTTS.audio.pause(); } catch (e) {} return; } oPause(); };
  ss.resume = function () { if (CTTS.audio) { try { CTTS.audio.play(); } catch (e) {} return; } oResume(); };
})();
/* get the next sentences ready while the first one plays */
(function () {
  var o = speakList;
  speakList = function (items) { try { if (cttsActive() && Array.isArray(items)) items.slice(0, 16).forEach(function (t) { if (/[א-ת]/.test(t)) cttsUrl(ttsFix(t)); }); } catch (e) {} return o.apply(this, arguments); };
})();
/* the server voice in the voice panel */
(function () {
  var o = ttsPanel;
  ttsPanel = function () {
    o.apply(this, arguments);
    var box = document.querySelector("#ttsdlg .ttsbox"); if (!box || !CTTS.ready || !SB.on) return;
    var sec = document.createElement("section"); sec.className = "cttsbox";
    sec.innerHTML = '<h3>קול איכותי מהשרת</h3><label class="subsw"><input type="checkbox" id="ctton"' + (CTTS.on ? " checked" : "") + '> <b>להקריא בקול האיכותי</b> <span class="small">הגייה מדויקת יותר לפי הניקוד. כל משפט מוכן פעם אחת ונשמר, ואז מושמע מיד. אם יש תקלה, ההקראה עוברת לקול של המכשיר.</span></label>' +
      '<div class="ttsvl" role="radiogroup" aria-label="קולות איכותיים">' + CTTSV.map(function (v) { return '<div class="ttsv' + (CTTS.voice === v[0] ? ' on' : '') + '"><label><input type="radio" name="cttsv" value="' + v[0] + '"' + (CTTS.voice === v[0] ? ' checked' : '') + (CTTS.on ? '' : ' disabled') + '> <b>' + v[1] + '</b></label><button type="button" class="btn sm" data-cttsp="' + v[0] + '"' + (CTTS.on ? '' : ' disabled') + '>השמעה</button></div>'; }).join("") + '</div>' +
      (CTTS.err === "rate_limited" ? '<p class="small aplate">הגעתם למכסה היומית של משפטים חדשים. משפטים שכבר הוכנו ממשיכים לעבוד, ומשפטים חדשים יוקראו היום בקול של המכשיר.</p>' : '') +
      '<p class="small">הקולות של המכשיר למטה משמשים רק אם הקול האיכותי כבוי או לא זמין.</p>';
    var head = box.querySelector(".ttshead"); head.parentNode.insertBefore(sec, head.nextSibling);
    $("ctton").addEventListener("change", function () { CTTS.on = $("ctton").checked; try { localStorage.setItem("slm_tts_cloud", CTTS.on ? "1" : "0"); } catch (e) {} ttsPanel(); });
    each('input[name="cttsv"]', function (r) { r.addEventListener("change", function () { CTTS.voice = r.value; try { localStorage.setItem("slm_tts_cv", r.value); } catch (e) {} ttsPanel(); ttsSample(TTS.voice); }); });
    each("[data-cttsp]", function (b) { b.addEventListener("click", function () { var keep = CTTS.voice; CTTS.voice = b.getAttribute("data-cttsp"); ttsSample(TTS.voice); CTTS.voice = keep; }); });
  };
})();
(function () { var o = ttsMsg; ttsMsg = function () { var m = o.apply(this, arguments); if (cttsActive() && TTS.mode !== "playing" && TTS.mode !== "paused" && !TTS.err) return { t: "קול ההקראה: הקול האיכותי מהשרת" }; return m; }; })();

/* ---------- admin tabs in groups: overview, people, learning, communication, system (nothing removed) ---------- */
(function () {
  if (typeof sbAdmTabs !== "function") return;
  var o = sbAdmTabs, G = [["", ["ov"]], ["אנשים", ["acc", "inv", "subs"]], ["לימוד", ["lrn", "att", "asm"]], ["תקשורת", ["msg", "fb", "ann"]], ["מערכת", ["use", "bk", "demo"]]];
  sbAdmTabs = function () {
    var html = o.apply(this, arguments);
    try {
      var t = document.createElement("div"); t.innerHTML = html; var bar = t.firstElementChild; if (!bar) return html;
      var btn = {}; Array.prototype.forEach.call(bar.querySelectorAll("[data-sbt]"), function (b) { btn[b.getAttribute("data-sbt")] = b; });
      var used = {}, out = document.createDocumentFragment();
      G.forEach(function (g) {
        var L = g[1].filter(function (k) { return btn[k]; }); if (!L.length) return;
        if (g[0]) { var s = document.createElement("span"); s.className = "admgl"; s.setAttribute("aria-hidden", "true"); s.textContent = g[0]; out.appendChild(s); }
        L.forEach(function (k) { out.appendChild(btn[k]); used[k] = 1; });
      });
      Object.keys(btn).forEach(function (k) { if (!used[k]) out.appendChild(btn[k]); });
      bar.innerHTML = ""; bar.appendChild(out); return t.innerHTML;
    } catch (e) { return html; }
  };
  var st = document.createElement("style"); st.textContent = ".adm-tabs .admgl{align-self:center;font-size:.78rem;font-weight:700;color:#6b6585;padding:0 4px 0 2px;margin-inline-start:10px;border-inline-start:2px solid #e3e0ef;padding-inline-start:10px}"; document.head.appendChild(st);
})();
