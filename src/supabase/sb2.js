/* =====================================================================
   תוספות לגרסת Supabase:
   1. הקלטת קול בתרגילי שטף (זיהוי דיבור של הדפדפן, כרום)
   2. הודעות בין המנהל למורים
   3. הזמנות: רשימת כתובות ונוסח מוכן לשליחה
   ===================================================================== */

/* ---------- 1. voice: the browser's speech recognition, same interface as the dictation capability ---------- */
function sbMakeDict() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  var hp = [], hf = [], hs = [], doneFns = [], rec = null, alive = false, started = false, on = false, stopping = false, listening = false, settled = false, granted = false, fatal = "";
  var seq = 0, quick = 0, quiet = 0, stalls = 0, netErr = 0, got = false, tSpawn = 0, tEv = 0, tSound = 0, nextAt = 0, resFn = null, rejFn = null, guard = null, wd = null;
  /* robustness: words still "in the air" when a recognizer closes are kept; a recognizer that closes, or that stays open
     but goes silent (browsers do both), is replaced quietly; every state has a time limit, so the recording never hangs;
     and on Android (where each final result repeats the earlier ones) only the new words are taken */
  var lastPart = "", finAcc = "", android = /Android/i.test(navigator.userAgent || "");
  function em(a, e) { a.slice().forEach(function (f) { try { f(e); } catch (x) { try { console.warn("mic", x); } catch (y) {} } }); }
  function kill() {
    var r = rec; rec = null; alive = false; if (!r) return;
    r.onstart = r.onresult = r.onerror = r.onend = r.onsoundstart = r.onspeechstart = r.onsoundend = null;
    try { r.abort(); } catch (e) {}
  }
  function flush() { var t = String(lastPart).trim(); lastPart = ""; if (t) { em(hf, { text: t }); em(hp, { text: "" }); } }
  function again(ms) { nextAt = Date.now() + ms; var my = seq; setTimeout(function () { if (my === seq) tick(); }, ms + 5); }
  function spawn() {
    kill(); lastPart = ""; finAcc = ""; started = false; got = false; tSpawn = tEv = Date.now(); tSound = 0;
    try { var r = new SR(); rec = r; alive = true; attach(r); r.start(); }
    catch (e) { kill(); if (++quick > 5) { fatal = fatal || "unavailable"; finish(); } else again(400); }
  }
  /* the recognizer is open but no longer answers: keep what was heard and open a new one */
  function stall() {
    var lost = settled && tSound > 0; flush(); kill();
    if (lost) em(hs, { state: "gap" }); /* a voice was heard and no words came: some of the reading may be missing */
    if (++stalls > 4 || (!settled && stalls > 2)) { fatal = "stalled"; finish(); return; }
    again(200);
  }
  function tick() {
    if (!on || stopping) return;
    var now = Date.now();
    if (document.hidden) { tEv = now; if (tSound) tSound = now; if (!started) tSpawn = now; return; }
    if (!alive) { if (now >= nextAt) spawn(); return; }
    if (!started) { if ((settled || granted) && now - tSpawn > 5000) stall(); return; }
    if ((tSound && now - tSound > 8000) || now - tEv > 15000) stall();
  }
  function attach(r) {
    r.lang = "he-IL"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onstart = function () {
      if (rec !== r) return; started = true; tEv = Date.now();
      if (!settled) { settled = true; clearTimeout(guard); if (resFn) resFn(); }
      if (!listening && !stopping) { listening = true; em(hs, { state: "listening" }); }
    };
    r.onsoundstart = r.onspeechstart = function () { if (rec === r) { tEv = Date.now(); if (!tSound) tSound = tEv; } };
    r.onsoundend = function () { tSound = 0; };
    r.onresult = function (ev) {
      if (rec !== r) return;
      tEv = Date.now(); tSound = 0; got = true; quick = quiet = stalls = netErr = 0;
      var part = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var res = ev.results[i], t = res[0] ? res[0].transcript : "";
        if (res.isFinal) {
          var tt = String(t).trim();
          if (android && finAcc && tt.indexOf(finAcc) === 0) { var nw = tt.slice(finAcc.length).trim(); finAcc = tt; tt = nw; } else if (android) finAcc = tt;
          lastPart = ""; if (tt) em(hf, { text: tt });
        } else part += t;
      }
      if (android && finAcc && part.trim().indexOf(finAcc) === 0) part = part.trim().slice(finAcc.length);
      lastPart = part;
      em(hp, { text: part });
    };
    r.onerror = function (ev) {
      if (rec !== r) return;
      var c = ev && ev.error;
      if (c === "not-allowed" || c === "service-not-allowed") fatal = "not_granted";
      else if (c === "audio-capture") fatal = "audio_capture";
      else if (c === "network") { netErr++; if (netErr > 4) fatal = "network"; }
      else if (c === "language-not-supported") fatal = "unavailable";
      else if (c !== "no-speech" && c !== "aborted") fatal = "upstream_error";
    };
    r.onend = function () {
      if (rec !== r) return;
      rec = null; alive = false; flush();
      if (!on) return;
      if (stopping || fatal) { finish(); return; }
      quick = !got && Date.now() - tSpawn < 1200 ? quick + 1 : 0; quiet = got ? 0 : quiet + 1;
      if (quick > (settled ? 12 : 5)) fatal = netErr ? "network" : "stalled"; else if (quiet > 40) fatal = "no_speech";
      if (fatal) { finish(); return; }
      again(netErr ? 350 : (quick ? Math.min(1500, 150 * quick) : 60));
    };
  }
  function clear() { on = false; stopping = false; listening = false; seq++; clearTimeout(guard); clearInterval(wd); kill(); lastPart = ""; }
  function finish() {
    if (!on) return;
    var was = settled, code = fatal || "stopped", rj = rejFn, d = doneFns; doneFns = [];
    settled = true; clear();
    if (!was && rj) rj({ code: code }); 
    em(hs, { state: "idle", reason: code });
    d.forEach(function (f) { f(); });
  }
  /* closes at once and reports nothing: used when the recording is no longer wanted */
  function drop() {
    if (!on) return;
    var rj = settled ? null : rejFn, d = doneFns; doneFns = []; settled = true; clear();
    if (rj) rj({ code: "stopped" }); d.forEach(function (f) { f(); });
  }
  return {
    onPartial: function (f) { hp.push(f); },
    onFinal: function (f) { hf.push(f); },
    onState: function (f) { hs.push(f); },
    abort: drop,
    start: function () {
      drop(); /* a previous recording that is still closing never blocks a new one */
      return new Promise(function (res, rej) {
        on = true; settled = false; fatal = ""; quick = quiet = stalls = netErr = 0; nextAt = 0; resFn = res; rejFn = rej;
        var my = ++seq;
        try { navigator.permissions.query({ name: "microphone" }).then(function (s) { granted = s.state === "granted"; }, function () {}); } catch (e) {}
        wd = setInterval(tick, 1000);
        guard = setTimeout(function () { if (on && my === seq && !settled) { fatal = fatal || "dismissed"; finish(); } }, 20000);
        spawn();
      });
    },
    stop: function () {
      return new Promise(function (res) {
        if (!on) { res(); return; }
        doneFns.push(res); if (stopping) return;
        stopping = true; em(hs, { state: "finishing" });
        if (!alive || !rec) { finish(); return; }
        var my = seq; setTimeout(function () { if (on && my === seq) { flush(); finish(); } }, 3000);
        try { rec.stop(); } catch (e) { flush(); finish(); }
      });
    }
  };
}

