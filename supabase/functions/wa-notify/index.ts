// wa-notify: WhatsApp updates to the site owner through CallMeBot (free, personal use).
//  - header x-cron-key (matching server_keys "cron", readable only by the server): events from database triggers and the daily summary.
//      body { type: "signup" | "join" | "join_done" | "login" | "feedback", id } or { type: "daily" }
//  - signed-in admin (Authorization: Bearer <user token>): { action: "test" | "daily_now" | "status" | "setkey" }.
// Settings: app_config "wa" { on, mail, wa, signup, join, login, feedback, daily } (missing = on). Email goes through Brevo to the admin.
// Key and phone: server_keys "wa_apikey" / "wa_phone" (readable only by the server), set by the admin from the site.
// Discreet: messages carry no names, emails, phone numbers or message text; the details stay in the admin panel.
// verify_jwt is off; callers are checked here.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const ADMIN = "yz28092000@gmail.com";
const ROLE: Record<string, string> = { teacher: "מורה", student: "תלמיד" };
type Any = Record<string, any>;

function db() { return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } }); }
function hm(t: string | number | Date) { return new Date(t).toLocaleTimeString("he-IL", { timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit" }); }
function cut(s: unknown, n: number) { const t = String(s ?? "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n) + "…" : t; }

async function creds(c: Any) {
  const r = await c.from("server_keys").select("k,v").in("k", ["wa_apikey", "wa_phone"]);
  const m: Any = {}; (r.data || []).forEach((x: Any) => { m[x.k] = x.v; });
  return { key: m.wa_apikey || Deno.env.get("CALLMEBOT_APIKEY") || "", phone: m.wa_phone || Deno.env.get("CALLMEBOT_PHONE") || "" };
}

async function send(text: string): Promise<{ ok: boolean; why?: string }> {
  const { key, phone } = await creds(db());
  if (!key || !phone) return { ok: false, why: "no_secret" };
  const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(phone) + "&apikey=" + encodeURIComponent(key) + "&text=" + encodeURIComponent(text.slice(0, 1500));
  try {
    const r = await fetch(url), body = await r.text();
    const ok = r.ok && !/error|invalid|not\s+allowed/i.test(body.slice(0, 400));
    return ok ? { ok: true } : { ok: false, why: "callmebot: " + body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 160) };
  } catch (e) { return { ok: false, why: String(e).slice(0, 160) }; }
}

const SITE = "https://yz28092000.github.io/sulamot/";
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
async function mail(text: string): Promise<{ ok: boolean; why?: string }> {
  const key = Deno.env.get("BREVO_API_KEY"), sender = Deno.env.get("BREVO_SENDER");
  if (!key || !sender) return { ok: false, why: "no_mail_service" };
  const lines = text.split("\n"), subject = "סולמאות: " + lines[0].replace(/^[^\p{L}\d]+/u, "").slice(0, 90);
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#111;max-width:560px;margin:auto">
  <div style="text-align:center;padding:14px 16px 8px;border:1px solid #e3e0ef;border-bottom:0;border-radius:12px 12px 0 0;background:#fff"><a href="${SITE}"><img src="${SITE}mail-logo.png" width="210" alt="סולמאות" style="display:inline-block;width:210px;max-width:70%;height:auto;border:0"></a></div>
  <div style="background:#3730a3;height:4px;line-height:4px;font-size:0">&nbsp;</div>
  <div style="border:1px solid #e3e0ef;border-top:0;padding:14px 16px;border-radius:0 0 12px 12px">${lines.map((l) => l ? esc(l) : "&nbsp;").join("<br>")}
  <p style="margin-top:16px"><a href="${SITE}">ללוח הניהול בסולמאות</a></p>
  <p style="font-size:12px;color:#666">אפשר לבחור אילו עדכונים יגיעו בלוח הניהול, בלשונית גיבויים.</p></div></div>`;
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "סולמאות", email: sender }, to: [{ email: ADMIN }], subject, htmlContent: html }) });
    return r.ok ? { ok: true } : { ok: false, why: "brevo " + r.status };
  } catch (e) { return { ok: false, why: String(e).slice(0, 120) }; }
}
/* every update goes by email, and also by WhatsApp once it is connected */
async function notify(c: Any, text: string): Promise<{ ok: boolean; why?: string; mail?: boolean; wa?: boolean }> {
  const w = await cfg(c), k = await creds(c);
  const m = w.mail !== false ? await mail(text) : { ok: false, why: "mail_off" };
  const a = k.key && w.wa !== false ? await send(text) : { ok: false, why: "wa_off" };
  return { ok: m.ok || a.ok, mail: m.ok, wa: a.ok, why: m.ok || a.ok ? undefined : (m.why + " / " + a.why) };
}

async function cfg(c: Any): Promise<Any> { const r = await c.from("app_config").select("value").eq("key", "wa").maybeSingle(); return (r.data && r.data.value) || {}; }
const on = (w: Any, k: string) => w.on !== false && w[k] !== false;

async function event(c: Any, b: Any): Promise<string | null> {
  const w = await cfg(c), t = String(b.type || "");
  if (t === "signup" && on(w, "signup")) {
    const r = await c.from("profiles").select("full_name,email,status,job,created_at").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const p = r.data; if (p.email === ADMIN) return null;
    return "👤 נרשם משתמש חדש בסולמאות" + (p.status === "pending" ? " וממתין לאישור שלך." : ".") + "\nהפרטים בלוח הניהול.";
  }
  if ((t === "join" || t === "join_done") && on(w, "join")) {
    const r = await c.from("join_requests").select("status").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const j = r.data;
    return t === "join" ? "📝 בקשת הצטרפות חדשה.\nהפרטים והאישור בלוח הניהול." : "✅ מישהו שאישרת השלים את ההרשמה לסולמאות.";
  }
  if (t === "login" && on(w, "login")) {
    const r = await c.from("usage_events").select("at,user_id,sid,role,dev").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const e = r.data, prof = e.user_id ? await c.from("profiles").select("full_name,email").eq("id", e.user_id).maybeSingle() : { data: null };
    if (prof.data && prof.data.email === ADMIN) return null;
    const since = new Date(new Date(e.at).getTime() - 30 * 60000).toISOString();
    const prev = await c.from("usage_events").select("id", { count: "exact", head: true }).eq("user_id", e.user_id).eq("role", e.role).neq("sid", e.sid).gte("at", since).lt("at", e.at);
    if ((prev.count || 0) > 0) return null;
    const dev = ({ m: "טלפון", t: "טאבלט", d: "מחשב" } as Any)[e.dev] || "";
    return (e.role === "student" ? "📚 תלמיד נכנס ללמידה" : "🔑 " + ROLE[e.role] + " נכנס/ה לאתר") + " · " + hm(e.at) + (dev ? " · " + dev : "");
  }
  if (t === "feedback" && on(w, "feedback")) {
    const r = await c.from("feedback").select("rating").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const f = r.data;
    return "💬 פנייה חדשה מהאתר" + (f.rating ? " (דירוג " + f.rating + "/5)" : "") + ".\nלקריאה בלוח הניהול.";
  }
  if (t === "daily" && on(w, "daily")) return await daily(c);
  return null;
}

async function daily(c: Any): Promise<string> {
  const now = new Date(), il = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jerusalem" }));
  const off = now.getTime() - il.getTime(), start = new Date(new Date(il.getFullYear(), il.getMonth(), il.getDate()).getTime() + off).toISOString();
  const ev = await c.from("usage_events").select("user_id,sid,view,role").gte("at", start).limit(20000);
  const E: Any[] = ev.data || [];
  const sess = (role: string) => new Set(E.filter((x) => x.role === role).map((x) => x.sid)).size;
  const users = (role: string) => new Set(E.filter((x) => x.role === role).map((x) => x.user_id)).size;
  const views = (v: string[]) => E.filter((x) => v.indexOf(x.view) >= 0).length;
  const cnt = async (tbl: string, col: string) => { const r = await c.from(tbl).select("*", { count: "exact", head: true }).gte(col, start); return r.count || 0; };
  const signups = await cnt("profiles", "created_at"), joins = await cnt("join_requests", "created_at"), fb = await cnt("feedback", "created_at");
  const pend = await c.from("profiles").select("*", { count: "exact", head: true }).eq("status", "pending");
  const jp = await c.from("join_requests").select("*", { count: "exact", head: true }).eq("status", "pending");
  const lines = [
    "📊 סיכום יומי בסולמאות · " + il.toLocaleDateString("he-IL"),
    "",
    "מורים שנכנסו: " + users("teacher"),
    "כניסות של תלמידים: " + sess("student"),
    "קריאת סיפורים: " + views(["read"]) + " · משחקים: " + views(["gplay"]) + " · דפי עבודה: " + views(["wsdo"]) + " · כתיבה: " + views(["wdo"]),
    "",
    "נרשמים חדשים היום: " + signups + " · בקשות הצטרפות: " + joins + " · פניות: " + fb,
  ];
  const waiting = (pend.count || 0) + (jp.count || 0);
  if (waiting) lines.push("⏳ ממתינים לאישור שלך: " + waiting);
  if (!E.length && !signups && !joins && !fb) lines.splice(2, lines.length - 2, "לא הייתה פעילות היום.");
  return lines.join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out({ ok: true });
  const c = db();
  let b: Any = {}; try { b = await req.json(); } catch (_) { b = {}; }
  const ck = await c.from("server_keys").select("v").eq("k", "cron").maybeSingle(), cronKey = (ck.data && ck.data.v) || "";
  if (cronKey && req.headers.get("x-cron-key") === cronKey) {
    const text = await event(c, b);
    if (!text) return out({ ok: true, sent: false });
    const r = await notify(c, text);
    return out({ ...r, sent: r.ok });
  }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return out({ error: "unauthorized" }, 401);
  const u = await c.auth.getUser(tok);
  if (!u.data || !u.data.user || u.data.user.email !== ADMIN) return out({ error: "forbidden" }, 403);
  if (b.action === "test") return out(await notify(c, "✅ הודעת בדיקה מסולמאות\nאם קיבלת אותה, העדכונים האוטומטיים עובדים."));
  if (b.action === "daily_now") return out(await notify(c, await daily(c)));
  if (b.action === "status") { const k = await creds(c); return out({ ok: true, ready: !!(k.key && k.phone), phone: k.phone ? k.phone.slice(0, 4) + "…" + k.phone.slice(-3) : "" }); }
  if (b.action === "setkey") {
    const key = String(b.apikey || "").trim();
    if (!/^[A-Za-z0-9_-]{3,40}$/.test(key)) return out({ error: "bad_key" }, 400);
    await c.from("server_keys").upsert({ k: "wa_apikey", v: key }, { onConflict: "k" });
    if (b.phone) { const ph = String(b.phone).replace(/[^\d+]/g, ""); if (/^\+\d{8,15}$/.test(ph)) await c.from("server_keys").upsert({ k: "wa_phone", v: ph }, { onConflict: "k" }); }
    const r = await send("✅ ההתראות של סולמאות חוברו לוואטסאפ שלך.");
    return out({ ok: r.ok, why: r.why });
  }
  return out({ error: "bad_request" }, 400);
});
