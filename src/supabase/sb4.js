/* ---------- end-to-end encrypted messages ----------
   Every user has an ECDH (P-256) key pair. The public key is stored in msg_pubkeys.
   The private key is wrapped with AES-GCM under a key derived from the login password (PBKDF2-SHA256)
   and stored in msg_vault, so the server only ever holds ciphertext. A teacher and the admin derive
   the same AES-GCM key from their two key pairs (ECDH) and encrypt each message and each recording with it.
   Message body format: e1:<teacher key id>:<admin key id>:<iv base64>:<ciphertext base64> */
var E2E = { st: "unknown", uid: null, kid: null, priv: null, pubs: {}, conv: {}, adm: null, busy: null };
function e2eB64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
function e2eUnB64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
function e2eOk() { return !!(window.crypto && crypto.subtle && window.TextEncoder); }
/* the unlocked private key is kept in this browser (IndexedDB), so the password is needed only once per device */
function e2eIdb(mode, fn) {
  return new Promise(function (res) {
    try {
      var rq = indexedDB.open("slm-e2e", 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore("k"); };
      rq.onerror = function () { res(null); };
      rq.onsuccess = function () { try { var tx = rq.result.transaction("k", mode), r = fn(tx.objectStore("k")); tx.oncomplete = function () { res(r && "result" in r ? r.result : true); }; tx.onerror = function () { res(null); }; } catch (e) { res(null); } };
    } catch (e) { res(null); }
  });
}
function e2eCacheGet(uid) { return e2eIdb("readonly", function (s) { return s.get(uid); }); }
function e2eCachePut(uid, v) { return e2eIdb("readwrite", function (s) { s.put(v, uid); }); }
function e2eForget() { var u = E2E.uid; E2E.st = "unknown"; E2E.uid = null; E2E.kid = null; E2E.priv = null; E2E.conv = {}; E2E.pubs = {}; E2E.adm = null; if (u) return e2eIdb("readwrite", function (s) { s.delete(u); }); return Promise.resolve(); }
function e2eWrapKey(pw, salt, iters) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]).then(function (base) {
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iters, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  });
}
function e2eSeal(priv, pw) {
  var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iters = 310000;
  return Promise.all([crypto.subtle.exportKey("pkcs8", priv), e2eWrapKey(pw, salt, iters)]).then(function (a) {
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, a[1], a[0]);
  }).then(function (ct) { return { wrapped: e2eB64(ct), salt: e2eB64(salt), iv: e2eB64(iv), iters: iters }; });
}
function e2eOpen(v, pw) {
  return e2eWrapKey(pw, e2eUnB64(v.salt), v.iters).then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: e2eUnB64(v.iv) }, k, e2eUnB64(v.wrapped)); })
    .then(function (p8) { return crypto.subtle.importKey("pkcs8", p8, { name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey"]); });
}
function e2eSet(uid, kid, priv) { E2E.uid = uid; E2E.kid = String(kid); E2E.priv = priv; E2E.st = "ready"; E2E.conv = {}; return e2eCachePut(uid, { kid: String(kid), priv: priv }); }
function e2eVault(uid) { return SB.cli.from("msg_vault").select("key_id,wrapped,salt,iv,iters").eq("user_id", uid).then(function (r) { if (r.error) throw r.error; return (r.data && r.data[0]) || null; }); }
/* a brand new key pair: public key published, private key sealed with the password */
function e2eCreate(uid, pw) {
  var kp, kid;
  return crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey"]).then(function (k) { kp = k; return crypto.subtle.exportKey("jwk", k.publicKey); })
    .then(function (jwk) { return SB.cli.from("msg_pubkeys").insert({ user_id: uid, pub: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y } }).select("id"); })
    .then(function (r) { if (r.error) throw r.error; kid = r.data[0].id; return e2eSeal(kp.privateKey, pw); })
    .then(function (s) {
      return e2eVault(uid).then(function (old) {
        var row = { key_id: kid, wrapped: s.wrapped, salt: s.salt, iv: s.iv, iters: s.iters, updated_at: new Date().toISOString() };
        return old ? SB.cli.from("msg_vault").update(row).eq("user_id", uid) : SB.cli.from("msg_vault").insert(Object.assign({ user_id: uid }, row));
      });
    })
    .then(function (r) { if (r && r.error) throw r.error; return e2eSet(uid, kid, kp.privateKey); });
}
/* called right after a sign-in with a password: opens (or creates) this user's keys */
function e2eWithPassword(pw, uid) {
  if (!e2eOk() || !pw || !uid) return Promise.resolve();
  return E2E.busy = e2eVault(uid).then(function (v) {
    if (!v) return e2eCreate(uid, pw);
    return e2eOpen(v, pw).then(function (priv) { return e2eSet(uid, v.key_id, priv); }, function () {
      /* the password changed (for example after "forgot password"): reseal the key this device still holds */
      return e2eCacheGet(uid).then(function (c) {
        if (c && c.kid === String(v.key_id) && c.priv) return e2eSeal(c.priv, pw).then(function (s) { return SB.cli.from("msg_vault").update({ wrapped: s.wrapped, salt: s.salt, iv: s.iv, iters: s.iters, updated_at: new Date().toISOString() }).eq("user_id", uid); }).then(function () { return e2eSet(uid, v.key_id, c.priv); });
        E2E.uid = uid; E2E.st = "mismatch";
      });
    });
  }).then(function () { E2E.busy = null; }, function () { E2E.busy = null; });
}
/* where this user stands: ready | locked (needs the password on this device) | none (no keys yet) | mismatch | unsupported */
function e2eState() {
  var uid = SB.user && SB.user.id;
  if (!e2eOk()) { E2E.st = "unsupported"; return Promise.resolve("unsupported"); }
  if (E2E.busy) return E2E.busy.then(e2eState);
  if (E2E.uid === uid && (E2E.st === "ready" || E2E.st === "mismatch")) return Promise.resolve(E2E.st);
  return Promise.all([e2eVault(uid), e2eCacheGet(uid)]).then(function (a) {
    var v = a[0], c = a[1];
    E2E.uid = uid;
    if (!v) { E2E.st = "none"; return "none"; }
    if (c && c.priv && c.kid === String(v.key_id)) { E2E.kid = c.kid; E2E.priv = c.priv; E2E.st = "ready"; return "ready"; }
    E2E.st = "locked"; return "locked";
  });
}
/* the password is checked against the account before it is used for the keys */
function e2eUnlock(pw, fresh) {
  var u = SB.user;
  /* opening an existing key proves the password by itself; a new key needs the current login password */
  if (!fresh) { var was = E2E.st; return e2eWithPassword(pw, u.id).then(function () { if (E2E.st === "ready") return; if (was !== "mismatch") { E2E.st = was; throw new Error("bad-password"); } throw new Error("mismatch"); }); }
  return SB.cli.auth.signInWithPassword({ email: u.email, password: pw }).then(function (r) {
    if (r.error) throw new Error("bad-password");
    return e2eCreate(u.id, pw);
  });
}
function e2ePub(kid) {
  kid = String(kid);
  if (E2E.pubs[kid]) return E2E.pubs[kid];
  return E2E.pubs[kid] = SB.cli.from("msg_pubkeys").select("id,user_id,pub").eq("id", Number(kid)).then(function (r) {
    if (r.error || !r.data || !r.data[0]) { delete E2E.pubs[kid]; throw new Error("no-key"); }
    return crypto.subtle.importKey("jwk", Object.assign({ ext: true }, r.data[0].pub), { name: "ECDH", namedCurve: "P-256" }, false, []);
  });
}
function e2eLatest(uid) {
  return SB.cli.from("msg_pubkeys").select("id").eq("user_id", uid).order("id", { ascending: false }).limit(1).then(function (r) { if (r.error) throw r.error; return r.data && r.data[0] ? String(r.data[0].id) : null; });
}
function e2eAdminKid() {
  if (E2E.adm) return Promise.resolve(E2E.adm);
  return SB.cli.rpc("admin_msg_key").then(function (r) { if (r.error) throw r.error; var x = r.data && r.data[0]; if (!x) return null; E2E.adm = String(x.id); return E2E.adm; });
}
function e2eConv(otherKid) {
  var k = E2E.kid + ":" + otherKid;
  if (!E2E.conv[k]) E2E.conv[k] = e2ePub(otherKid).then(function (pub) { return crypto.subtle.deriveKey({ name: "ECDH", public: pub }, E2E.priv, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); });
  return E2E.conv[k];
}
/* encrypts a message for the conversation of ownerId. Returns { body, key } */
function e2eSealMsg(ownerId, payload) {
  if (E2E.st !== "ready") return Promise.reject(new Error("locked"));
  var other = SB.admin ? e2eLatest(ownerId) : e2eAdminKid();
  return other.then(function (ok) {
    if (!ok) throw new Error(SB.admin ? "teacher-no-key" : "admin-no-key");
    var tk = SB.admin ? ok : E2E.kid, ak = SB.admin ? E2E.kid : ok;
    return e2eConv(ok).then(function (key) {
      var iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(JSON.stringify(payload))).then(function (ct) {
        return { body: "e1:" + tk + ":" + ak + ":" + e2eB64(iv) + ":" + e2eB64(ct), key: key };
      });
    });
  });
}
function e2eIsSealed(body) { return /^e1:\d+:\d+:/.test(body || ""); }
/* opens one message body. Adds m._t (text), m._v (voice details), m._k (key) or m._x (could not open) */
function e2eOpenMsg(m) {
  if (!e2eIsSealed(m.body)) { m._plain = true; return Promise.resolve(m); }
  var p = m.body.split(":"), tk = p[1], ak = p[2], mine = SB.admin ? ak : tk, other = SB.admin ? tk : ak;
  if (E2E.st !== "ready" || mine !== E2E.kid) { m._x = true; return Promise.resolve(m); }
  return e2eConv(other).then(function (key) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: e2eUnB64(p[3]) }, key, e2eUnB64(p[4])).then(function (pt) {
      var o = JSON.parse(new TextDecoder().decode(pt)); m._t = o.t || ""; m._v = o.v || null; m._k = key; return m;
    });
  }).catch(function () { m._x = true; return m; });
}
function e2eOpenAll(rows) { return Promise.all((rows || []).map(e2eOpenMsg)); }
function e2eSealBlob(key, blob) {
  var iv = crypto.getRandomValues(new Uint8Array(12));
  return blob.arrayBuffer().then(function (b) { return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, b); }).then(function (ct) {
    var out = new Uint8Array(12 + ct.byteLength); out.set(iv, 0); out.set(new Uint8Array(ct), 12); return new Blob([out], { type: "audio/x-e2e" });
  });
}
function e2eOpenBlob(key, buf, mime) {
  var a = new Uint8Array(buf);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: a.subarray(0, 12) }, key, a.subarray(12)).then(function (pt) { return new Blob([pt], { type: mime || "audio/webm" }); });
}
function e2eErrText(e) {
  var m = (e && e.message) || "";
  if (m === "admin-no-key") return "ההצפנה עדיין לא הופעלה אצל מנהל האתר. ההודעה לא נשלחה. נסו שוב מאוחר יותר.";
  if (m === "teacher-no-key") return "המורה הזה עוד לא הפעיל הצפנה (הוא צריך להיכנס פעם אחת עם הסיסמה). ההודעה לא נשלחה.";
  if (m === "locked") return "צריך לפתוח קודם את ההודעות המוצפנות.";
  return "השליחה נכשלה: " + m;
}
/* the card shown instead of the conversation until this device has the key */
function e2eGateHTML(st) {
  var t = st === "none" ? "הפעלת הצפנה מקצה לקצה" : (st === "mismatch" ? "המפתח הישן לא נפתח" : "פתיחת ההודעות המוצפנות");
  var p = st === "none" ? "למען שמירה על פרטיות המשתמשים, ההודעות כאן מוצפנות מקצה לקצה: רק את/ה והצד השני יכולים לקרוא אותן. כדי להפעיל, מקלידים את סיסמת הכניסה לאתר."
    : (st === "mismatch" ? "הסיסמה הוחלפה, ובמכשיר הזה אין את מפתח ההצפנה הקודם. אם זוכרים את הסיסמה הקודמת, מקלידים אותה כאן. אפשר גם ליצור מפתח חדש, אבל אז ההודעות הקודמות לא ייפתחו יותר."
    : "למען שמירה על פרטיות המשתמשים, ההודעות מוצפנות מקצה לקצה. כדי לפתוח אותן במכשיר הזה, מקלידים את סיסמת הכניסה לאתר. צריך לעשות את זה רק פעם אחת בכל מכשיר.");
  return '<form class="e2egate" id="e2ef"><div class="e2eh"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><h2>' + esc(t) + '</h2></div><p>' + esc(p) + '</p>' +
    '<label class="field"><span>' + (st === "mismatch" ? "הסיסמה הקודמת או הנוכחית" : "סיסמת הכניסה") + '</span><input id="e2epw" type="password" autocomplete="current-password" required minlength="6"></label>' +
    '<div class="nav-row"><button class="btn primary" type="submit" id="e2ego">' + (st === "none" ? "הפעלה" : "פתיחה") + '</button>' + (st === "mismatch" ? '<button class="btn quiet" type="button" id="e2enew">יצירת מפתח חדש</button>' : '') + '</div><p class="small" id="e2en" role="status"></p></form>';
}
function e2eGateBind(st, done) {
  var f = $("e2ef"); if (!f) return;
  var armed = false;
  function run(fresh) {
    var pw = $("e2epw").value; if (pw.length < 6) { $("e2en").textContent = "מקלידים את הסיסמה."; return; }
    $("e2ego").disabled = true; $("e2en").textContent = fresh ? "יוצר מפתח חדש…" : "פותח…";
    e2eUnlock(pw, fresh || st === "none").then(done, function (e) {
      $("e2ego").disabled = false;
      var m = (e && e.message) || "";
      $("e2en").textContent = m === "bad-password" ? "זו לא סיסמת הכניסה לאתר. נסו שוב." : (m === "mismatch" ? "גם הסיסמה הזו לא פותחת את המפתח הישן. אפשר לנסות סיסמה קודמת, או ליצור מפתח חדש." : "משהו השתבש: " + m);
    });
  }
  f.addEventListener("submit", function (e) { e.preventDefault(); run(false); });
  if ($("e2enew")) $("e2enew").addEventListener("click", function () {
    if (!armed) { armed = true; $("e2en").textContent = "אחרי יצירת מפתח חדש, ההודעות הקודמות לא ייפתחו. מקלידים את הסיסמה הנוכחית ולוחצים שוב על 'יצירת מפתח חדש'."; return; }
    run(true);
  });
}
