// google-join: registration of a person who chose a Google account and has no account in Sulamot yet.
//   { action: "finish", name, job, insts, terms: true }  - by the person (session token of the Google sign-in)
//        -> { ok, status: "approved" | "pending" }   approved only if the admin already approved a request with this address
//   { action: "approve", id }  - by the admin: approves the account and tells the person by email (Brevo) -> { ok, sent }
// verify_jwt is off because the site uses a publishable (non-JWT) key; the session token is checked below.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ADMIN = "yz28092000@gmail.com";
const SITE = Deno.env.get("SITE_URL") || "https://yz28092000.github.io/sulamot/";
const JOBS = ["parent", "teacher", "sped", "slp", "ot", "principal"];
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: who } = await db.auth.getUser(jwt);
    const u = who?.user;
    if (!u || !u.email || !u.email_confirmed_at) return out({ error: "not_signed_in" });
    const b = await req.json(), email = String(u.email).toLowerCase(), now = new Date().toISOString();

    if (b.action === "approve") {
      if (email !== ADMIN) return out({ error: "not_allowed" });
      const { data: p } = await db.from("profiles").select("id,email,full_name,status").eq("id", String(b.id || "")).maybeSingle();
      if (!p) return out({ error: "not_found" });
      const up = await db.from("profiles").update({ status: "approved", status_at: now }).eq("id", p.id);
      if (up.error) return out({ error: "approve_failed" });
      const key = Deno.env.get("BREVO_API_KEY"), sender = Deno.env.get("BREVO_SENDER");
      if (!key || !sender || p.status === "approved") return out({ ok: true, sent: false });
      const name = p.full_name || "";
      const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#16214F;max-width:560px">
<p>שלום ${esc(name)},</p><p>בקשת ההצטרפות שלך לסולמאות אושרה, והחשבון פתוח.</p>
<p>נכנסים לאתר ולוחצים על ״המשך עם Google״, עם אותו חשבון Google:</p>
<p><a href="${SITE}" style="display:inline-block;background:#1B2A63;color:#fff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:bold">כניסה לסולמאות</a></p><p>בברכה,<br>צוות סולמאות</p></div>`;
      const text = `שלום ${name},\n\nבקשת ההצטרפות שלך לסולמאות אושרה, והחשבון פתוח.\nנכנסים לאתר ולוחצים על "המשך עם Google", עם אותו חשבון Google:\n${SITE}\n\nבברכה,\nצוות סולמאות`;
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "סולמאות", email: sender }, to: [{ email: p.email, name: name || p.email }], replyTo: { email: ADMIN }, subject: "החשבון שלך בסולמאות אושר", htmlContent: html, textContent: text }),
      });
      if (!r.ok) console.log("google-join: brevo", r.status);
      return out({ ok: true, sent: r.ok });
    }

    if (b.action !== "finish") return out({ error: "bad_input" });
    const ids = (u.identities || []).map((i) => i.provider);
    if (!ids.includes("google")) return out({ error: "not_google" });
    const { data: pr } = await db.from("profiles").select("status").eq("id", u.id).maybeSingle();
    if (!pr) return out({ error: "not_found" });
    if (pr.status !== "new") return out({ ok: true, status: pr.status });

    const name = String(b.name || "").replace(/\s+/g, " ").trim(), job = String(b.job || "");
    if (!name || name.length > 80 || !JOBS.includes(job) || b.terms !== true) return out({ error: "bad_input" });
    const seen = new Set<string>();
    const insts = (Array.isArray(b.insts) ? b.insts : []).map((x: unknown) => String(x || "").replace(/\s+/g, " ").trim().slice(0, 60)).filter((x: string) => x.length >= 2 && !seen.has(x) && (seen.add(x), true)).slice(0, 10);
    if (job === "principal" && !insts.length) return out({ error: "bad_input" });

    /* somebody else could have opened an account with this address and a password of his own before its owner came
       with Google: that password and any other open session stop working */
    const meta = { ...(u.user_metadata || {}), full_name: name, job, terms_ok: now, terms_ver: "2026-12-03" };
    const foreign = ids.some((x) => x !== "google");
    const { error: ue } = await db.auth.admin.updateUserById(u.id, foreign ? { user_metadata: meta, password: "Aa1" + crypto.randomUUID() + crypto.randomUUID().slice(0, 20) } : { user_metadata: meta });
    if (ue) return out({ error: "server" });
    if (foreign) await db.auth.admin.signOut(jwt, "others");

    const { data: rq } = await db.from("join_requests").select("id,status,approved_at").eq("email", email).in("status", ["pending", "approved"]);
    const good = (rq || []).some((r) => r.status === "approved" && r.approved_at && Date.now() - new Date(r.approved_at).getTime() < 30 * 864e5);
    const status = good || email === ADMIN ? "approved" : "pending";
    const sv = await db.from("profiles").update({ full_name: name, job, status, status_at: now }).eq("id", u.id);
    if (sv.error) return out({ error: "server" });
    for (const r of rq || []) await db.from("join_requests").update(r.status === "approved" ? { status: "done", done_at: now, token: null } : { status: "done" }).eq("id", r.id);
    if (insts.length) await db.from("inst_members").upsert(insts.map((inst: string) => ({ inst, user_id: u.id, role: job === "principal" ? "principal" : "staff", ok: job !== "principal" })), { onConflict: "inst,user_id" });
    return out({ ok: true, status });
  } catch (e) {
    console.log("google-join: server error", String(e));
    return out({ error: "server" });
  }
});