/* ---------- 2. messages between the admin and the teachers ---------- */
var SBM = { rows: null, note: "" };
function sbBadge(n) {
  SB.unread = n || 0; ["sbmb", "sbmb2", "sbmb3", "sbmb4"].forEach(function (id) { var b = $(id); if (b) { b.textContent = SB.unread || ""; b.hidden = !SB.unread; } });
  sbAdmBadge();
}
/* the number on "לוח ניהול": people who wait for approval and new messages */
function sbAdmBadge() { var b = $("sbadmb"), n = (SB.pendN || 0) + (SB.unread || 0); if (b) { b.textContent = n || ""; b.hidden = !n; } }
function sbMsgPoll() {
  if (!SB.on || SB.ro || !SB.cli || !SB.user) return;
  var q = SB.cli.from("messages").select("id", { count: "exact", head: true }).is("read_at", null);
  q = SB.admin ? q.eq("from_admin", false) : q.eq("owner_id", SB.user.id).eq("from_admin", true);
  q.then(function (r) { if (r && !r.error) sbBadge(r.count || 0); }, function () {});
  if (SB.admin) Promise.all([SB.cli.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending"), SB.cli.from("join_requests").select("id", { count: "exact", head: true }).eq("status", "pending").then(null, function () { return {}; })]).then(function (rr) { var r = rr[0], r2 = rr[1] || {}; if (r && !r.error) { SB.pendN = (r.count || 0) + (r2.error ? 0 : (r2.count || 0)); ["sbaccb"].forEach(function (id) { var b = $(id); if (b) { b.textContent = SB.pendN || ""; b.hidden = !SB.pendN; } }); sbAdmBadge(); } }, function () {});
  if (SB.admin) SB.cli.from("feedback").select("id", { count: "exact", head: true }).is("handled_at", null).then(function (r) { if (r && !r.error) sbFbBadge(r.count || 0); }, function () {});
}
function sbMsgOpen() {
  if (SB.admin) { SB.admTab = "msg"; go("sbadmin"); } else if (ROLE === "teacher" && TEACH) meTab("msg"); else go("sbmsg");
}
/* the messages of a teacher: a tab of the personal area (box #memsg), or a page of their own when there is no personal area */
function sbMsgOn() { return V.view === "sbmsg" || (V.view === "me" && ME.tab === "msg" && !!$("memsg")); }
function sbMsgBox() { return (V.view === "me" && $("memsg")) || $("main"); }
function sbWhen(t) { try { return new Date(t).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" }); } catch (e) { return ""; } }
/* messages: emoji, voice recording, playing voice, deleting */
var SBEMO = ["😊", "🙂", "😀", "😄", "😉", "😅", "🤔", "😮", "😢", "🙏", "👍", "👏", "💪", "🙌", "👌", "🤝", "✅", "❌", "❓", "❗", "⭐", "🌟", "✨", "🎉", "🎈", "🎁", "💡", "📚", "📖", "✏️", "📝", "📅", "⏰", "📞", "🔔", "🏫", "🎓", "💙", "💚", "💛"];
function sbVoiceOk() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
function sbMediaBind(txId, noteId, ownerId, fromAdmin, onSent) {
  var tx = $(txId), emo = $(txId + "-emo"), pop = $(txId + "-emop"), mic = $(txId + "-mic"), bar = $(txId + "-rec"), tm = $(txId + "-rect"), note = function (t) { var n = $(noteId); if (n) n.textContent = t; };
  if (!tx) return;
  if (emo && pop) {
    emo.addEventListener("click", function () { var open = pop.hidden; pop.hidden = !open; emo.setAttribute("aria-expanded", open ? "true" : "false"); if (open) { var f = pop.querySelector("button"); if (f) f.focus(); } });
    var close = function (back) { if (pop.hidden) return; pop.hidden = true; emo.setAttribute("aria-expanded", "false"); if (back) emo.focus(); };
    pop.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    tx.addEventListener("keydown", function (e) { if (e.key === "Escape") close(false); });
    document.addEventListener("click", function (e) { if (!pop.isConnected) return; if (!pop.contains(e.target) && !emo.contains(e.target)) close(false); });
    if (tx.form) tx.form.addEventListener("submit", function () { close(false); });
    each("#" + txId + "-emop [data-sbemo]", function (b) { b.addEventListener("click", function () {
      var e = b.getAttribute("data-sbemo"), a = tx.selectionStart == null ? tx.value.length : tx.selectionStart, z = tx.selectionEnd == null ? a : tx.selectionEnd;
      if (tx.value.length + e.length > 2000) return;
      tx.value = tx.value.slice(0, a) + e + tx.value.slice(z); tx.dispatchEvent(new Event("input"));
      try { tx.focus(); tx.setSelectionRange(a + e.length, a + e.length); } catch (x) {}
    }); });
  }
  if (!mic || !bar) return;
  if (!sbVoiceOk()) { mic.hidden = true; return; }
  var R = null, opening = false;
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }
  function ui(on) { bar.hidden = !on; mic.disabled = on; if (tx.form) tx.form.classList.toggle("sbrecing", on); }
  function stopAll() { if (!R) return; clearInterval(R.iv); clearTimeout(R.cap); try { R.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
  mic.addEventListener("click", function () {
    if (R || opening) return;
    opening = true; note("");
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      opening = false; if (!tx.isConnected) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"], type = "";
      for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { type = types[i]; break; }
      var rec = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream), chunks = [];
      R = { rec: rec, stream: stream, t0: Date.now(), send: false };
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var r = R, dur = (Date.now() - r.t0) / 1000; stopAll(); R = null; ui(false);
        if (!r.send) { note("ההקלטה בוטלה."); return; }
        if (dur < 1 || !chunks.length) { note("ההקלטה קצרה מדי."); return; }
        var ct = String(rec.mimeType || type || "audio/webm").split(";")[0], ext = /mp4/.test(ct) ? "m4a" : (/ogg/.test(ct) ? "ogg" : "webm");
        var blob = new Blob(chunks, { type: ct }), path = ownerId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        if (blob.size > 3 * 1024 * 1024) { note("ההקלטה ארוכה מדי. אפשר להקליט עד שתי דקות."); return; }
        note("מצפין ושולח הודעה קולית…");
        var sealed;
        e2eSealMsg(ownerId, { t: "", v: { mime: ct, dur: Math.round(dur) } }).then(function (sl) { sealed = sl; return e2eSealBlob(sl.key, blob); }).then(function (enc) {
          path = path.replace(/\.[a-z0-9]+$/, ".e2e");
          return SB.cli.storage.from("voice").upload(path, enc, { contentType: "audio/x-e2e", upsert: false });
        }).then(function (u) {
          if (u && u.error) throw u.error;
          var row = { owner_id: ownerId, from_admin: !!fromAdmin, body: sealed.body, audio: path };
          if (fromAdmin) row.sender_id = SB.user.id;
          return SB.cli.from("messages").insert(row).then(function (r2) { if (r2 && r2.error) { SB.cli.storage.from("voice").remove([path]).then(function () {}, function () {}); throw r2.error; } onSent(); });
        }).catch(function (e) { note(e2eErrText(e)); });
      };
      rec.start(250); ui(true); tm.textContent = "מקליט… 0:00";
      R.iv = setInterval(function () { if (R && !tx.isConnected) { R.send = false; try { R.rec.stop(); } catch (e) { stopAll(); R = null; } return; } if (R) tm.textContent = "מקליט… " + fmt((Date.now() - R.t0) / 1000) + " (עד 2:00)"; }, 500);
      R.cap = setTimeout(function () { if (R) { R.send = true; R.rec.stop(); } }, 120000);
    }).catch(function () { opening = false; note("אין גישה למיקרופון. מאשרים בדפדפן גישה למיקרופון ומנסים שוב."); });
  });
  $(txId + "-recx").addEventListener("click", function () { if (R) { R.send = false; R.rec.stop(); } });
  $(txId + "-recs").addEventListener("click", function () { if (R) { R.send = true; R.rec.stop(); } });
}
SB.aud = SB.aud || {}; SB.audK = SB.audK || {};
function sbAudioFill(root) {
  if (!root || !SB.cli || !SB.cli.storage) return;
  [].forEach.call(root.querySelectorAll("audio[data-sbaud]"), function (a) {
    var p = a.getAttribute("data-sbaud"), c = SB.aud[p], ek = SB.audK[p];
    if (ek) {
      if (c) { a.src = c.u; return; }
      SB.cli.storage.from("voice").download(p).then(function (r) { if (!r || r.error || !r.data) throw new Error("x"); return r.data.arrayBuffer(); })
        .then(function (b) { return e2eOpenBlob(ek.k, b, ek.mime); })
        .then(function (bl) { var u = URL.createObjectURL(bl); SB.aud[p] = { u: u, t: Infinity }; a.src = u; }, function () { a.parentNode.insertAdjacentHTML("beforeend", '<span class="small">ההקלטה לא זמינה</span>'); });
      return;
    }
    if (c && c.t > Date.now()) { a.src = c.u; return; }
    try {
      SB.cli.storage.from("voice").createSignedUrl(p, 3600).then(function (r) {
        if (r && r.data && r.data.signedUrl) { SB.aud[p] = { u: r.data.signedUrl, t: Date.now() + 3000000 }; a.src = r.data.signedUrl; }
        else a.parentNode.insertAdjacentHTML("beforeend", '<span class="small">ההקלטה לא זמינה</span>');
      }, function () {});
    } catch (e) {}
  });
}
function sbDelBind(root, rows, after) {
  [].forEach.call(root.querySelectorAll("[data-sbmdel]"), function (b) {
    b.addEventListener("click", function () {
      if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "למחוק? לחיצה נוספת"; b.classList.add("armed"); setTimeout(function () { if (b.isConnected) { delete b.dataset.armed; b.textContent = "מחיקה"; b.classList.remove("armed"); } }, 4000); return; }
      var id = b.getAttribute("data-sbmdel"), m = (rows || []).filter(function (x) { return x.id === id; })[0];
      b.disabled = true; b.textContent = "מוחק…";
      SB.cli.from("messages").delete().eq("id", id).select("id").then(function (r) {
        if ((r && r.error) || (r && r.data && !r.data.length)) { b.disabled = false; b.textContent = "המחיקה נכשלה"; return; }
        if (m && m.audio) SB.cli.storage.from("voice").remove([m.audio]).then(function () {}, function () {});
        sbMsgPoll(); after(id);
      }, function () { b.disabled = false; b.textContent = "המחיקה נכשלה"; });
    });
  });
}
function sbThreadHTML(rows, adminView, canDel) {
  if (!rows.length) return '<p class="sbm-empty">עוד אין הודעות בשיחה הזו. כותבים למטה ושולחים.</p>';
  var lastDay = "";
  return rows.map(function (m) {
    var mine = adminView ? m.from_admin : !m.from_admin, d = new Date(m.created_at), day = d.toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long" });
    var sep = day !== lastDay ? '<div class="sbm-day"><span>' + esc(day) + '</span></div>' : ""; lastDay = day;
    var who = m.from_admin ? "המנהל" : (adminView ? "המורה" : "");
    var time = d.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
    var del = canDel === true || (canDel === "own" && mine), voice = !!m.audio, txt = m._x ? null : (m._t != null ? m._t : m.body);
    if (voice && m._k && m._v) SB.audK[m.audio] = { k: m._k, mime: m._v.mime };
    var tbox = m._x ? '<div class="sbm-t sbm-x">🔒 הודעה מוצפנת שאי אפשר לפתוח במפתח הנוכחי.</div>' : (txt ? '<div class="sbm-t">' + esc(txt) + '</div>' : '');
    var body = voice && !m._x ? '<div class="sbm-aud"><span class="sbm-mic" aria-hidden="true">🎤</span><audio controls preload="none" data-sbaud="' + esc(m.audio) + '" aria-label="הודעה קולית"></audio>' + (m._v && m._v.dur ? '<span class="sbm-dur">' + Math.floor(m._v.dur / 60) + ':' + ('0' + m._v.dur % 60).slice(-2) + '</span>' : '') + '</div>' + (m._plain && /^🎤/.test(m.body || "") ? '' : tbox) : tbox;
    var lock = m._plain ? ' <span class="sbm-open" title="נשלחה לפני שהופעלה ההצפנה">לא מוצפנת</span>' : ' <span class="sbm-lock" title="מוצפנת מקצה לקצה" aria-label="מוצפנת">🔒</span>';
    return sep + '<div class="sbm ' + (mine ? "sbm-me" : "sbm-they") + '">' + (!mine && who ? '<div class="sbm-who">' + esc(who) + '</div>' : '') + body + '<div class="sbm-f">' + lock + ' ' + esc(time) + (mine ? (m.read_at ? ' <span class="sbm-tick r" title="נקראה">✓✓</span>' : ' <span class="sbm-tick" title="נשלחה">✓</span>') : '') + (del ? ' · <button type="button" class="linkbtn" data-sbmdel="' + esc(m.id) + '">מחיקה</button>' : '') + '</div></div>';
  }).join("");
}
function sbSendBox(id, txId, btnId, noteId, ph) {
  return '<form id="' + id + '" class="sbsend"><button type="button" class="sbtool" id="' + txId + '-emo" aria-label="הוספת אימוג׳י" aria-expanded="false" aria-controls="' + txId + '-emop"><span aria-hidden="true">😊</span></button><label class="vh" for="' + txId + '">' + esc(ph) + '</label><textarea id="' + txId + '" rows="1" maxlength="2000" placeholder="' + esc(ph) + '" required></textarea>' +
    '<button type="button" class="sbtool" id="' + txId + '-mic" aria-label="הקלטת הודעה קולית"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>' +
    '<button class="sbsendbtn" type="submit" id="' + btnId + '" aria-label="שליחה"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M21 3 3 10.5l7 2.5 2.5 7z" fill="currentColor" transform="scale(-1,1) translate(-24,0)"/></svg></button></form>' +
    '<div class="sbemop" id="' + txId + '-emop" role="group" aria-label="בחירת אימוג׳י" hidden>' + SBEMO.map(function (e) { return '<button type="button" data-sbemo="' + e + '" aria-label="' + e + '">' + e + '</button>'; }).join("") + '</div>' +
    '<div class="sbrec" id="' + txId + '-rec" hidden><span class="sbrecdot" aria-hidden="true"></span><span id="' + txId + '-rect" role="timer" aria-live="off">מקליט… 0:00</span><button type="button" class="btn sm quiet" id="' + txId + '-recx">ביטול</button><button type="button" class="btn sm primary" id="' + txId + '-recs">עצירה ושליחה</button></div>' +
    '<p class="small sbsendnote" id="' + noteId + '" role="status"></p>';
}
function sbAutoGrow(id) { var x = $(id); if (!x) return; var f = function () { x.style.height = "auto"; x.style.height = Math.min(x.scrollHeight, 160) + "px"; }; x.addEventListener("input", f); x.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (x.form) x.form.requestSubmit(); } }); }
function sbMsgFetch(ownerId) {
  return sbAll(function () { var q = SB.cli.from("messages").select("id,owner_id,from_admin,sender_id,body,audio,created_at,read_at"); if (ownerId) q = q.eq("owner_id", ownerId); return q.order("created_at", { ascending: true }); });
}
function sbMarkRead(ownerId, fromAdmin) {
  return SB.cli.from("messages").update({ read_at: new Date().toISOString() }).eq("owner_id", ownerId).eq("from_admin", fromAdmin).is("read_at", null).then(function () { sbMsgPoll(); }, function () {});
}
function renderSbMsg() {
  if (!sbMsgOn()) return;
  var m = sbMsgBox();
  m.innerHTML = '<section class="card"><h2>הודעות</h2><p class="small">בודק הצפנה…</p></section>';
  e2eState().then(function (st) {
    if (!sbMsgOn()) return; m = sbMsgBox();
    if (st === "unsupported") { m.innerHTML = '<section class="card"><h2>הודעות</h2><p class="sberr">הדפדפן הזה לא תומך בהצפנה של ההודעות. פותחים את האתר בדפדפן עדכני (Chrome, Safari, Edge או Firefox).</p></section>'; return; }
    if (st !== "ready") { m.innerHTML = '<section class="card"><h2>הודעות</h2>' + e2eGateHTML(st) + '</section>'; e2eGateBind(st, renderSbMsg); return; }
    renderSbMsgReady();
  }, function (e) { m.innerHTML = '<section class="card"><h2>הודעות</h2><p class="sberr">לא הצלחתי לבדוק את ההצפנה. (' + esc((e && e.message) || "") + ')</p></section>'; });
}
function renderSbMsgReady() {
  var m = sbMsgBox();
  m.innerHTML = '<section class="card"><h2>הודעות</h2><p class="small">כאן כותבים למנהל האתר ורואים את תשובותיו. <span class="sbe2e">🔒 ההודעות מוצפנות מקצה לקצה, למען שמירה על פרטיות המשתמשים</span></p><div id="sbthread" class="sbthread sbthread-big" role="log">טוען…</div>' +
    sbSendBox("sbmform", "sbmtx", "sbmgo", "sbmnote", "כתיבת הודעה למנהל…") + '</section>';
  function show() {
    sbMsgFetch(SB.user.id).then(e2eOpenAll).then(function (rows) {
      if (!sbMsgOn()) return;
      var th = $("sbthread"); if (!th) return; th.innerHTML = sbThreadHTML(rows, false, "own"); th.scrollTop = th.scrollHeight;
      sbAudioFill(th); sbDelBind(th, rows, show);
      if (rows.some(function (x) { return x.from_admin && !x.read_at; })) sbMarkRead(SB.user.id, true);
    }, function (e) { var th = $("sbthread"); if (th) th.innerHTML = '<p class="sberr">לא הצלחתי לטעון את ההודעות. בודקים שהרצתם את קובץ ה־SQL המעודכן. (' + esc((e && e.message) || "") + ')</p>'; });
  }
  show();
  sbAutoGrow("sbmtx");
  sbMediaBind("sbmtx", "sbmnote", SB.user.id, false, function () { $("sbmnote").textContent = "ההודעה הקולית נשלחה."; show(); });
  $("sbmform").addEventListener("submit", function (e) {
    e.preventDefault();
    var tx = $("sbmtx").value.trim(); if (!tx) return;
    var btn = $("sbmgo"); btn.disabled = true; $("sbmnote").textContent = "שולח…";
    e2eSealMsg(SB.user.id, { t: tx }).then(function (sl) { return SB.cli.from("messages").insert({ owner_id: SB.user.id, from_admin: false, body: sl.body }); }).then(function (r) {
      btn.disabled = false;
      if (r && r.error) { $("sbmnote").textContent = "השליחה נכשלה: " + (r.error.message || ""); return; }
      $("sbmtx").value = ""; $("sbmnote").textContent = "ההודעה נשלחה."; show();
    }, function (e) { btn.disabled = false; $("sbmnote").textContent = e2eErrText(e); });
  });
}
/* admin: the messages tab */
function sbAdmMsg(A) {
  var host = $("sbtab"); if (!host) return;
  var M = A.m = A.m || { rows: null, sel: null, bc: false, bcOk: false, note: "" };
  if (E2E.st !== "ready" || E2E.uid !== SB.user.id) {
    host.innerHTML = '<section class="card"><p>בודק הצפנה…</p></section>';
    e2eState().then(function (st) {
      if (!(V.view === "sbadmin" && SB.admTab === "msg")) return;
      if (st === "ready") { M.rows = null; sbAdmMsg(A); return; }
      if (st === "unsupported") { host.innerHTML = '<section class="card"><p class="sberr">הדפדפן הזה לא תומך בהצפנה של ההודעות.</p></section>'; return; }
      host.innerHTML = '<section class="card">' + e2eGateHTML(st) + '</section>'; e2eGateBind(st, function () { M.rows = null; sbAdmMsg(A); });
    }, function (e) { host.innerHTML = '<section class="card"><p class="sberr">לא הצלחתי לבדוק את ההצפנה. (' + esc((e && e.message) || "") + ')</p></section>'; });
    return;
  }
  if (!M.rows) {
    host.innerHTML = '<section class="card"><p>טוען הודעות…</p></section>';
    sbMsgFetch(null).then(e2eOpenAll).then(function (rows) { M.rows = rows; if (V.view === "sbadmin" && SB.admTab === "msg") sbAdmMsg(A); }, function (e) { host.innerHTML = '<section class="card"><p class="sberr">לא הצלחתי לטעון את ההודעות. בודקים שהרצתם את קובץ ה־SQL המעודכן. (' + esc((e && e.message) || "") + ')</p></section>'; });
    return;
  }
  var by = {}; M.rows.forEach(function (r) { (by[r.owner_id] = by[r.owner_id] || []).push(r); });
  var admId = SB.user.id;
  var list = A.users.filter(function (u) { return u.id !== admId; }).map(function (u) {
    var L = by[u.id] || [], last = L.length ? L[L.length - 1].created_at : "", un = L.filter(function (x) { return !x.from_admin && !x.read_at; }).length;
    return { u: u, L: L, last: last, un: un };
  }).sort(function (a, b) { return (b.un - a.un) || String(b.last).localeCompare(String(a.last)) || String(a.u.email).localeCompare(String(b.u.email)); });
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">הודעות</h2><p class="small">שיחה עם כל מורה, והודעה אחת לכל המורים. <span class="sbe2e">🔒 ההודעות מוצפנות מקצה לקצה, למען שמירה על פרטיות המשתמשים</span></p></div><div class="nav-row"><button class="btn sm" id="sbmref">רענון</button><button class="btn sm primary" id="sbmbc">' + (M.bc ? "סגירה" : "הודעה לכולם") + '</button></div></div>';
  if (M.bc) h += '<form id="sbbcf" class="sbmform"><label class="field"><span>הודעה לכל המורים (' + list.length + ' חשבונות)</span><textarea id="sbbctx" rows="3" maxlength="2000" required></textarea></label><div class="nav-row"><button class="btn primary" type="submit" id="sbbcgo">שליחה לכולם</button><span class="small" id="sbbcn" role="status">' + esc(M.note || "") + '</span></div></form>';
  h += '</section><section class="sbmgrid"><div class="card sbmlist"><div class="sbmrows">' + (list.length ? list.map(function (x) {
    return '<button class="sbmrow' + (M.sel === x.u.id ? " on" : "") + '" data-sbmo="' + esc(x.u.id) + '"><span><b>' + esc(x.u.full_name || x.u.email) + '</b><span class="small" dir="ltr"> ' + esc(x.u.email) + '</span></span>' + (x.un ? '<span class="mbadge">' + x.un + '</span>' : (x.L.length ? '<span class="small">' + x.L.length + '</span>' : '')) + '</button>';
  }).join("") : '<p class="small">אין חשבונות נוספים.</p>') + '</div></div><div class="card sbmthread">';
  var sel = list.filter(function (x) { return x.u.id === M.sel; })[0];
  if (!sel) h += '<p class="small">בוחרים מורה מהרשימה כדי לראות את השיחה ולענות.</p>';
  else h += '<h3 style="margin-top:0">' + esc(sel.u.full_name || sel.u.email) + '</h3><div class="sbthread" id="sbathread">' + sbThreadHTML(sel.L, true, true) + '</div>' + sbSendBox("sbrf", "sbrtx", "sbrgo", "sbrn", "כתיבת תשובה…");
  h += '</div></section>';
  host.innerHTML = h;
  var th = $("sbathread"); if (th) th.scrollTop = th.scrollHeight;
  $("sbmref").addEventListener("click", function () { M.rows = null; sbAdmMsg(A); sbMsgPoll(); });
  $("sbmbc").addEventListener("click", function () { M.bc = !M.bc; M.note = ""; sbAdmMsg(A); });
  each("[data-sbmo]", function (b) { b.addEventListener("click", function () {
    M.sel = b.getAttribute("data-sbmo");
    var unread = (by[M.sel] || []).some(function (x) { return !x.from_admin && !x.read_at; });
    if (unread) { (by[M.sel] || []).forEach(function (x) { if (!x.from_admin) x.read_at = x.read_at || new Date().toISOString(); }); sbMarkRead(M.sel, false); }
    sbAdmMsg(A);
  }); });
  if (th) { sbAudioFill(th); sbDelBind(th, M.rows, function (id) { M.rows = M.rows.filter(function (x) { return x.id !== id; }); sbAdmMsg(A); }); }
  sbAutoGrow("sbrtx");
  if (M.sel) sbMediaBind("sbrtx", "sbrn", M.sel, true, function () { M.rows = null; sbAdmMsg(A); });
  if ($("sbrf")) $("sbrf").addEventListener("submit", function (e) {
    e.preventDefault(); var tx = $("sbrtx").value.trim(); if (!tx) return;
    var btn = $("sbrgo"); btn.disabled = true; $("sbrn").textContent = "שולח…";
    e2eSealMsg(M.sel, { t: tx }).then(function (sl) { return SB.cli.from("messages").insert({ owner_id: M.sel, from_admin: true, sender_id: SB.user.id, body: sl.body }); }).then(function (r) {
      btn.disabled = false; if (r && r.error) { $("sbrn").textContent = "השליחה נכשלה: " + (r.error.message || ""); return; }
      M.rows = null; sbAdmMsg(A);
    }, function (e) { btn.disabled = false; $("sbrn").textContent = e2eErrText(e); });
  });
  if ($("sbbcf")) $("sbbcf").addEventListener("submit", function (e) {
    e.preventDefault(); var tx = $("sbbctx").value.trim(); if (!tx) return;
    var btn = $("sbbcgo"); btn.disabled = true; $("sbbcn").textContent = "שולח…";
    var skipped = 0;
    Promise.all(list.map(function (x) { return e2eSealMsg(x.u.id, { t: tx }).then(function (sl) { return { owner_id: x.u.id, from_admin: true, sender_id: SB.user.id, body: sl.body }; }, function () { skipped++; return null; }); })).then(function (all) {
      var rows = all.filter(Boolean), chain = Promise.resolve();
      for (var i = 0; i < rows.length; i += 100) (function (part) { chain = chain.then(function () { return SB.cli.from("messages").insert(part).then(function (r) { if (r && r.error) throw r.error; }); }); })(rows.slice(i, i + 100));
      return chain.then(function () { M.note = "נשלחה מוצפנת ל־" + rows.length + " חשבונות." + (skipped ? " " + skipped + " מורים עוד לא הפעילו הצפנה, ולכן לא קיבלו אותה." : ""); M.bc = false; M.rows = null; sbAdmMsg(A); });
    }).then(null, function (er) { btn.disabled = false; $("sbbcn").textContent = "השליחה נכשלה: " + ((er && er.message) || ""); });
  });
}

