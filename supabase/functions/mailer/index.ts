// mailer: emails and backups for Sulamot.
//  - action "report": a signed-in user sends a progress report to a parent's address (daily cap).
//      With kind "ws" and files [{ name, data }]: worksheets from a learner's folder, as PDF attachments.
//  - action "mail_test": the admin gets a sample weekly email about their own learners.
//  - action "backup_now" / "backup_list" / "backup_url": admin-only backups in the private "backups" bucket.
//  - header x-cron-key (matching server_keys "cron", readable only by the server): the daily run. Sends the weekly email on the chosen day and
//    makes the weekly backup on the chosen day, following app_config "mail".
// Mail goes through Brevo (BREVO_API_KEY, BREVO_SENDER). verify_jwt is off; tokens are checked here.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const ADMIN = "yz28092000@gmail.com";
const SITE = "https://yz28092000.github.io/sulamot/";
const D = 86400000;
type Any = Record<string, any>;
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function db() { return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } }); }

async function send(to: string, name: string, subject: string, html: string, cc: string[] = [], replyTo = "", att: { name: string; content: string }[] = []): Promise<boolean> {
  const key = Deno.env.get("BREVO_API_KEY"), sender = Deno.env.get("BREVO_SENDER");
  if (!key || !sender) { console.log("mailer: no mail service"); return false; }
  const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "סולמאות", email: sender }, to: [{ email: to, name: name || to }], ...(cc.length ? { cc: cc.map((e) => ({ email: e })) } : {}), replyTo: { email: replyTo || ADMIN }, subject, htmlContent: html, ...(att.length ? { attachment: att } : {}) }) });
  if (!r.ok) console.log("mailer: brevo", r.status, (await r.text()).slice(0, 200));
  return r.ok;
}
function wrap(body: string, footer = "") {
  return `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111;max-width:640px;margin:auto">
  <div style="background:#6E56F5;color:#fff;padding:14px 18px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">סולמאות</div>
  <div style="border:1px solid #e3e0ef;border-top:0;padding:16px 18px;border-radius:0 0 14px 14px">${body}
  <p style="font-size:13px;color:#555;margin-top:18px">${footer ? esc(footer) + "<br>" : ""}<a href="${SITE}">לכניסה לסולמאות</a> · אפשר לכבות את המייל השבועי באזור האישי באתר.</p></div></div>`;
}
/* the weekly summary for one learner, from the data the app keeps */
function learnerBlock(p: Any, staff: boolean): { html: string; late: boolean } {
  const now = Date.now(), from = now - 7 * D, days = new Set<string>();
  const inW = (a: Any[] | undefined) => (a || []).filter((x) => x && x.t >= from);
  for (const k of ["reads", "games", "writes", "aloud", "atts", "ws"]) for (const x of inW(p[k])) days.add(new Date(x.t).toISOString().slice(0, 10));
  const parts: string[] = [];
  const n = (k: string, t: string) => { const c = inW(p[k]).length; if (c) parts.push(c + " " + t); };
  n("reads", "סיפורים"); n("games", "משחקים"); n("writes", "תרגילי כתיבה"); n("ws", "דפי עבודה"); n("aloud", "קריאות בקול");
  let late = false; const lines: string[] = [];
  const al = (p.aloud || []).filter((a: Any) => a.n >= 10 && a.wpm), wr = (p.writes || []).filter((w: Any) => typeof w.acc === "number");
  for (const g of (p.goals || []).filter((g: Any) => g.auto && !g.closed)) {
    const pts = g.m === "wcpm" ? al.filter((a: Any) => a.t >= g.start - D).map((a: Any) => ({ t: a.t, v: Math.round(a.wpm * (a.acc > 1 ? a.acc / 100 : a.acc)) })) : wr.filter((w: Any) => w.t >= g.start - D).map((w: Any) => ({ t: w.t, v: Math.round(w.acc > 1 ? w.acc : w.acc * 100) }));
    const tail = pts.slice(-3), lv = tail.length ? Math.round(tail.reduce((s: number, x: Any) => s + x.v, 0) / tail.length) : null;
    const f = Math.max(0, Math.min(1, (now - g.start) / Math.max(D, g.by - g.start))), aim = Math.round(g.base + (g.target - g.base) * f);
    const name = g.m === "wcpm" ? "קצב קריאה" : "דיוק בכתיבה", u = g.m === "wcpm" ? " מילים נכונות בדקה" : "%";
    const st = pts.length < 2 || lv === null ? "צריך עוד מדידות" : (lv >= aim ? "עומד בקצב" : "לא עומד בקצב");
    const last = pts.length ? pts[pts.length - 1].t : 0; if (last && now - last > 10 * D) late = true;
    lines.push(`<li><b>${name}:</b> ${st}${lv !== null ? `. עכשיו ${lv}${u}, היעד ${g.target}${u}` : ""}.</li>`);
  }
  const open = (p.tasks || []).filter((t: Any) => !t.done).length;
  let h = `<h3 style="margin:14px 0 4px;color:#4a3fa0">${esc(p.name)}</h3><p style="margin:0">${days.size} ימי תרגול השבוע${parts.length ? ": " + parts.join(", ") : ". השבוע עוד לא היה תרגול."}</p>`;
  if (lines.length) h += `<ul style="margin:6px 0;padding-inline-start:20px">${lines.join("")}</ul>`;
  if (open) h += `<p style="margin:4px 0">משימות פתוחות: ${open}.</p>`;
  if (staff && late) h += `<p style="margin:4px 0;color:#9b231a"><b>תזכורת:</b> עבר יותר משבוע מהמדידה האחרונה. כדאי לעשות מבדק השבוע.</p>`;
  return { html: h, late };
}
async function learnersOf(c: Any, uid: string): Promise<Any[]> {
  const own = await c.from("user_data").select("k,v").eq("owner_id", uid).like("k", "kx-%");
  const L: Any[] = (own.data || []).filter((x: Any) => x.k.indexOf("#") > 0 && x.v && typeof x.v === "object").map((x: Any) => x.v);
  const sh = await c.from("learner_shares").select("owner_id,k").eq("member_id", uid);
  for (const s of sh.data || []) { const r = await c.from("user_data").select("v").eq("owner_id", s.owner_id).eq("k", s.k).maybeSingle(); if (r.data && r.data.v) L.push(r.data.v); }
  return L;
}
async function cfg(c: Any, k: string) { const r = await c.from("app_config").select("value").eq("key", k).maybeSingle(); return (r.data && r.data.value) || {}; }
async function weekly(c: Any, M: Any, onlyTo?: string): Promise<{ sent: number; skipped: number }> {
  const subs = await cfg(c, "subs");
  const prof = await c.from("profiles").select("id,email,full_name,job,status,weekly_mail,created_at").eq("status", "approved");
  let active: Set<string> | null = null;
  if (subs.enforce) {
    active = new Set(); const today = new Date().toISOString().slice(0, 10);
    const S = await c.from("subscriptions").select("members,status,ends,plan_id,plans(features)");
    for (const s of S.data || []) if ((s.status === "active" || s.status === "trial") && (!s.ends || s.ends >= today) && ((s.plans && s.plans.features) || []).includes("mail")) for (const e of s.members || []) active.add(String(e).toLowerCase());
  }
  let sent = 0, skipped = 0;
  for (const u of prof.data || []) {
    if (onlyTo && String(u.email).toLowerCase() !== onlyTo.toLowerCase()) continue;
    if (!onlyTo && u.weekly_mail === false) { skipped++; continue; }
    const parent = u.job === "parent";
    if (!onlyTo && ((parent && !M.parents) || (!parent && !M.staff))) { skipped++; continue; }
    if (!onlyTo && active && String(u.email).toLowerCase() !== ADMIN && !active.has(String(u.email).toLowerCase())) {
      const trial = Date.parse(u.created_at) + (subs.trial_days || 0) * D; if (Date.now() > trial) { skipped++; continue; }
    }
    const L = await learnersOf(c, u.id); if (!L.length) { skipped++; continue; }
    const gk = (p: Any) => [p.inst || "\uffff", p.cls || "\uffff"].join("|");
    const LS = L.slice(0, 40).sort((a, b) => gk(a).localeCompare(gk(b), "he", { numeric: true }));
    const blocks = LS.map((p) => learnerBlock(p, !parent)), late = blocks.filter((b) => b.late).length, grouped = LS.some((p) => p.inst || p.cls);
    let prev = "", list = "";
    LS.forEach((p, i) => {
      const k = gk(p);
      if (grouped && k !== prev) { prev = k; list += `<h2 style="margin:18px 0 2px;font-size:17px;border-bottom:2px solid #e3e0ef;padding-bottom:4px">${esc(p.inst || "ללא מוסד")}${p.cls ? " · כיתה " + esc(p.cls) : ""}${p.tch ? `<span style="font-weight:normal;font-size:14px"> · המורה בכיתה: ${esc(p.tch)}</span>` : ""}</h2>`; }
      list += blocks[i].html;
    });
    const body = `<p>שלום ${esc(u.full_name || "")},</p><p>זה הסיכום של השבוע ב${parent ? "תרגול של הילדים" : "כיתה"}.</p>` + (!parent && late ? `<p style="background:#fff4d6;padding:8px 12px;border-radius:10px">ל־${late} תלמידים עבר יותר משבוע מהמדידה האחרונה.</p>` : "") + list;
    if (await send(u.email, u.full_name, (M.subject || "סולמאות: סיכום השבוע") + (onlyTo ? " (דוגמה)" : ""), wrap(body, M.footer))) sent++;
  }
  return { sent, skipped };
}
async function backup(c: Any, keep: number): Promise<string> {
  const tables = ["profiles", "user_data", "learner_shares", "announcements", "app_config", "invites", "join_requests", "feedback", "plans", "subscriptions", "messages"];
  const dump: Any = { at: new Date().toISOString(), tables: {} };
  for (const t of tables) {
    const rows: Any[] = []; let from = 0;
    while (true) { const r = await c.from(t).select("*").range(from, from + 999); if (r.error) { dump.tables[t] = { error: r.error.message }; break; } rows.push(...(r.data || [])); if (!r.data || r.data.length < 1000) { dump.tables[t] = rows; break; } from += 1000; }
  }
  const name = "backup-" + new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19) + ".json";
  const up = await c.storage.from("backups").upload(name, new Blob([JSON.stringify(dump)], { type: "application/json" }), { contentType: "application/json", upsert: false });
  if (up.error) throw new Error(up.error.message);
  const ls = await c.storage.from("backups").list("", { limit: 200, sortBy: { column: "name", order: "desc" } });
  const old = (ls.data || []).filter((f: Any) => f.name.startsWith("backup-")).slice(Math.max(2, keep || 8));
  if (old.length) await c.storage.from("backups").remove(old.map((f: Any) => f.name));
  return name;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  const c = db();
  try {
    const body = await req.json().catch(() => ({}));
    const ck = await c.from("server_keys").select("v").eq("k", "cron").maybeSingle(), cronKey = (ck.data && ck.data.v) || "";
    if (cronKey && req.headers.get("x-cron-key") === cronKey) {
      const M = await cfg(c, "mail"), day = new Date(Date.now() + 2 * 3600000).getUTCDay(), res: Any = { day };
      if (M.on && Number(M.day ?? 5) === day) res.mail = await weekly(c, M);
      if (Number(M.backup_day ?? 0) === day) { try { res.backup = await backup(c, Number(M.backup_keep || 8)); } catch (e) { res.backup_error = String(e); } }
      console.log("mailer cron", JSON.stringify(res)); return out({ ok: true, ...res });
    }
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: who } = await c.auth.getUser(jwt); const u = who?.user;
    if (!u) return out({ error: "not_signed_in" });
    const pr = await c.from("profiles").select("status").eq("id", u.id).maybeSingle(); if (!pr.data || pr.data.status !== "approved") return out({ error: "not_approved" });
    const isAdmin = String(u.email || "").toLowerCase() === ADMIN;
    if (body.action === "report") {
      const to = String(body.to || "").trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || to.length > 200) return out({ error: "bad_address" });
      const since = new Date(Date.now() - D).toISOString();
      const { count } = await c.from("ai_calls").select("id", { count: "exact", head: true }).eq("user_id", u.id).eq("kind", "mail").gte("t", since);
      if ((count || 0) >= 40) return out({ error: "rate_limited" });
      await c.from("ai_calls").insert({ user_id: u.id, kind: "mail" });
      const html = String(body.html || "").slice(0, 200000).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<\/?(script|iframe|object|embed|form|input|button|link|meta|base|svg|math)\b[^>]*>/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|src)\s*=\s*(["']?)\s*(javascript|data|vbscript):[^"'\s>]*\2/gi, "");
      const name = (u.user_metadata && u.user_metadata.full_name) || u.email;
      const re = /^[^@\s]+@[^@\s]+\.[^@\s]+$/, cc = (Array.isArray(body.cc) ? body.cc : []).map((x: Any) => String(x || "").trim()).filter((x: string) => re.test(x) && x.length <= 200 && x.toLowerCase() !== to.toLowerCase()).slice(0, 3);
      /* worksheets from a learner's folder: PDF files attached (up to 10 files, about 9MB in all) */
      const ws = body.kind === "ws", att: { name: string; content: string }[] = [];
      if (ws && Array.isArray(body.files)) {
        let tot = 0;
        for (const f of body.files.slice(0, 10)) {
          const data = String((f && f.data) || ""), nm = String((f && f.name) || "").replace(/[\\/:*?"<>|\r\n]/g, "").slice(0, 120);
          if (!data || !/^[A-Za-z0-9+/=]+$/.test(data) || !/\.pdf$/i.test(nm)) return out({ error: "bad_file" });
          tot += data.length; if (tot > 12_600_000) return out({ error: "too_big" });
          att.push({ name: nm, content: data });
        }
      }
      const ok = await send(to, to, String(body.subject || (ws ? "דפי עבודה" : "דוח התקדמות")).slice(0, 120), wrap(`<p>${esc(name)} שלח/ה לך ${ws ? "דפי עבודה" : "דוח התקדמות"} מסולמאות.</p>` + html), cc, String(u.email || ""), att);
      return out({ ok });
    }
    if (!isAdmin) return out({ error: "not_allowed" });
    if (body.action === "mail_test") { const M = await cfg(c, "mail"); const r = await weekly(c, M, u.email!); return out({ ok: r.sent > 0, to: u.email, error: r.sent ? undefined : "אין תלמידים בחשבון של המנהל, או ששירות הדיוור לא זמין." }); }
    if (body.action === "backup_now") { const M = await cfg(c, "mail"); return out({ ok: true, name: await backup(c, Number(M.backup_keep || 8)) }); }
    if (body.action === "backup_list") { const ls = await c.storage.from("backups").list("", { limit: 100, sortBy: { column: "name", order: "desc" } }); return out({ files: (ls.data || []).filter((f: Any) => f.name.startsWith("backup-")).map((f: Any) => ({ name: f.name, size: f.metadata && f.metadata.size })) }); }
    if (body.action === "backup_url") { const nm = String(body.name || ""); if (!/^backup-[0-9TZ-]+\.json$/.test(nm)) return out({ error: "bad_name" }); const s = await c.storage.from("backups").createSignedUrl(nm, 300, { download: nm }); return out({ url: s.data && s.data.signedUrl }); }
    return out({ error: "unknown_action" });
  } catch (e) { console.log("mailer error", String(e).slice(0, 300)); return out({ error: "server" }); }
});
