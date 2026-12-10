// wa-notify: WhatsApp updates to the site owner through CallMeBot (free, personal use).
//  - header x-cron-key (matching server_keys "cron", readable only by the server): events from database triggers and the daily summary.
//      body { type: "signup" | "join" | "join_done" | "login" | "feedback", id } or { type: "daily" }
//  - signed-in admin (Authorization: Bearer <user token>): { action: "test" | "daily_now" | "status" | "setkey" }.
// Settings: app_config "wa" { on, signup, join, login, feedback, daily } (missing = on).
// Key and phone: server_keys "wa_apikey" / "wa_phone" (readable only by the server), set by the admin from the site.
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

async function cfg(c: Any): Promise<Any> { const r = await c.from("app_config").select("value").eq("key", "wa").maybeSingle(); return (r.data && r.data.value) || {}; }
const on = (w: Any, k: string) => w.on !== false && w[k] !== false;

async function event(c: Any, b: Any): Promise<string | null> {
  const w = await cfg(c), t = String(b.type || "");
  if (t === "signup" && on(w, "signup")) {
    const r = await c.from("profiles").select("full_name,email,status,job,created_at").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const p = r.data; if (p.email === ADMIN) return null;
    return "👤 נרשם משתמש חדש בסולמאות\n" + cut(p.full_name || "ללא שם", 60) + (p.email ? " · " + p.email : "") + (p.status === "pending" ? "\nממתין לאישור שלך בלוח הניהול." : "");
  }
  if ((t === "join" || t === "join_done") && on(w, "join")) {
    const r = await c.from("join_requests").select("name,email,status").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const j = r.data;
    return t === "join" ? "📝 בקשת הצטרפות חדשה\n" + cut(j.name, 60) + (j.email ? " · " + j.email : "") + "\nאפשר לאשר אותה בלוח הניהול." : "✅ הצטרפות הושלמה\n" + cut(j.name, 60) + (j.email ? " · " + j.email : "") + " השלים/ה את ההרשמה.";
  }
  if (t === "login" && on(w, "login")) {
    const r = await c.from("usage_events").select("at,user_id,sid,role,dev").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const e = r.data, prof = e.user_id ? await c.from("profiles").select("full_name,email").eq("id", e.user_id).maybeSingle() : { data: null };
    if (prof.data && prof.data.email === ADMIN) return null;
    const since = new Date(new Date(e.at).getTime() - 30 * 60000).toISOString();
    const prev = await c.from("usage_events").select("id", { count: "exact", head: true }).eq("user_id", e.user_id).eq("role", e.role).neq("sid", e.sid).gte("at", since).lt("at", e.at);
    if ((prev.count || 0) > 0) return null;
    const who = prof.data ? (prof.data.full_name || prof.data.email) : "משתמש";
    const dev = ({ m: "טלפון", t: "טאבלט", d: "מחשב" } as Any)[e.dev] || "";
    return e.role === "student" ? "📚 תלמיד נכנס ללמידה (בחשבון של " + cut(who, 50) + ") · " + hm(e.at) + (dev ? " · " + dev : "") : "🔑 " + ROLE[e.role] + " נכנס/ה: " + cut(who, 50) + " · " + hm(e.at) + (dev ? " · " + dev : "");
  }
  if (t === "feedback" && on(w, "feedback")) {
    const r = await c.from("feedback").select("name,role,email,phone,rating,body").eq("id", b.id).maybeSingle(); if (!r.data) return null;
    const f = r.data;
    return "💬 פנייה חדשה מהאתר\n" + cut(f.name || "ללא שם", 60) + (f.role ? " (" + cut(f.role, 30) + ")" : "") + (f.phone ? "\nטלפון: " + cut(f.phone, 20) : "") + (f.email ? "\nמייל: " + cut(f.email, 80) : "") + (f.rating ? "\nדירוג: " + f.rating + "/5" : "") + "\n\n" + cut(f.body, 600);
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
  const tIds = [...new Set(E.filter((x) => x.role === "teacher").map((x) => x.user_id))].filter(Boolean).slice(0, 12);
  let tNames: string[] = [];
  if (tIds.length) { const r = await c.from("profiles").select("full_name,email").in("id", tIds); tNames = (r.data || []).filter((p: Any) => p.email !== ADMIN).map((p: Any) => p.full_name || p.email); }
  const cnt = async (tbl: string, col: string) => { const r = await c.from(tbl).select("*", { count: "exact", head: true }).gte(col, start); return r.count || 0; };
  const signups = await cnt("profiles", "created_at"), joins = await cnt("join_requests", "created_at"), fb = await cnt("feedback", "created_at");
  const pend = await c.from("profiles").select("*", { count: "exact", head: true }).eq("status", "pending");
  const jp = await c.from("join_requests").select("*", { count: "exact", head: true }).eq("status", "pending");
  const lines = [
    "📊 סיכום יומי בסולמאות · " + il.toLocaleDateString("he-IL"),
    "",
    "מורים שנכנסו: " + users("teacher") + (tNames.length ? " (" + tNames.map((n) => cut(n, 30)).join(", ") + ")" : ""),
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
    const r = await send(text);
    return out({ ok: r.ok, sent: r.ok, why: r.why });
  }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return out({ error: "unauthorized" }, 401);
  const u = await c.auth.getUser(tok);
  if (!u.data || !u.data.user || u.data.user.email !== ADMIN) return out({ error: "forbidden" }, 403);
  if (b.action === "test") { const r = await send("✅ הודעת בדיקה מסולמאות. אם קיבלת אותה, ההתראות בוואטסאפ עובדות."); return out({ ok: r.ok, why: r.why }); }
  if (b.action === "daily_now") { const r = await send(await daily(c)); return out({ ok: r.ok, why: r.why }); }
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