/* ---------- 3. invitations: addresses plus a ready message with the link ---------- */
var SBINV = { su: "שמחים שבחרתם בנו! הקישור שלך לסולמאות", body: "שלום {שם},\n\nשמחים שבחרתם בנו! ברוכים הבאים לסולמאות, התוכנה שעולים בה שלב אחר שלב בקריאה ובכתיבה.\n\nמצפות לכם שעות של הנאה ולמידה: סיפורים מרתקים, משחקים צבעוניים, סרטים ודפי עבודה שמותאמים בדיוק לרמה שלכם.\n\nהקישור לתוכנה:\n{קישור}\n\nבהצלחה ובהנאה!\nיצחק זלוטניק\nהוראה מותאמת לחינוך המיוחד\n053-7338267 · " + (window.SB_CFG ? SB_CFG.admin : "") };
function sbAppLink() { return location.origin + location.pathname; }
function sbInvTpl() { var t = {}; try { t = JSON.parse(lsGet("sb_invtpl") || "{}") || {}; } catch (e) {} return { su: t.su || SBINV.su, body: t.body || SBINV.body }; }
function sbInvMsg(r) {
  var t = sbInvTpl(), nm = (r.name || "").trim();
  return { su: t.su, body: t.body.replace(/\{שם\}/g, nm).replace(/שלום ,/g, "שלום,").replace(/\{קישור\}/g, sbAppLink()) };
}
function sbParseInv(txt) {
  var out = [], seen = {};
  String(txt || "").split(/\r?\n|;/).forEach(function (line) {
    var rx = /[^\s@,<>()"']+@[^\s@,<>()"']+\.[^\s@,<>()"']+/g, ms = line.match(rx);
    if (!ms) return;
    var nm = line.replace(rx, " ").replace(/[<>(),"']/g, " ").replace(/\s+/g, " ").trim();
    ms.forEach(function (em, i) { var k = em.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push({ email: em, name: ms.length === 1 ? nm : "" }); });
  });
  return out;
}
function sbAdmInv(A) {
  var host = $("sbtab"); if (!host) return;
  var I = A.inv = A.inv || { rows: null, note: "", edit: false };
  if (!I.rows) {
    host.innerHTML = '<section class="card"><p>טוען…</p></section>';
    sbAll(function () { return SB.cli.from("invites").select("id,email,name,sent_at,created_at").order("created_at", { ascending: true }); }).then(function (rows) { I.rows = rows; if (V.view === "sbadmin" && SB.admTab === "inv") sbAdmInv(A); }, function (e) { host.innerHTML = '<section class="card"><p class="sberr">לא הצלחתי לטעון את ההזמנות. בודקים שהרצתם את קובץ ה־SQL המעודכן. (' + esc((e && e.message) || "") + ')</p></section>'; });
    return;
  }
  var t = sbInvTpl(), notSent = I.rows.filter(function (r) { return !r.sent_at; });
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">הזמנות</h2><p class="small">מוסיפים כתובות מייל, ולכל כתובת מקבלים נוסח מוכן עם הקישור לאתר. ׳פתיחה ב־Gmail׳ או ׳וואטסאפ׳ פותחים הודעה מוכנה, ואתם רק לוחצים שליחה. אפשר גם לשלוח הזמנה בוואטסאפ למי שאין לו כתובת ברשימה.</p></div><div class="nav-row"><button class="btn sm sbwa" id="sbivwa">' + IC_WA + 'הזמנה בוואטסאפ</button><button class="btn sm" id="sbivt">' + (I.edit ? "סגירת הנוסח" : "עריכת הנוסח") + '</button></div></div>';
  if (I.edit) h += '<div class="sbmform"><label class="field"><span>נושא</span><input id="sbivsu" value="' + esc(t.su) + '"></label><label class="field"><span>הנוסח. ׳{שם}׳ יוחלף בשם, ׳{קישור}׳ בקישור לאתר</span><textarea id="sbivbd" rows="9" class="wta">' + esc(t.body) + '</textarea></label><div class="nav-row"><button class="btn primary sm" id="sbivsv">שמירת הנוסח</button><button class="btn sm quiet" id="sbivrs">חזרה לנוסח המקורי</button></div></div>';
  h += '<form id="sbinvf" class="sbmform"><label class="field"><span>כתובות להוספה (אחת בכל שורה, אפשר לכתוב שם לפני הכתובת)</span><textarea id="sbinvtx" rows="3" placeholder="רחל כהן rachel@example.com"></textarea></label><div class="nav-row"><button class="btn primary" type="submit" id="sbinvgo">הוספה לרשימה</button><span class="small" id="sbinvn" role="status">' + esc(I.note || "") + '</span></div></form><div id="sbivwap"></div></section>';
  h += '<section class="card"><div class="adm-tools"><b>' + I.rows.length + ' כתובות · ' + notSent.length + ' עוד לא נשלח</b><div class="nav-row"><button class="btn sm" id="sbinvcp"' + (notSent.length ? "" : " disabled") + '>העתקת כתובות שלא נשלחו</button><span class="small" id="sbcp" role="status"></span></div></div>';
  h += I.rows.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>אימייל</th><th>מצב</th><th></th></tr></thead><tbody>' + I.rows.map(function (r) {
    var m = sbInvMsg(r);
    return '<tr><td>' + esc(r.name || "—") + '</td><td dir="ltr">' + esc(r.email) + '</td><td>' + (r.sent_at ? 'נשלח ' + esc(new Date(r.sent_at).toLocaleDateString("he-IL")) : 'לא נשלח') + '</td><td><a class="btn sm' + (r.sent_at ? " quiet" : " primary") + '" target="_blank" rel="noopener" data-sbivs="' + esc(r.id) + '" href="' + esc(gmailUrl(r.email, m.su, m.body, SB_CFG.admin)) + '">' + (r.sent_at ? "שליחה שוב ב־Gmail" : "פתיחה ב־Gmail") + '</a> <button class="btn sm quiet sbwa" data-sbivw="' + esc(r.id) + '">' + IC_WA + 'וואטסאפ</button> <button class="btn sm quiet" data-sbivc="' + esc(r.id) + '">העתקת נוסח</button> <button class="btn sm quiet" data-sbivt="' + esc(r.id) + '">' + (r.sent_at ? "סימון כלא נשלח" : "סימון כנשלח") + '</button> <button class="btn sm quiet" data-sbivd="' + esc(r.id) + '">מחיקה</button></td></tr>';
  }).join("") + '</tbody></table></div>' : '<p class="small">עוד לא נוספו כתובות.</p>';
  h += '</section>';
  host.innerHTML = h;
  function byId(id) { return I.rows.filter(function (r) { return r.id === id; })[0]; }
  function upd(id, o) { return SB.cli.from("invites").update(o).eq("id", id).then(function (r) { if (r && r.error) throw r.error; var x = byId(id); if (x) Object.assign(x, o); }); }
  $("sbivt").addEventListener("click", function () { I.edit = !I.edit; sbAdmInv(A); });
  if ($("sbivsv")) {
    $("sbivsv").addEventListener("click", function () { lsSet("sb_invtpl", JSON.stringify({ su: $("sbivsu").value.trim() || SBINV.su, body: $("sbivbd").value.trim() || SBINV.body })); I.edit = false; I.note = "הנוסח נשמר."; sbAdmInv(A); });
    $("sbivrs").addEventListener("click", function () { lsSet("sb_invtpl", "{}"); I.edit = false; I.note = "חזר הנוסח המקורי."; sbAdmInv(A); });
  }
  $("sbinvf").addEventListener("submit", function (e) {
    e.preventDefault();
    var found = sbParseInv($("sbinvtx").value), have = {}; I.rows.forEach(function (r) { have[r.email.toLowerCase()] = 1; });
    var fresh = found.filter(function (x) { return !have[x.email.toLowerCase()]; });
    if (!found.length) { $("sbinvn").textContent = "לא נמצאו כתובות מייל בטקסט."; return; }
    if (!fresh.length) { $("sbinvn").textContent = "כל הכתובות כבר ברשימה."; return; }
    var btn = $("sbinvgo"); btn.disabled = true; $("sbinvn").textContent = "מוסיף…";
    SB.cli.from("invites").insert(fresh.map(function (x) { return { email: x.email, name: x.name }; })).then(function (r) {
      btn.disabled = false; if (r && r.error) { $("sbinvn").textContent = "ההוספה נכשלה: " + (r.error.message || ""); return; }
      I.rows = null; I.note = "נוספו " + fresh.length + " כתובות" + (found.length > fresh.length ? " (" + (found.length - fresh.length) + " כבר היו ברשימה)" : "") + "."; sbAdmInv(A);
    }, function () { btn.disabled = false; $("sbinvn").textContent = "ההוספה נכשלה."; });
  });
  $("sbinvcp").addEventListener("click", function () { copyText(notSent.map(function (r) { return r.email; }).join(", "), $("sbcp")); var c = $("sbcp"); if (c) c.textContent = "הכתובות הועתקו."; });
  each("[data-sbivs]", function (a) { a.addEventListener("click", function () { var id = a.getAttribute("data-sbivs"), r = byId(id); if (r && !r.sent_at) setTimeout(function () { upd(id, { sent_at: new Date().toISOString() }).then(function () { if (SB.admTab === "inv") sbAdmInv(A); }, function () {}); }, 600); }); });
  $("sbivwa").addEventListener("click", function () { sbWaPanel($("sbivwap"), { title: "הזמנה לסולמאות בוואטסאפ", text: sbInvMsg({ name: "" }).body }); });
  each("[data-sbivw]", function (b) { b.addEventListener("click", function () {
    var id = b.getAttribute("data-sbivw"), r = byId(id); if (!r) return;
    sbWaPanel($("sbivwap"), { title: "הזמנה בוואטסאפ ל־" + (r.name || r.email), text: sbInvMsg(r).body, onSent: function () { if (!r.sent_at) setTimeout(function () { upd(id, { sent_at: new Date().toISOString() }).then(function () { if (SB.admTab === "inv") sbAdmInv(A); }, function () {}); }, 1200); } });
  }); });
  each("[data-sbivc]", function (b) { b.addEventListener("click", function () { var r = byId(b.getAttribute("data-sbivc")); if (r) { var m = sbInvMsg(r); copyText(m.body, $("sbcp")); var c = $("sbcp"); if (c) c.textContent = "הנוסח הועתק."; } }); });
  each("[data-sbivt]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-sbivt"), r = byId(id); if (!r) return; upd(id, { sent_at: r.sent_at ? null : new Date().toISOString() }).then(function () { sbAdmInv(A); }, function () {}); }); });
  each("[data-sbivd]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-sbivd"); SB.cli.from("invites").delete().eq("id", id).then(function (r) { if (r && r.error) return; I.rows = I.rows.filter(function (x) { return x.id !== id; }); sbAdmInv(A); }); }); });
}

