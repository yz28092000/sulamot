/* ---------- a high-quality reading voice from the server (Gemini), kept per sentence ---------- */
var CTTS = { on: true, ready: false, voice: "Puck", cache: {}, audio: null, err: "" };
var CTTSV = [["Kore", "קול נשי, רגוע"], ["Aoede", "קול נשי, חם"], ["Leda", "קול נשי, צעיר"], ["Zephyr", "קול נשי, בהיר"], ["Puck", "קול גברי, עליז"], ["Charon", "קול גברי, רציני"], ["Orus", "קול גברי, יציב"], ["Fenrir", "קול גברי, נמרץ"]];
try { CTTS.on = localStorage.getItem("slm_tts_cloud") !== "0"; CTTS.voice = localStorage.getItem("slm_tts_cv") || "Puck"; } catch (e) {}
function cttsActive() { return !!(CTTS.on && window.SB_CFG && SB.cli && (SB.on ? CTTS.ready : frOn())); /* a guest hears the recordings that are ready */ }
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
/* the server voice plays only sentences that are already prepared (found straight in the public cache, no waiting);
   any other sentence is read at once by the device voice, and is prepared on the server for next time */
var CTTSX = { miss: {}, warm: 0, limited: false, el: null };
function cttsNorm(t) { return String(t || "").replace(/\s+/g, " ").trim().slice(0, 700); }
function cttsHash(t) {
  if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.reject("nohash");
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode("v2|" + CTTS.voice + "|" + cttsNorm(t))).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
}
function cttsEl() {
  if (!CTTSX.el) { CTTSX.el = new Audio(); CTTSX.el.preload = "auto"; }
  return CTTSX.el;
}
/* iPhone: unlock one audio element on the first tap, and reuse it for every sentence */
(function () {
  function wake() { document.removeEventListener("pointerdown", wake, true); try { var a = cttsEl(); a.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  document.addEventListener("pointerdown", wake, true);
})();
function cttsWarm(t) {
  if (!SB.on || CTTSX.limited || CTTSX.warm >= 1 || !SB.cli) return;
  CTTSX.warm++;
  cttsUrl(t).then(function () { CTTSX.warm--; cttsHash(t).then(function (h) { delete CTTSX.miss[h]; }, function () {}); }, function (e) { CTTSX.warm--; if (String(e) === "rate_limited") CTTSX.limited = true; });
}
(function () {
  var ss = window.speechSynthesis; if (!ss) return;
  var oSpeak = ss.speak.bind(ss), oCancel = ss.cancel.bind(ss), oPause = ss.pause.bind(ss), oResume = ss.resume.bind(ss), tok = 0;
  function stopEl() { var a = CTTSX.el; if (a) { a.onplay = a.onended = a.onerror = null; try { a.pause(); } catch (e) {} } CTTS.audio = null; }
  ss.speak = function (u) {
    if (!cttsActive() || !u || u.raw || !/[א-ת]/.test(u.text || "")) return oSpeak(u);
    var my = ++tok, done = false, text = cttsNorm(u.text);
    function fallback() { if (my !== tok || done) return; done = true; stopEl(); oSpeak(u); }
    var direct = CTTSX.direct; CTTSX.direct = false;
    if (direct) { cttsUrl(text).then(function (url) { if (my === tok) play(url, "", 15000); }, fallback); return; }
    cttsHash(text).then(function (h) {
      if (my !== tok) return;
      if (CTTSX.miss[h]) { fallback(); cttsWarm(text); return; }
      play(SB_CFG.url + "/storage/v1/object/public/tts/" + h.slice(0, 2) + "/" + h + ".wav", h, 1800);
    }, fallback);
    function play(src, h, wait) {
      var a = cttsEl(), playing = false; stopEl(); CTTS.audio = a;
      var guard = setTimeout(function () { if (!playing) { if (h) CTTSX.miss[h] = 1; fallback(); } }, wait);
      try { a.preservesPitch = true; } catch (e) {}
      a.onplay = function () { if (my !== tok) return; playing = true; clearTimeout(guard); if (u.onstart) try { u.onstart({}); } catch (e) {} };
      a.onended = function () { if (my !== tok) return; done = true; CTTS.audio = null; if (u.onend) try { u.onend({}); } catch (e) {} };
      a.onerror = function () { clearTimeout(guard); if (my !== tok) return; if (h) { CTTSX.miss[h] = 1; cttsWarm(text); } fallback(); };
      a.src = src;
      try { a.playbackRate = Math.max(0.6, Math.min(1.4, (+u.rate || 0.9) / 0.9)); } catch (e) {}
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () { clearTimeout(guard); fallback(); });
    }
  };
  ss.cancel = function () { tok++; stopEl(); oCancel(); };
  ss.pause = function () { if (CTTS.audio) { try { CTTS.audio.pause(); } catch (e) {} return; } oPause(); };
  ss.resume = function () { if (CTTS.audio) { try { CTTS.audio.play(); } catch (e) {} return; } oResume(); };
})();
/* get the next sentences ready while the first one plays */
(function () {
  var o = speakList;
  speakList = function (items) { return o.apply(this, arguments); };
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
    each('input[name="cttsv"]', function (r) { r.addEventListener("change", function () { CTTS.voice = r.value; try { localStorage.setItem("slm_tts_cv", r.value); } catch (e) {} ttsPanel(); CTTSX.direct = true; ttsSample(TTS.voice); }); });
    each("[data-cttsp]", function (b) { b.addEventListener("click", function () { var keep = CTTS.voice; CTTS.voice = b.getAttribute("data-cttsp"); CTTSX.direct = true; ttsSample(TTS.voice); CTTS.voice = keep; }); });
  };
})();
(function () { var o = ttsMsg; ttsMsg = function () { var m = o.apply(this, arguments); if (cttsActive() && TTS.mode !== "playing" && TTS.mode !== "paused" && !TTS.err) return { t: "קול ההקראה: הקול האיכותי מהשרת" }; return m; }; })();

/* ---------- admin tabs in groups: overview, people, learning, communication, system (nothing removed) ---------- */
(function () {
  if (typeof sbAdmTabs !== "function") return;
  var o = sbAdmTabs, G = [["", ["ov"]], ["אנשים", ["acc", "inv", "subs"]], ["לימוד", ["lrn", "att", "asm", "mt"]], ["תקשורת", ["msg", "fb", "ann"]], ["מערכת", ["use", "bk", "demo"]]];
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
