/*CORE*/window.__learnerCore = (function () {// The rules of the learner's entrance, without network or database (checked by src/t157.js).
/* what goes to the learner's device; teacher's notes, goals, log, documents, full name, school and addresses stay on the server */
const READ = ["name", "sec", "dl", "dlb", "level", "created", "atts", "reads", "wiz", "think", "aloud", "writes", "lmp", "games", "f3s", "att", "custom", "set", "pace", "wsf", "ws", "wsn", "days", "lmin", "ltimer", "tasks", "errs", "gjs", "glv", "gsp", "mt", "place", "auto"];
/* what the learner's device may change */
const WRITE = READ.filter((k) => !["name", "sec", "created", "days", "lmin", "ltimer", "auto"].includes(k));
const LISTS = ["atts", "reads", "aloud", "writes", "games", "f3s", "att", "custom", "pace", "wsf", "ws", "tasks"];
const norm = (s) => String(s || "").replace(/[\u0591-\u05C7.,'"׳״\-]/g, "").replace(/\s+/g, " ").trim();
function nameFits(v, name) {
  const q = norm(name); if (q.length < 2) return false;
  const n = norm(v && v.name), f = norm(v && v.full);
  return n === q || f === q || n.split(" ")[0] === q || (n.length > 0 && f.length > 0 && f.split(" ")[0] === q);
}
function pick(v) {
  const o = {}; for (const k of READ) if (v && v[k] !== undefined) o[k] = v[k];
  if (o.set && typeof o.set === "object") { o.set = { ...o.set }; delete o.set.rwm; }
  /* only the documents that were sent to the learner as a task */
  const refs = new Set((Array.isArray(v?.tasks) ? v.tasks : []).filter((t) => t && t.k === "file").map((t) => t.ref));
  o.fls = (Array.isArray(v?.fls) ? v.fls : []).filter((x) => x && refs.has(x.id)).map((x) => ({ id: x.id, t: x.t, n: x.n, m: x.m, path: x.path }));
  return o;
}
/* text from a device that nobody signed in on: only plain formatting tags stay, and no quotes in ids */
const TAG = /<(?!\/?(?:b|u|i|em|strong|small|sup|sub|p|div|span|br|ul|ol|li|table|thead|tbody|tr|td|th)(?: (?:class|dir)="[\w -]*")*\s*\/?>)/gi;
const IDS = new Set(["id", "g", "c", "k", "ref", "sid", "lm", "no", "lv"]);
function clean(x, key, depth = 0) {
  if (depth > 12) return null;
  if (typeof x === "string") { const s = x.slice(0, 60000).replace(TAG, "‹"); return IDS.has(key) ? s.replace(/["'<>&`]/g, "") : s; }
  if (Array.isArray(x)) return x.slice(0, 6000).map((y) => clean(y, key, depth + 1));
  if (x && typeof x === "object") { const o = {}; for (const k of Object.keys(x)) if (!/^__proto__$|["<>&`]/.test(k)) o[k] = clean(x[k], k, depth + 1); return o; }
  return x;
}
function overlay(stored, inc) {
  const o = { ...stored };
  for (const k of WRITE) {
    if (!inc || inc[k] === undefined) continue;
    const y = inc[k], was = stored[k];
    if (LISTS.includes(k) ? !Array.isArray(y) : was && typeof was === "object" && !Array.isArray(was) && (!y || typeof y !== "object" || Array.isArray(y))) continue;
    if ((k === "level" || k === "dlb") && typeof y !== "number") continue;
    o[k] = clean(y, k);
  }
  if (o.set && typeof o.set === "object") { o.set = { ...o.set }; delete o.set.rwm; if (stored.set && stored.set.rwm) o.set.rwm = stored.set.rwm; }
  return o;
}
return { READ, WRITE, norm, nameFits, pick, clean, overlay }; })();/*END*/
(function () {
  var ADMIN = "yz28092000@gmail.com";
  function load() { try { return JSON.parse(Storage.prototype.getItem.call(localStorage, "__mockdb") || "null") || { users: [], profiles: [], user_data: [], messages: [], invites: [], sess: null }; } catch (e) { return { users: [], profiles: [], user_data: [], messages: [], invites: [], sess: null }; } }
  function save(db) { Storage.prototype.setItem.call(localStorage, "__mockdb", JSON.stringify(db)); }
  function me(db) { return db.sess ? db.users.filter(function (u) { return u.id === db.sess; })[0] : null; }
  function isAdmin(db) { var u = me(db); return !!u && u.email.toLowerCase() === ADMIN; }
  function Q(table) { this.t = table; this.f = []; this.op = "select"; this.r = null; }
  Q.prototype.select = function (c, o) { if (o && o.count) { this.cnt = true; this.head = !!o.head; } return this; };
Q.prototype.is = function (c, v) { this.f.push(function (x) { return (x[c] === undefined ? null : x[c]) === v; }); return this; };
Q.prototype.insert = function (rows) { this.op = 'insert'; this.rows = Array.isArray(rows) ? rows : [rows]; return this; };
  Q.prototype.eq = function (c, v) { this.f.push(function (x) { return x[c] === v; }); return this; };
  Q.prototype.like = function (c, p) { var re = new RegExp("^" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$"); this.f.push(function (x) { return re.test(x[c]); }); return this; };
  Q.prototype.in = function (c, arr) { this.f.push(function (x) { return arr.indexOf(x[c]) >= 0; }); return this; };
  Q.prototype.order = function (c, o) { this.ord = [c, !(o && o.ascending === false)]; return this; };
  Q.prototype.limit = function (n) { this.lim = n; return this; };
Q.prototype.gte = function (c, v) { this.f.push(function (x) { return x[c] >= v; }); return this; };
  Q.prototype.range = function (a, b) { this.r = [a, b]; return this; };
  Q.prototype.upsert = function (rows) { this.op = "upsert"; this.rows = rows; return this; };
  Q.prototype.delete = function () { this.op = "delete"; return this; };
  Q.prototype.update = function (o) { this.op = "update"; this.obj = o; return this; };
  Q.prototype.then = function (res, rej) {
    var db = load(), u = me(db), self = this, out;
    if (!u && (this.t === "announcements" || this.t === "app_config") && this.op === "select") { var dbx = db, T0 = (dbx[this.t] || []).filter(function (x) { return self.t !== "announcements" || (x.active && x.public_too); }).filter(function (x) { return self.f.every(function (f) { return f(x); }); }); out = { data: JSON.parse(JSON.stringify(T0)), error: null }; }
    else if (!u && !((this.t === "feedback" || /^usage_(events|log)$/.test(this.t)) && this.op === "insert")) out = { data: null, error: { message: "not signed in" } };
    else if (!u) { var TT = db[this.t] = db[this.t] || []; this.rows.forEach(function (r) { TT.push(Object.assign({ id: "f" + Math.random().toString(36).slice(2, 8), created_at: new Date().toISOString(), at: new Date().toISOString(), handled_at: null, user_id: null }, r)); }); out = { error: null }; save(db); }
    else {
      var T = db[this.t] = db[this.t] || [], adm = isAdmin(db), appr = adm || db.profiles.some(function (p) { return p.id === u.id && p.status === "approved"; }), vis = function (x) { if (self.t === "msg_pubkeys") return true; if (self.t === "msg_vault") return x.user_id === u.id; if (self.t === "inst_members") return adm || x.user_id === u.id; if (self.t === "invites" || self.t === "feedback" || /^usage_(events|log)$/.test(self.t)) return adm; if (self.t === "app_config") return true; if (self.t === "announcements") return adm || x.active; return self.t === "profiles" ? (x.id === u.id || adm) : (x.owner_id === u.id || adm); };
      if (this.op === "select") { var d = T.filter(vis).filter(function (x) { return self.f.every(function (f) { return f(x); }); }); if (this.ord && this.t === "msg_pubkeys") { var oc = this.ord[0], asc = this.ord[1]; d.sort(function (a, b) { return (a[oc] > b[oc] ? 1 : -1) * (asc ? 1 : -1); }); } if (this.lim) d = d.slice(0, this.lim); if (this.r) d = d.slice(this.r[0], this.r[1] + 1); out = { data: JSON.parse(JSON.stringify(d)), error: null }; if (this.cnt) out = { data: this.head ? null : out.data, count: d.length, error: null }; }
      else if (this.op === "insert") {
        var errI = null;
        this.rows.forEach(function (r) {
          if (self.t === "messages") { var sid = r.sender_id || u.id; if (sid !== u.id) errI = { message: "RLS" }; else if (r.from_admin ? !adm : r.owner_id !== u.id) errI = { message: "RLS" }; else if (!r.body || r.body.length > 2000) errI = { message: "check" }; }
          else if (self.t === "feedback") { if (!r.name || !r.role) errI = { message: "check" }; }
          else if (self.t === "invites") { if (!adm) errI = { message: "RLS" }; else if (T.some(function (x) { return x.email.toLowerCase() === r.email.toLowerCase(); })) errI = { message: "duplicate key" }; }
        });
        if (errI) out = { error: errI }; else { var made = []; this.rows.forEach(function (r) { if (self.t === "msg_pubkeys" && r.user_id !== u.id) return; if (self.t === "msg_vault" && r.user_id !== u.id) return; var n = Object.assign({ id: self.t === "msg_pubkeys" ? (db.__kseq = (db.__kseq || 0) + 1) : "i" + Math.random().toString(36).slice(2, 9), created_at: new Date().toISOString(), at: new Date().toISOString(), read_at: null, sent_at: null }, r); if (self.t === "messages") n.sender_id = r.sender_id || u.id; T.push(n); made.push(n); }); out = { data: JSON.parse(JSON.stringify(made)), error: null }; }
      }
      else if (this.op === "upsert" && this.t === "app_config") { if (!adm) out = { error: { message: "RLS" } }; else { this.rows = Array.isArray(this.rows) ? this.rows : [this.rows]; this.rows.forEach(function (r) { var i = T.findIndex(function (x) { return x.key === r.key; }); if (i >= 0) T[i] = r; else T.push(r); }); out = { error: null }; } }
      else if (this.op === "upsert") { var bad = !appr || this.rows.some(function (r) { return r.owner_id !== u.id; }); if (bad) out = { error: { message: "RLS" } }; else { this.rows.forEach(function (r) { var i = T.findIndex(function (x) { return x.owner_id === r.owner_id && x.k === r.k; }); var row = { owner_id: r.owner_id, k: r.k, v: r.v, updated_at: new Date().toISOString() }; if (i >= 0) T[i] = row; else T.push(row); }); out = { data: null, error: null }; window.__ups = (window.__ups || 0) + this.rows.length; } }
      else if (this.op === "delete") { var gone = []; db[this.t] = T.filter(function (x) { var match = self.f.every(function (f) { return f(x); }), del; if (self.t === "messages") del = match && (adm || (x.owner_id === u.id && !x.from_admin && (x.sender_id || x.owner_id) === u.id)); else if (self.t === "invites" || self.t === "feedback" || self.t === "announcements") del = adm && match; else if (self.t === "inst_members") del = match && (adm || x.user_id === u.id); else del = x.owner_id === u.id && match; if (del) gone.push({ id: x.id }); return !del; }); out = { data: gone, error: null }; }
      else if (this.op === "update") { T.forEach(function (x) { var ok = self.t === "msg_vault" ? x.user_id === u.id : self.t === "messages" ? ((x.owner_id === u.id && x.from_admin) || (adm && !x.from_admin)) : ((self.t === "invites" || self.t === "feedback" || self.t === "announcements" || self.t === "join_requests" || self.t === "inst_members") ? adm : x.id === u.id); if (ok && self.f.every(function (f) { return f(x); })) Object.assign(x, self.obj); }); out = { error: null }; }
      save(db);
    }
    return Promise.resolve(out).then(res, rej);
  };
  var listeners = [];
  window.supabase = { createClient: function () {
    return {
      from: function (t) { return new Q(t); },
      functions: { invoke: function (fn, o) { var db = load(), b = o.body; if (fn === "learner") return window.__learner(db, b, save); if (fn === "tts") { window.__tts = (window.__tts || []).concat([b]); return Promise.resolve({ data: b.ping ? { on: true } : { url: window.__ttsUrl || "about:blank" }, error: null }); } if (fn === "mailer") { window.__mailer = (window.__mailer || []).concat([b]); return Promise.resolve({ data: b.action === "backup_list" ? { files: [{ name: "backup-2026-12-06.json", size: 20480 }] } : { ok: true, to: "admin", name: "backup-x.json" }, error: null }); } if (fn === "delete-my-account") { var mu = me(db); if (!mu) return Promise.resolve({ data: { error: "not_signed_in" }, error: null }); if (mu.email.toLowerCase() === ADMIN) return Promise.resolve({ data: { error: "admin" }, error: null }); if (String(b.email).toLowerCase() !== mu.email.toLowerCase()) return Promise.resolve({ data: { error: "mismatch" }, error: null }); db.users = db.users.filter(function (x) { return x.id !== mu.id; }); db.profiles = db.profiles.filter(function (x) { return x.id !== mu.id; }); db.user_data = db.user_data.filter(function (x) { return x.owner_id !== mu.id; }); save(db); return Promise.resolve({ data: { ok: true }, error: null }); } if (fn === "admin-delete-user") { if (!isAdmin(db)) return Promise.resolve({ data: { error: "not_allowed" }, error: null }); var tu = db.users.filter(function (x) { return x.id === b.id; })[0]; if (!tu || tu.email.toLowerCase() === ADMIN) return Promise.resolve({ data: { error: "bad_target" }, error: null }); if (tu.email.toLowerCase() !== String(b.email).toLowerCase()) return Promise.resolve({ data: { error: "mismatch" }, error: null }); db.users = db.users.filter(function (x) { return x.id !== b.id; }); db.profiles = db.profiles.filter(function (x) { return x.id !== b.id; }); db.user_data = db.user_data.filter(function (x) { return x.owner_id !== b.id; }); save(db); return Promise.resolve({ data: { ok: true }, error: null }); } if (fn === "join-notify") { if (!isAdmin(db)) return Promise.resolve({ data: { error: "not_allowed" }, error: null }); var q = (db.join_requests || []).filter(function (x) { return x.id === b.id; })[0]; if (!q) return Promise.resolve({ data: { error: "not_found" }, error: null }); q.status = "approved"; q.approved_at = q.approved_at || new Date().toISOString(); q.token = q.token || ("f0e1d2c3".repeat(6) + Math.random().toString(16).slice(2, 10)); var sent = !!window.__mailOn; if (sent) q.sent_at = new Date().toISOString(); save(db); return Promise.resolve({ data: { ok: true, token: q.token, sent: sent, reason: sent ? undefined : "no_mail_service" }, error: null }); } var jr = (db.join_requests || []).filter(function (x) { return x.token === b.token && x.status === "approved"; })[0]; if (!jr) return Promise.resolve({ data: { error: "bad_token" }, error: null }); if (db.users.some(function (x) { return x.email.toLowerCase() === jr.email; })) return Promise.resolve({ data: { error: "exists" }, error: null }); var id = "u-" + Math.random().toString(36).slice(2, 10); db.users.push({ id: id, email: jr.email, pw: b.password, meta: { full_name: b.name, job: b.job } }); db.profiles.push({ id: id, email: jr.email, full_name: b.name, job: b.job, created_at: new Date().toISOString(), last_seen: null, status: "approved", provider: "email" }); jr.status = "done"; jr.token = null; save(db); return Promise.resolve({ data: { ok: true, email: jr.email }, error: null }); } },
      storage: { from: function () { return { download: function (p) { var bl = (window.__rawblobs || {})[p]; return Promise.resolve(bl ? { data: bl, error: null } : { data: null, error: { message: "not found" } }); }, upload: function (p, blob) { window.__blobs = window.__blobs || {}; window.__rawblobs = window.__rawblobs || {}; window.__rawblobs[p] = blob; window.__blobs[p] = URL.createObjectURL(blob); return Promise.resolve({ data: { path: p }, error: null }); }, getPublicUrl: function (p) { return { data: { publicUrl: (window.__blobs || {})[p] || ("https://example.test/media/" + p) } }; }, remove: function (ps) { window.__removed = (window.__removed || []).concat(ps); return Promise.resolve({ error: null }); }, createSignedUrl: function (p) { return Promise.resolve({ data: { signedUrl: (window.__blobs || {})[p] || ("https://example.test/voice/" + p) }, error: null }); } }; } },
      rpc: function (fn, args) { var db = load(); db.join_requests = db.join_requests || [];
        if (fn === "request_join") { var e = String(args.p_email).trim().toLowerCase(); if (db.users.some(function (x) { return x.email.toLowerCase() === e; })) return Promise.resolve({ data: "exists", error: null }); if (db.join_requests.some(function (x) { return x.email === e && (x.status === "pending" || x.status === "approved"); })) return Promise.resolve({ data: "already", error: null }); db.join_requests.push({ id: "j" + Math.random().toString(36).slice(2, 8), name: args.p_name.trim(), email: e, status: "pending", token: null, created_at: new Date().toISOString(), approved_at: null, sent_at: null }); save(db); return Promise.resolve({ data: "ok", error: null }); }
        if (fn === "join_info") { var jr = db.join_requests.filter(function (x) { return x.token === args.p_token && x.status === "approved"; })[0]; return Promise.resolve({ data: jr ? [{ name: jr.name, email: jr.email }] : [], error: null }); }
        if (fn === "approve_join") { if (!isAdmin(db)) return Promise.resolve({ error: { message: "not allowed" } }); var ja = db.join_requests.filter(function (x) { return x.id === args.p_id; })[0]; ja.status = "approved"; ja.approved_at = new Date().toISOString(); ja.token = ja.token || ("a1b2c3d4".repeat(6) + Math.random().toString(16).slice(2, 10)); save(db); return Promise.resolve({ data: ja.token, error: null }); }
        if (fn === "my_subscription") { var mu2 = me(db), em = mu2 ? mu2.email.toLowerCase() : ""; var sx = (db.subscriptions || []).filter(function (x) { return (x.members || []).indexOf(em) >= 0; })[0]; if (!sx) return Promise.resolve({ data: null, error: null }); var pl = (db.plans || []).filter(function (x) { return x.id === sx.plan_id; })[0] || {}; return Promise.resolve({ data: { id: sx.id, org: sx.org_name, status: sx.status, starts: sx.starts, ends: sx.ends, plan: pl.name, features: pl.features || [] }, error: null }); }
        var U = me(db), P0 = function (id) { return db.profiles.filter(function (x) { return x.id === id; })[0] || {}; }; db.learner_shares = db.learner_shares || [];
        db.inst_members = db.inst_members || [];
        var IN = function (t) { return String(t || "").replace(/\s+/g, " ").trim().slice(0, 60); }, isPr = function (i) { return db.inst_members.some(function (m) { return m.inst === IN(i) && m.user_id === U.id && m.role === "principal" && m.ok; }); };
        if (fn === "inst_names") { return Promise.resolve({ data: db.inst_members.filter(function (m) { return m.role === "principal" && m.ok; }).map(function (m) { return { inst: m.inst }; }), error: null }); }
        if (fn === "inst_join") { var n0 = IN(args.p_inst), ex = db.inst_members.filter(function (m) { return m.inst === n0 && m.user_id === U.id; })[0]; if (ex) { ex.ok = args.p_role === "staff" ? true : (ex.role === "principal" ? ex.ok : false); ex.role = args.p_role; } else db.inst_members.push({ inst: n0, user_id: U.id, role: args.p_role, ok: args.p_role === "staff", created_at: new Date().toISOString() }); save(db); return Promise.resolve({ data: null, error: null }); }
        if (fn === "inst_people") { if (!isPr(args.p_inst)) return Promise.resolve({ data: null, error: { message: "not allowed" } }); return Promise.resolve({ data: db.inst_members.filter(function (m) { return m.inst === IN(args.p_inst) && m.ok; }).map(function (m) { var pr = P0(m.user_id); return { user_id: m.user_id, name: pr.full_name || "", email: pr.email || "", job: pr.job, role: m.role, ok: m.ok, last_seen: null, joined: m.created_at, multi: db.inst_members.filter(function (x) { return x.user_id === m.user_id && x.ok; }).length > 1 }; }), error: null }); }
        if (fn === "inst_learners") { if (!isPr(args.p_inst)) return Promise.resolve({ data: null, error: { message: "not allowed" } }); var n1 = IN(args.p_inst), mem = db.inst_members.filter(function (m) { return m.inst === n1 && m.ok; }).map(function (m) { return m.user_id; }); return Promise.resolve({ data: db.user_data.filter(function (d) { if (mem.indexOf(d.owner_id) < 0 || !/^kx-class-.*#/.test(d.k)) return false; var one = db.inst_members.filter(function (x) { return x.user_id === d.owner_id && x.ok; }).length === 1; return IN(d.v && d.v.inst) === n1 || (!(d.v && d.v.inst) && one); }).map(function (d) { return { owner_id: d.owner_id, k: d.k, v: d.v, updated_at: d.updated_at }; }), error: null }); }
        if (fn === "inst_remove") { if (!isPr(args.p_inst)) return Promise.resolve({ error: { message: "not allowed" } }); db.inst_members = db.inst_members.filter(function (m) { return !(m.inst === IN(args.p_inst) && m.user_id === args.p_user && m.role === "staff"); }); save(db); return Promise.resolve({ data: null, error: null }); }
        if (fn === "set_my_job") { P0(U.id).job = args.p_job; save(db); return Promise.resolve({ data: null, error: null }); }
        if (fn === "share_learner") { var tg = db.profiles.filter(function (x) { return x.email.toLowerCase() === args.p_email.toLowerCase() && x.status === "approved"; })[0]; if (!tg) return Promise.resolve({ data: "not_found", error: null }); if (tg.id === U.id) return Promise.resolve({ data: "self", error: null }); if (!db.learner_shares.some(function (x) { return x.owner_id === U.id && x.k === args.p_k && x.member_id === tg.id; })) db.learner_shares.push({ owner_id: U.id, k: args.p_k, member_id: tg.id }); save(db); return Promise.resolve({ data: tg.full_name, error: null }); }
        if (fn === "learner_team") { var own = U.id === args.p_owner, mem = db.learner_shares.some(function (x) { return x.owner_id === args.p_owner && x.k === args.p_k && x.member_id === U.id; }); if (!own && !mem) return Promise.resolve({ data: [], error: null }); var o = P0(args.p_owner), L = [{ member_id: o.id, name: o.full_name, email: own ? o.email : null, job: o.job, is_owner: true }]; db.learner_shares.filter(function (x) { return x.owner_id === args.p_owner && x.k === args.p_k; }).forEach(function (x) { var q = P0(x.member_id); L.push({ member_id: q.id, name: q.full_name, email: own ? q.email : null, job: q.job, is_owner: false }); }); return Promise.resolve({ data: L, error: null }); }
        if (fn === "my_shared_learners") { return Promise.resolve({ data: db.learner_shares.filter(function (x) { return x.member_id === U.id; }).map(function (x) { var d = db.user_data.filter(function (r) { return r.owner_id === x.owner_id && r.k === x.k; })[0], o = P0(x.owner_id); return d && { owner_id: x.owner_id, k: x.k, v: d.v, owner_name: o.full_name, owner_job: o.job }; }).filter(Boolean), error: null }); }
        if (fn === "update_shared_learner") { var d2 = db.user_data.filter(function (r) { return r.owner_id === args.p_owner && r.k === args.p_k; })[0]; if (!d2 || !db.learner_shares.some(function (x) { return x.owner_id === args.p_owner && x.k === args.p_k && x.member_id === U.id; })) return Promise.resolve({ data: false, error: null }); d2.v = args.p_v; d2.updated_at = new Date().toISOString() + Math.random(); save(db); return Promise.resolve({ data: true, error: null }); } if (fn === "admin_msg_key") { var au = db.users.filter(function (x) { return x.email.toLowerCase() === ADMIN; })[0]; var ks = (db.msg_pubkeys || []).filter(function (k) { return au && k.user_id === au.id; }).sort(function (a, b) { return b.id - a.id; }); return Promise.resolve({ data: ks.slice(0, 1).map(function (k) { return { id: k.id, pub: k.pub }; }), error: null }); } if (!isAdmin(db)) return Promise.resolve({ error: { message: "not allowed" } }); db.profiles.forEach(function (p) { if (p.id === args.target) p.status = args.new_status; }); save(db); return Promise.resolve({ error: null }); },
      auth: {
        onAuthStateChange: function (fn) { listeners.push(fn); return { data: { subscription: { unsubscribe: function () {} } } }; },
        getSession: function () { var db = load(), u = me(db); return Promise.resolve({ data: { session: u ? { user: { id: u.id, email: u.email, user_metadata: u.meta } } : null } }); },
        signUp: function (o) { var db = load(); if (db.users.some(function (u) { return u.email === o.email; })) return Promise.resolve({ error: { message: "User already registered" } }); var id = "u-" + Math.random().toString(36).slice(2, 10); var u = { id: id, email: o.email, pw: o.password, meta: (o.options && o.options.data) || {} }; db.users.push(u); db.profiles.push({ id: id, email: o.email, full_name: u.meta.full_name || "", job: u.meta.job || null, created_at: new Date().toISOString(), last_seen: null, status: o.email.toLowerCase() === ADMIN ? "approved" : (window.__autoApprove ? "approved" : "pending"), provider: "email" }); db.sess = id; save(db); return Promise.resolve({ data: { user: { id: id, email: o.email, user_metadata: u.meta }, session: { user: { id: id, email: o.email, user_metadata: u.meta } } }, error: null }); },
        signInWithPassword: function (o) { var db = load(), u = db.users.filter(function (x) { return x.email === o.email && x.pw === o.password; })[0]; if (!u) return Promise.resolve({ data: {}, error: { message: "Invalid login credentials" } }); db.sess = u.id; save(db); return Promise.resolve({ data: { user: { id: u.id, email: u.email, user_metadata: u.meta }, session: {} }, error: null }); },
        signOut: function () { var db = load(); db.sess = null; save(db); return Promise.resolve({ error: null }); },
        resetPasswordForEmail: function () { return Promise.resolve({ data: {}, error: null }); },
        updateUser: function (o) { var db = load(), u = me(db); if (!u) return Promise.resolve({ data: {}, error: { message: "not signed in" } }); if (o.password) u.pw = o.password; if (o.data) u.meta = Object.assign({}, u.meta, o.data); save(db); return Promise.resolve({ data: { user: { id: u.id, email: u.email, user_metadata: u.meta, app_metadata: { provider: "email" } } }, error: null }); }
      }
    };
  } };
})();

/* the function "learner" with its real rules (core.js is put here by mktest.js) and a simple store */
(function () { var C = window.__learnerCore;
  window.__learner = function (db, b, save) {
    var ans = function (x) { (window.__lcalls = window.__lcalls || []).push([b.a, x.error || (x.conflict ? "conflict" : "ok")]); return Promise.resolve({ data: JSON.parse(JSON.stringify(x)), error: null }); }; if (window.__loff) return Promise.reject(new Error("offline"));
    db.lses = db.lses || {}; var S = db.lses, row = function (o, k) { return db.user_data.filter(function (r) { return r.owner_id === o && r.k === k; })[0]; }, T = function () { return new Date().toISOString() + Math.random().toString().slice(2, 6); };
    if (b.a === "login") { var h = db.user_data.filter(function (r) { return /^kx-class-.*#/.test(r.k) && r.v.hc === String(b.code) && C.nameFits(r.v, b.name); }); if (h.length !== 1) return ans({ error: "bad" }); var t = ""; while (t.length < 64) t += Math.floor(Math.random() * 16).toString(16); S[t] = { o: h[0].owner_id, k: h[0].k, c: h[0].v.hc }; save(db); return ans({ token: t, id: h[0].k.split("#")[1], v: C.pick(h[0].v), ver: h[0].updated_at }); }
    var s = S[b.token], r = s && row(s.o, s.k); if (b.a === "out") { delete S[b.token]; save(db); return ans({ ok: true }); } if (!r || r.v.hc !== s.c) return ans({ error: "ended" });
    if (b.a === "load") return ans(b.ver === r.updated_at ? { same: true, ver: r.updated_at } : { id: s.k.split("#")[1], v: C.pick(r.v), ver: r.updated_at });
    if (b.a === "save") { if (b.ver !== r.updated_at) return ans({ conflict: true, v: C.pick(r.v), ver: r.updated_at }); r.v = C.overlay(r.v, b.v); r.updated_at = T(); save(db); return ans({ ok: true, ver: r.updated_at }); }
    return ans({ error: "gone" });
  }; })();