/* ---------- the association's logo shows only inside an account, never on public screens ---------- */
var SB_ORGLOGO = orgLogo;
orgLogo = function (c) { return SB.on ? SB_ORGLOGO(c) : ""; };
function sbFootLogos() {
  var sf = document.getElementById("sitefoot");
  if (sf && !document.getElementById("sflegal")) { var p = document.createElement("p"); p.id = "sflegal"; p.className = "sf-legal"; p.innerHTML = '<button class="linkbtn sffb" data-sbfb="1">פניות, הארות והערות</button> · <a href="terms.html">תקנון שימוש</a> · <a href="privacy.html">מדיניות פרטיות</a> · <a href="accessibility.html">הצהרת נגישות</a>'; sf.appendChild(p); }
  var f = document.querySelector("#sitefoot .sf-logos"); if (!f) return;
  if (f._img === undefined) f._img = f.querySelector('img[alt="סולם"]') || null;
  if (!f._img) return;
  if (!SB.on) { if (f._img.parentNode) f._img.remove(); }
  else if (!f._img.parentNode) f.appendChild(f._img);
}

/* ---------- 4. feedback: anyone leaves a note and a 1–5 smiley rating; only the admin reads them ---------- */
var SBFB_L = ["", "מאוכזב מאוד", "מאוכזב", "בסדר", "מרוצה", "מאושר"];
var SBFB_C = ["", "#e5484d", "#f76b15", "#f2b705", "#7ac943", "#2a9d4b"];
function sbFace(n, sz) {
  var mouth = ["", "M11 25 Q18 17 25 25", "M12 24 Q18 20.5 24 24", "M12 23 L24 23", "M12 21 Q18 26.5 24 21", "M10.5 20 Q18 30 25.5 20 Z"][n];
  return '<svg class="sbface" width="' + (sz || 40) + '" height="' + (sz || 40) + '" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.5" fill="' + SBFB_C[n] + '"/><circle cx="12.5" cy="14" r="2.3" fill="#2b2250"/><circle cx="23.5" cy="14" r="2.3" fill="#2b2250"/><path d="' + mouth + '" stroke="#2b2250" stroke-width="2.4" stroke-linecap="round" fill="' + (n === 5 ? "#fff" : "none") + '"/></svg>';
}
var SBFB = { sent: false, rating: 0 };
function sbFbOpen() { SBFB = { sent: false, rating: 0 }; go("sbfb"); window.scrollTo(0, 0); }
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-sbfb]"); if (b) { e.preventDefault(); sbFbOpen(); } });
function renderSbFb() {
  var m = $("main"), u = SB.on && SB.user ? SB.user : null;
  var back = '<div class="nav-row"><button class="btn quiet" id="sbfbback">‹ חזרה</button></div>';
  if (SBFB.sent) {
    m.innerHTML = '<section class="card sbfb"><h1>תודה רבה!</h1><p>הפנייה התקבלה ותגיע ישירות למנהל האתר. אם השארת מייל או טלפון, נחזור אליך במידת הצורך.</p>' + back + '</section>';
  } else {
    var nm = u ? sbName() : "";
    m.innerHTML = '<section class="card sbfb"><h1>פניות, הארות והערות</h1><p class="small">נשמח לשמוע מה דעתך על סולמאות, מה אפשר לשפר, ואם משהו לא עבד. שדות המסומנים ב־* הם שדות חובה.</p>' +
      '<form id="sbfbf" novalidate>' +
      '<fieldset class="sbrate"><legend>איך הייתה החוויה שלך?</legend><div class="sbfaces" role="radiogroup" aria-label="דירוג מ־1 עד 5">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="sbfacebtn' + (SBFB.rating === n ? " on" : "") + '" role="radio" aria-checked="' + (SBFB.rating === n) + '" aria-label="' + n + ' מתוך 5: ' + SBFB_L[n] + '" data-rate="' + n + '">' + sbFace(n, 46) + '<span>' + SBFB_L[n] + '</span></button>'; }).join("") +
      '</div></fieldset>' +
      '<div class="sbfbgrid"><label class="field"><span>שם *</span><input id="fbn" autocomplete="name" maxlength="120" value="' + esc(nm) + '"></label>' +
      '<label class="field"><span>תפקיד *</span><input id="fbr" list="fbroles" maxlength="120" placeholder="למשל: מורה, הורה, מטפל"><datalist id="fbroles"><option value="מורה"><option value="מורה לחינוך מיוחד"><option value="הורה"><option value="מטפל/ת"><option value="קלינאי/ת תקשורת"><option value="תלמיד/ה"><option value="מנהל/ת בית ספר"></datalist></label>' +
      '<label class="field"><span>אימייל (לא חובה)</span><input id="fbe" type="email" dir="ltr" autocomplete="email" maxlength="200" value="' + esc(u ? (u.email || "") : "") + '"></label>' +
      '<label class="field"><span>טלפון (לא חובה)</span><input id="fbp" type="tel" dir="ltr" autocomplete="tel" maxlength="40"></label></div>' +
      '<label class="field"><span>הפנייה, ההארה או ההערה</span><textarea id="fbt" rows="5" maxlength="4000"></textarea></label>' +
      '<p class="sbmsg" id="fbmsg" role="status"></p>' +
      '<div class="nav-row"><button class="btn primary lg" type="submit" id="fbgo">שליחה</button><button class="btn quiet" type="button" id="sbfbback">‹ חזרה</button></div>' +
      '<p class="small">הפרטים נשמרים לפי <a href="privacy.html" target="_blank" rel="noopener">מדיניות הפרטיות</a>, ורק מנהל האתר רואה אותם.</p></form></section>';
    each("[data-rate]", function (b) { b.addEventListener("click", function () { var n = +b.getAttribute("data-rate"); SBFB.rating = SBFB.rating === n ? 0 : n; if ($("fbmsg")) $("fbmsg").textContent = ""; each("[data-rate]", function (x) { var on = +x.getAttribute("data-rate") === SBFB.rating; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); }); }); });
    $("sbfbf").addEventListener("submit", function (e) {
      e.preventDefault();
      var o = { name: $("fbn").value.trim(), role: $("fbr").value.trim(), email: $("fbe").value.trim() || null, phone: $("fbp").value.trim() || null, rating: SBFB.rating || null, body: $("fbt").value.trim() };
      function bad(t) { $("fbmsg").innerHTML = '<span class="sberr">' + esc(t) + '</span>'; }
      if (!o.name) return bad("כותבים שם.");
      if (!o.role) return bad("כותבים תפקיד.");
      if (o.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) return bad("כתובת המייל לא תקינה.");
      if (o.phone && !/^[0-9+\-\s()]{7,20}$/.test(o.phone)) return bad("מספר הטלפון לא תקין.");
      if (!o.rating && !o.body) return bad("בוחרים דירוג או כותבים פנייה.");
      if (u) o.user_id = u.id;
      var btn = $("fbgo"); btn.disabled = true; $("fbmsg").textContent = "שולח…";
      var cli = SB.cli || (window.supabase && SB_CFG && window.supabase.createClient(SB_CFG.url, SB_CFG.anon));
      if (!cli) { btn.disabled = false; return bad("אין חיבור לשרת כרגע. נסו שוב מאוחר יותר."); }
      cli.from("feedback").insert(o).then(function (r) {
        btn.disabled = false;
        if (r && r.error) return bad("השליחה נכשלה: " + (r.error.message || ""));
        SBFB.sent = true; renderSbFb(); window.scrollTo(0, 0);
      }, function () { btn.disabled = false; bad("השליחה נכשלה. בודקים את החיבור לאינטרנט ומנסים שוב."); });
    });
  }
  each("#sbfbback", function (b) { b.addEventListener("click", function () { if (NAVH && NAVH.length) goBack(); else go(SB.on ? "role" : "sbauth"); }); });
}
function sbFbBadge(n) { SB.fbNew = n || 0; var b = $("sbfbb"); if (b) { b.textContent = SB.fbNew || ""; b.hidden = !SB.fbNew; } }
function sbAdmFb(A) {
  var host = $("sbtab"); if (!host) return;
  var F = A.fb = A.fb || { rows: null, show: "all", del: null };
  if (!F.rows) {
    host.innerHTML = '<section class="card"><p>טוען פניות…</p></section>';
    sbAll(function () { return SB.cli.from("feedback").select("id,created_at,name,role,email,phone,rating,body,handled_at,user_id").order("created_at", { ascending: false }); }).then(function (rows) { F.rows = rows; sbFbBadge(rows.filter(function (r) { return !r.handled_at; }).length); if (V.view === "sbadmin" && SB.admTab === "fb") sbAdmFb(A); }, function (e) { host.innerHTML = '<section class="card"><p class="sberr">לא הצלחתי לטעון את הפניות. (' + esc((e && e.message) || "") + ')</p></section>'; });
    return;
  }
  var R = F.rows, rated = R.filter(function (r) { return r.rating; }), avgR = rated.length ? rated.reduce(function (s, r) { return s + r.rating; }, 0) / rated.length : 0;
  var cnt = [0, 0, 0, 0, 0, 0]; rated.forEach(function (r) { cnt[r.rating]++; });
  var mx = Math.max.apply(null, cnt.slice(1).concat([1]));
  var newN = R.filter(function (r) { return !r.handled_at; }).length;
  var h = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">פניות ודירוגים</h2><p class="small">' + R.length + ' פניות · ' + newN + ' חדשות</p></div><div class="nav-row"><button class="btn sm" id="fbref">רענון</button><button class="btn sm" id="fbcsv">' + IC.save + 'ייצוא לאקסל</button><span class="small" id="fbcp" role="status"></span></div></div>';
  h += '<div class="sbfbsum"><div class="sbfbavg">' + (rated.length ? sbFace(Math.round(avgR), 64) + '<div><b>' + avgR.toFixed(1) + '</b><span class="small"> מתוך 5</span><div class="small">ממוצע של ' + rated.length + ' דירוגים</div></div>' : '<p class="small">עוד אין דירוגים.</p>') + '</div>';
  h += '<div class="sbfbbars">' + [5, 4, 3, 2, 1].map(function (n) { return '<div class="sbfbbar" title="' + SBFB_L[n] + ': ' + cnt[n] + '">' + sbFace(n, 24) + '<span class="sbfbtrack"><span style="width:' + Math.round(cnt[n] / mx * 100) + '%;background:' + SBFB_C[n] + '"></span></span><b>' + cnt[n] + '</b></div>'; }).join("") + '</div></div></section>';
  h += '<section class="card"><div class="nav-row sbfbfilter"><button class="btn sm' + (F.show === "all" ? " primary" : "") + '" data-fbshow="all">הכול</button><button class="btn sm' + (F.show === "new" ? " primary" : "") + '" data-fbshow="new">חדשות (' + newN + ')</button><button class="btn sm' + (F.show === "done" ? " primary" : "") + '" data-fbshow="done">טופלו</button></div>';
  var L = R.filter(function (r) { return F.show === "all" || (F.show === "new" ? !r.handled_at : !!r.handled_at); });
  h += L.length ? '<div class="sbfblist">' + L.map(function (r) {
    return '<div class="sbfbitem' + (r.handled_at ? " done" : "") + '"><div class="sbfbhead"><b>' + esc(r.name) + '</b> · ' + esc(r.role) + (r.handled_at ? ' <span class="sbfbtag">טופל</span>' : ' <span class="sbfbtag new">חדש</span>') + '</div>' +
      '<div class="sbm sbm-they sbfbbub">' + (r.rating ? '<div class="sbfbrate">' + sbFace(r.rating, 30) + '<span>' + SBFB_L[r.rating] + ' · ' + r.rating + '/5</span></div>' : '') + (r.body ? '<div class="sbm-t">' + esc(r.body) + '</div>' : '') +
      '<div class="sbm-f">' + esc(sbWhen(r.created_at)) + (r.email ? ' · <span dir="ltr">' + esc(r.email) + '</span>' : '') + (r.phone ? ' · <span dir="ltr">' + esc(r.phone) + '</span>' : '') + (r.user_id ? ' · משתמש רשום' : '') + '</div></div>' +
      '<div class="nav-row sbfbact">' + '<button class="btn sm' + (r.handled_at ? " quiet" : " primary") + '" data-fbdone="' + esc(r.id) + '">' + (r.handled_at ? "החזרה לחדש" : "סימון כטופל") + '</button>' + (r.email ? '<a class="btn sm quiet" target="_blank" rel="noopener" href="' + esc(gmailUrl(r.email, "תודה על פנייתך לסולמאות", "שלום " + r.name + ",\n\n", SB_CFG.admin)) + '">מענה במייל</a>' : '') + (F.del === r.id ? '<button class="btn sm" data-fbdel2="' + esc(r.id) + '">למחוק לצמיתות?</button><button class="btn sm quiet" data-fbdel0="1">ביטול</button>' : '<button class="btn sm quiet" data-fbdel="' + esc(r.id) + '">מחיקה</button>') + '</div></div>';
  }).join("") + '</div>' : '<p class="small">אין פניות להצגה.</p>';
  h += '</section>';
  host.innerHTML = h;
  function upd(id, o) { return SB.cli.from("feedback").update(o).eq("id", id).then(function (r) { if (r && r.error) throw r.error; R.forEach(function (x) { if (x.id === id) Object.assign(x, o); }); sbFbBadge(R.filter(function (x) { return !x.handled_at; }).length); }); }
  $("fbref").addEventListener("click", function () { F.rows = null; sbAdmFb(A); });
  each("[data-fbshow]", function (b) { b.addEventListener("click", function () { F.show = b.getAttribute("data-fbshow"); sbAdmFb(A); }); });
  each("[data-fbdone]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-fbdone"), r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return; upd(id, { handled_at: r.handled_at ? null : new Date().toISOString() }).then(function () { sbAdmFb(A); }, function () {}); }); });
  each("[data-fbdel]", function (b) { b.addEventListener("click", function () { F.del = b.getAttribute("data-fbdel"); sbAdmFb(A); }); });
  each("[data-fbdel0]", function (b) { b.addEventListener("click", function () { F.del = null; sbAdmFb(A); }); });
  each("[data-fbdel2]", function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-fbdel2"); SB.cli.from("feedback").delete().eq("id", id).then(function (r) { if (r && r.error) return; F.rows = R.filter(function (x) { return x.id !== id; }); F.del = null; sbFbBadge(F.rows.filter(function (x) { return !x.handled_at; }).length); sbAdmFb(A); }); }); });
  $("fbcsv").addEventListener("click", function () {
    var qq = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var rows = [["תאריך", "שם", "תפקיד", "אימייל", "טלפון", "דירוג", "פנייה", "טופל"]].concat(R.map(function (r) { return [new Date(r.created_at).toLocaleString("he-IL"), r.name, r.role, r.email, r.phone, r.rating || "", r.body, r.handled_at ? "כן" : "לא"]; }));
    saveFile("סולמאות-פניות-" + new Date().toISOString().slice(0, 10) + ".csv", "﻿" + rows.map(function (r) { return r.map(qq).join(","); }).join("\r\n"));
  });
}

/* ---------- 5. usage statistics: which screens are opened (no IP address), read only by the admin ---------- */
var SBU = { q: [], t: null, sid: null, last: "" };
var SBV = { sbauth: "מסך כניסה והרשמה", role: "בחירת תפקיד", tdash: "לוח המורה", slogin: "כניסת תלמיד", picker: "בחירת סולם", intro: "מסך פתיחה", home: "מסך הבית",
  library: "ספריית הסיפורים", read: "קריאת סיפור", ask: "שאלות הבנה", sum: "סיכום סיפור", games: "משחקים", gplay: "משחק", films: "סרטונים",
  worksheets: "דפי עבודה", wsdo: "מילוי דף עבודה", wpick: "בחירת תרגיל כתיבה", wdo: "תרגיל כתיבה", wsum: "סיכום כתיבה", stats: "דוח קריאה", wstats: "דוח כתיבה",
  add: "הוספת לומד", cm: "תוכן מותאם", sbadmin: "לוח ניהול", sbmsg: "הודעות", sbfb: "פניות והערות" };
function sbSid() {
  if (SBU.sid) return SBU.sid;
  try { SBU.sid = sessionStorage.getItem("sb_sid"); } catch (e) {}
  if (!SBU.sid) { SBU.sid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4); try { sessionStorage.setItem("sb_sid", SBU.sid); } catch (e) {} }
  return SBU.sid;
}
function sbDev() { var ua = navigator.userAgent || ""; if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "t"; return /Mobi|iPhone|Android/i.test(ua) ? "m" : "d"; }
function sbTrack(view) {
  if (!SB.cli || SB.ro || !view || view === "load") return;
  var d = null;
  try { if (view === "gplay" && GM && GAMES[GM.id]) d = GAMES[GM.id].n; else if ((view === "read" || view === "ask" || view === "sum") && G && STORY[G.sid]) d = ST.indexOf(STORY[G.sid]) >= 0 ? STORY[G.sid].title : "קטע אישי"; } catch (e) {}
  var key = view + "|" + (d || "") + "|" + (SB.on ? 1 : 0); if (key === SBU.last) return; SBU.last = key;
  var r = { sid: sbSid(), view: view, detail: d, dev: sbDev(), role: ROLE || (SB.on ? "account" : "guest") };
  if (SB.on && SB.user) r.user_id = SB.user.id;
  SBU.q.push(r); clearTimeout(SBU.t); SBU.t = setTimeout(sbTrackFlush, 4000);
}
function sbTrackFlush() {
  clearTimeout(SBU.t); if (!SBU.q.length || !SB.cli) return Promise.resolve();
  var part = SBU.q.splice(0, 50);
  return SB.cli.from("usage_events").insert(part).then(function () { if (SBU.q.length) SBU.t = setTimeout(sbTrackFlush, 1000); }, function () {});
}
window.addEventListener("pagehide", sbTrackFlush);
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sbTrackFlush(); });

var SBUA = { days: 30, mine: false, rows: null, since: 0, err: "" };
function sbUseLoad(A) {
  var U = SBUA; U.rows = null; U.err = ""; U.since = U.days ? Date.now() - U.days * 864e5 : 0;
  var since = new Date(U.since || 0).toISOString();
  sbAll(function () { return SB.cli.from("usage_events").select("at,user_id,sid,view,detail,dev,role").gte("at", since).order("at", { ascending: true }); })
    .then(function (rows) { U.rows = rows; if (V.view === "sbadmin" && SB.admTab === "use") sbAdmUse(A); }, function (e) { U.err = (e && e.message) || "שגיאה"; if (V.view === "sbadmin" && SB.admTab === "use") sbAdmUse(A); });
}
function sbUseStats(A) {
  var U = SBUA, admId = SB.user && SB.user.id, R = (U.rows || []).filter(function (r) { return U.mine || r.user_id !== admId; });
  var S = { ev: R.length, ses: {}, users: {}, guestSes: 0, sec: {}, games: {}, stories: {}, hours: [], wd: [0, 0, 0, 0, 0, 0, 0], dev: { m: 0, t: 0, d: 0 }, days: {}, acc: {} };
  for (var i = 0; i < 24; i++) S.hours.push(0);
  R.forEach(function (r) {
    var t = new Date(r.at).getTime(), s = S.ses[r.sid] = S.ses[r.sid] || { a: t, b: t, u: null, dev: r.dev, n: 0 };
    s.a = Math.min(s.a, t); s.b = Math.max(s.b, t); s.n++; if (r.user_id) s.u = r.user_id;
    if (r.user_id) { var a = S.acc[r.user_id] = S.acc[r.user_id] || { ses: {}, ev: 0, last: 0 }; a.ses[r.sid] = 1; a.ev++; a.last = Math.max(a.last, t); S.users[r.user_id] = 1; }
    var k = SBV[r.view] || r.view, x = S.sec[k] = S.sec[k] || { n: 0, s: {} }; x.n++; x.s[r.sid] = 1;
    if (r.view === "gplay" && r.detail) S.games[r.detail] = (S.games[r.detail] || 0) + 1;
    if (r.view === "read" && r.detail) S.stories[r.detail] = (S.stories[r.detail] || 0) + 1;
  });
  var sids = Object.keys(S.ses), dur = [];
  sids.forEach(function (id) {
    var s = S.ses[id], d0 = new Date(s.a); if (!s.u) S.guestSes++;
    S.hours[d0.getHours()]++; S.wd[d0.getDay()]++; if (S.dev[s.dev] !== undefined) S.dev[s.dev]++;
    var dk = d0.getFullYear() + "-" + ("0" + (d0.getMonth() + 1)).slice(-2) + "-" + ("0" + d0.getDate()).slice(-2); S.days[dk] = (S.days[dk] || 0) + 1;
    if (s.n > 1) dur.push(Math.min(s.b - s.a, 3 * 36e5));
  });
  S.sesN = sids.length; S.userN = Object.keys(S.users).length; S.avgMin = dur.length ? dur.reduce(function (a, b) { return a + b; }, 0) / dur.length / 6e4 : -1;
  S.newAcc = A.users.filter(function (u) { return u.created_at && new Date(u.created_at).getTime() >= U.since; }).length;
  var L = { reads: 0, games: 0, writes: 0, ws: 0, active: 0 };
  A.learners.forEach(function (x) { var on = false; ["reads", "games", "writes", "ws"].forEach(function (f) { (x.p[f] || []).forEach(function (e) { if (e && e.t >= U.since) { L[f]++; on = true; } }); }); if (on) L.active++; });
  S.learn = L;
  return S;
}
function sbTop(o, n) { return Object.keys(o).map(function (k) { return [k, typeof o[k] === "object" ? o[k].n : o[k], typeof o[k] === "object" ? Object.keys(o[k].s).length : null]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 10); }
function sbBars(list, unit) {
  if (!list.length) return '<p class="small">אין נתונים בתקופה הזו.</p>';
  var mx = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat([1]));
  return '<div class="sbubars">' + list.map(function (x) { return '<div class="sbubar"><span class="sbulab" title="' + esc(x[0]) + '">' + esc(x[0]) + '</span><span class="sbutrack"><span style="width:' + Math.max(2, Math.round(x[1] / mx * 100)) + '%"></span></span><b>' + x[1] + '</b>' + (x[2] != null ? '<span class="small">' + x[2] + ' ' + (unit || "כניסות") + '</span>' : '') + '</div>'; }).join("") + '</div>';
}
function sbCols(vals, labels, every) {
  var mx = Math.max.apply(null, vals.concat([1]));
  return '<div class="sbucols" style="--n:' + vals.length + '">' + vals.map(function (v, i) { return '<div class="sbucol" title="' + esc(labels[i]) + ': ' + v + '"><span class="sbucolv">' + (v || "") + '</span><span class="sbucolb" style="height:' + Math.round(v / mx * 100) + '%"></span><span class="sbucoll">' + ((i % (every || 1)) === 0 ? esc(labels[i]) : "") + '</span></div>'; }).join("") + '</div>';
}
function sbDaySeries(S) {
  var U = SBUA, end = new Date(); end.setHours(0, 0, 0, 0);
  var n = U.days ? Math.min(U.days, 90) : 90, vals = [], labs = [];
  if (U.days > 90 || !U.days) {
    var mm = {}; Object.keys(S.days).forEach(function (k) { var m = k.slice(0, 7); mm[m] = (mm[m] || 0) + S.days[k]; });
    var ks = Object.keys(mm).sort(); return { vals: ks.map(function (k) { return mm[k]; }), labs: ks.map(function (k) { return k.slice(5) + "/" + k.slice(2, 4); }), every: 1 };
  }
  for (var i = n - 1; i >= 0; i--) { var d = new Date(end.getTime() - i * 864e5), k = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); vals.push(S.days[k] || 0); labs.push(d.getDate() + "/" + (d.getMonth() + 1)); }
  return { vals: vals, labs: labs, every: n > 31 ? 7 : (n > 14 ? 3 : 1) };
}
var SBWD = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
function sbAdmUse(A) {
  var host = $("sbtab"); if (!host) return;
  var U = SBUA;
  var top = '<section class="card"><div class="adm-tools"><div><h2 style="margin:0">שימוש באתר</h2><p class="small">כמה נכנסו, מתי, מאיזה מכשיר ולאן הלכו באתר. נאסף בלי כתובות IP.</p></div><div class="nav-row">' +
    [[7, "7 ימים"], [30, "30 יום"], [90, "90 יום"], [365, "שנה"]].map(function (x) { return '<button class="btn sm' + (U.days === x[0] ? " primary" : "") + '" data-ud="' + x[0] + '">' + x[1] + '</button>'; }).join("") +
    '<label class="sbumine"><input type="checkbox" id="umine"' + (U.mine ? " checked" : "") + '> לכלול את הכניסות שלי</label></div></div>' +
    '<div class="nav-row"><button class="btn sm primary" id="urep">' + IC.save + 'הורדת דוח מסודר</button><button class="btn sm" id="ucsv">' + IC.save + 'ייצוא הנתונים לאקסל</button><button class="btn sm quiet" id="uref">רענון</button><span class="small" id="ucp" role="status"></span></div></section>';
  if (U.err) { host.innerHTML = top + '<section class="card"><p class="sberr">לא הצלחתי לטעון: ' + esc(U.err) + '</p></section>'; return sbUseBind(A); }
  if (!U.rows) { host.innerHTML = top + '<section class="card"><p>טוען נתוני שימוש…</p></section>'; sbUseBind(A); return sbUseLoad(A); }
  var S = sbUseStats(A), ds = sbDaySeries(S), devT = S.dev.m + S.dev.t + S.dev.d || 1;
  var h = top;
  h += '<section class="tiles sbtiles">' + [["כניסות לאתר", S.sesN], ["משתמשים רשומים שנכנסו", S.userN], ["כניסות של אורחים", S.guestSes], ["מסכים שנפתחו", S.ev], ["זמן ממוצע בכניסה", S.avgMin < 0 ? "—" : (S.avgMin < 1 ? "פחות מדקה" : Math.round(S.avgMin) + " דק׳")], ["חשבונות חדשים", S.newAcc]].map(function (x) { return '<div class="tile"><span class="lab">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join("") + '</section>';
  h += '<section class="card"><h3 style="margin-top:0">כניסות לפי ' + (U.days > 90 ? "חודש" : "יום") + '</h3>' + sbCols(ds.vals, ds.labs, ds.every) + '</section>';
  h += '<section class="sbugrid"><div class="card"><h3 style="margin-top:0">לאן נכנסו באתר</h3><p class="small">מספר הפתיחות של כל מסך, ובכמה כניסות שונות.</p>' + sbBars(sbTop(S.sec, 14)) + '</div>' +
    '<div class="card"><h3 style="margin-top:0">פעילות הלמידה בתקופה</h3><section class="tiles sbtiles sbtiles2">' + [["לומדים פעילים", S.learn.active], ["סיפורים שנקראו", S.learn.reads], ["משחקים ששוחקו", S.learn.games], ["דפי עבודה", S.learn.ws], ["תרגילי כתיבה", S.learn.writes]].map(function (x) { return '<div class="tile"><span class="lab">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join("") + '</section>' +
    '<h3>מכשירים</h3>' + sbBars([["מחשב", S.dev.d], ["טלפון", S.dev.m], ["טאבלט", S.dev.t]].map(function (x) { return [x[0] + " · " + Math.round(x[1] / devT * 100) + "%", x[1]]; })) + '</div></section>';
  h += '<section class="sbugrid"><div class="card"><h3 style="margin-top:0">המשחקים הפופולריים</h3>' + sbBars(sbTop(S.games, 8)) + '</div><div class="card"><h3 style="margin-top:0">הסיפורים הנקראים ביותר</h3>' + sbBars(sbTop(S.stories, 8)) + '</div></section>';
  h += '<section class="sbugrid"><div class="card"><h3 style="margin-top:0">שעות הכניסה</h3>' + sbCols(S.hours, S.hours.map(function (_, i) { return i + ":00"; }), 3) + '</div><div class="card"><h3 style="margin-top:0">ימים בשבוע</h3>' + sbCols(S.wd, SBWD, 1) + '</div></section>';
  var em = {}; A.users.forEach(function (u) { em[u.id] = u; });
  var accs = Object.keys(S.acc).map(function (id) { var a = S.acc[id], u = em[id] || {}; return { n: u.full_name || u.email || "חשבון שנמחק", e: u.email || "", s: Object.keys(a.ses).length, ev: a.ev, last: a.last }; }).sort(function (a, b) { return b.s - a.s; });
  h += '<section class="card"><h3 style="margin-top:0">כניסות לפי חשבון</h3>' + (accs.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>חשבון</th><th>אימייל</th><th>כניסות</th><th>מסכים</th><th>כניסה אחרונה</th></tr></thead><tbody>' + accs.map(function (a) { return '<tr><td>' + esc(a.n) + '</td><td dir="ltr">' + esc(a.e) + '</td><td>' + a.s + '</td><td>' + a.ev + '</td><td>' + esc(sbWhen(a.last)) + '</td></tr>'; }).join("") + '</tbody></table></div>' : '<p class="small">אין כניסות של משתמשים רשומים בתקופה הזו.</p>') + '</section>';
  host.innerHTML = h; sbUseBind(A, S, accs);
}
function sbUseBind(A, S, accs) {
  var U = SBUA;
  each("[data-ud]", function (b) { b.addEventListener("click", function () { U.days = +b.getAttribute("data-ud"); U.rows = null; sbAdmUse(A); }); });
  if ($("umine")) $("umine").addEventListener("change", function () { U.mine = $("umine").checked; sbAdmUse(A); });
  if ($("uref")) $("uref").addEventListener("click", function () { U.rows = null; sbAdmUse(A); });
  if ($("ucsv")) $("ucsv").addEventListener("click", function () {
    if (!U.rows) return; var em = {}; A.users.forEach(function (u) { em[u.id] = u; }); var qq = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var dv = { m: "טלפון", t: "טאבלט", d: "מחשב" }, rows = [["תאריך ושעה", "כניסה", "חשבון", "אימייל", "מסך", "פרט", "מכשיר"]].concat(U.rows.map(function (r) { var u = em[r.user_id] || {}; return [new Date(r.at).toLocaleString("he-IL"), r.sid, u.full_name || (r.user_id ? "" : "אורח"), u.email || "", SBV[r.view] || r.view, r.detail || "", dv[r.dev] || ""]; }));
    saveFile("סולמאות-שימוש-" + new Date().toISOString().slice(0, 10) + ".csv", "﻿" + rows.map(function (r) { return r.map(qq).join(","); }).join("\r\n"));
  });
  if ($("urep")) $("urep").addEventListener("click", function () { if (!U.rows) return; saveFile("סולמאות-דוח-שימוש-" + new Date().toISOString().slice(0, 10) + ".html", sbUseReport(A, S || sbUseStats(A), accs || [])); var c = $("ucp"); if (c) c.textContent = "הדוח ירד. פותחים אותו בדפדפן, ואפשר להדפיס או לשמור כ־PDF."; });
}
function sbUseReport(A, S, accs) {
  var U = SBUA, e = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var per = U.days ? "ב־" + U.days + " הימים האחרונים" : "מאז ומעולם", from = U.days ? new Date(U.since).toLocaleDateString("he-IL") : "", to = new Date().toLocaleDateString("he-IL");
  function tbl(head, rows) { return '<table><thead><tr>' + head.map(function (x) { return '<th>' + e(x) + '</th>'; }).join("") + '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + e(x) + '</td>'; }).join("") + '</tr>'; }).join("") : '<tr><td colspan="' + head.length + '">אין נתונים</td></tr>') + '</tbody></table>'; }
  function bars(list) { var mx = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat([1])); return list.length ? '<div class="bars">' + list.map(function (x) { return '<div class="bar"><span class="l">' + e(x[0]) + '</span><span class="t"><span style="width:' + Math.max(2, Math.round(x[1] / mx * 100)) + '%"></span></span><b>' + x[1] + '</b></div>'; }).join("") + '</div>' : '<p>אין נתונים</p>'; }
  var ds = sbDaySeries(S), devT = S.dev.m + S.dev.t + S.dev.d || 1;
  return '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>סולמאות – דוח שימוש</title><style>' +
    'body{font:15px/1.6 Arial,"Segoe UI",sans-serif;color:#1d1a33;background:#fff;margin:0;padding:28px max(16px,4vw)}h1{margin:0;font-size:1.9rem;color:#4b2bd6}h2{font-size:1.2rem;margin:26px 0 8px;border-bottom:2px solid #e2ddf3;padding-bottom:4px}.sub{color:#5b5675;margin:2px 0 16px}' +
    '.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.k div{border:1px solid #e2ddf3;border-radius:12px;padding:10px 12px}.k b{display:block;font-size:1.6rem;color:#4b2bd6}' +
    'table{border-collapse:collapse;width:100%;margin:6px 0}th,td{border:1px solid #e2ddf3;padding:6px 8px;text-align:right}th{background:#f3f0ff}.bars{display:grid;gap:5px}.bar{display:grid;grid-template-columns:minmax(120px,220px) 1fr 40px;gap:8px;align-items:center}.t{height:12px;background:#eeeaf8;border-radius:9px;overflow:hidden}.t span{display:block;height:100%;background:#5b3fd1}' +
    '.two{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:700px){.two{grid-template-columns:1fr}}.foot{margin-top:30px;color:#5b5675;font-size:.85rem}@media print{body{padding:0}h2{break-after:avoid}table,.bars{break-inside:avoid}}</style></head><body>' +
    '<h1>סולמאות · דוח שימוש באתר</h1><p class="sub">' + e(per) + (from ? ' (' + e(from) + ' עד ' + e(to) + ')' : '') + ' · הופק ב־' + e(new Date().toLocaleString("he-IL")) + (U.mine ? '' : ' · לא כולל את כניסות המנהל') + '</p>' +
    '<h2>תמונת מצב</h2><div class="k">' + [["כניסות לאתר", S.sesN], ["משתמשים רשומים שנכנסו", S.userN], ["כניסות של אורחים", S.guestSes], ["מסכים שנפתחו", S.ev], ["זמן ממוצע בכניסה", S.avgMin < 0 ? "—" : (S.avgMin < 1 ? "פחות מדקה" : Math.round(S.avgMin) + " דקות")], ["חשבונות חדשים", S.newAcc], ["סך החשבונות", A.users.length], ["סך הלומדים", A.learners.length]].map(function (x) { return '<div>' + e(x[0]) + '<b>' + e(x[1]) + '</b></div>'; }).join("") + '</div>' +
    '<h2>פעילות הלמידה</h2><div class="k">' + [["לומדים פעילים", S.learn.active], ["סיפורים שנקראו", S.learn.reads], ["משחקים ששוחקו", S.learn.games], ["דפי עבודה", S.learn.ws], ["תרגילי כתיבה", S.learn.writes]].map(function (x) { return '<div>' + e(x[0]) + '<b>' + e(x[1]) + '</b></div>'; }).join("") + '</div>' +
    '<h2>כניסות לפי ' + (U.days > 90 ? "חודש" : "יום") + '</h2>' + tbl([U.days > 90 ? "חודש" : "תאריך", "כניסות"], ds.labs.map(function (l, i) { return [l, ds.vals[i]]; }).filter(function (r) { return r[1]; })) +
    '<h2>לאן נכנסו באתר</h2>' + tbl(["מסך", "פתיחות", "כניסות שונות"], sbTop(S.sec, 40)) +
    '<div class="two"><div><h2>המשחקים הפופולריים</h2>' + bars(sbTop(S.games, 10)) + '</div><div><h2>הסיפורים הנקראים ביותר</h2>' + bars(sbTop(S.stories, 10)) + '</div></div>' +
    '<div class="two"><div><h2>מכשירים</h2>' + bars([["מחשב (" + Math.round(S.dev.d / devT * 100) + "%)", S.dev.d], ["טלפון (" + Math.round(S.dev.m / devT * 100) + "%)", S.dev.m], ["טאבלט (" + Math.round(S.dev.t / devT * 100) + "%)", S.dev.t]]) + '</div><div><h2>ימים בשבוע</h2>' + bars(SBWD.map(function (d, i) { return ["יום " + d, S.wd[i]]; })) + '</div></div>' +
    '<h2>שעות הכניסה</h2>' + bars(S.hours.map(function (v, i) { return [i + ":00–" + (i + 1) + ":00", v]; }).filter(function (x) { return x[1]; })) +
    '<h2>כניסות לפי חשבון</h2>' + tbl(["חשבון", "אימייל", "כניסות", "מסכים", "כניסה אחרונה"], accs.map(function (a) { return [a.n, a.e, a.s, a.ev, new Date(a.last).toLocaleString("he-IL")]; })) +
    '<p class="foot">"כניסה" היא ביקור אחד באתר, מפתיחת הדף ועד סגירתו. הנתונים נאספים בלי כתובות IP ובלי עוגיות מעקב. פעילות הלמידה מחושבת מהנתונים השמורים של הלומדים. כדי לשמור כ־PDF: פותחים את הקובץ בדפדפן ← הדפסה ← שמירה כ־PDF.</p></body></html>';
}
