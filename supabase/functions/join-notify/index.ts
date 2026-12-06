// join-notify: the admin approves a join request and the personal link is emailed automatically
// through Brevo (free plan). Needs two secrets: BREVO_API_KEY, and BREVO_SENDER (the sender address
// verified in Brevo). Without them it still approves, and answers sent:false so the site falls back to Gmail.
// verify_jwt is off because the site uses a publishable (non-JWT) key; the admin's session token is checked below.
// The link is sent only after the approval and its token are saved, so a link that goes out always works.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ADMIN = "yz28092000@gmail.com";
const SITE = Deno.env.get("SITE_URL") || "https://yz28092000.github.io/sulamot/";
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
    if (!u || String(u.email || "").toLowerCase() !== ADMIN || !u.email_confirmed_at) { console.log("join-notify: not_allowed", u ? u.email : "no user"); return out({ error: "not_allowed" }); }

    const { id } = await req.json();
    const { data: rq } = await db.from("join_requests").select("id,name,email,status,token").eq("id", String(id || "")).maybeSingle();
    if (!rq || (rq.status !== "pending" && rq.status !== "approved")) { console.log("join-notify: not_found", id); return out({ error: "not_found" }); }
    let token = rq.token;
    if (rq.status === "pending" || !token) {
      token = token || crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      const up = await db.from("join_requests").update({ status: "approved", approved_at: new Date().toISOString(), token }).eq("id", rq.id).select("token").maybeSingle();
      if (up.error || !up.data || up.data.token !== token) { console.log("join-notify: approve_failed", up.error ? up.error.message : "no row"); return out({ error: "approve_failed" }); }
    }

    const key = Deno.env.get("BREVO_API_KEY"), sender = Deno.env.get("BREVO_SENDER");
    if (!key || !sender) { console.log("join-notify: no mail service"); return out({ ok: true, token, sent: false, reason: "no_mail_service" }); }

    const link = SITE + "?join=" + token, name = rq.name || "";
    const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f1b33;max-width:560px">
<p>שלום ${esc(name)},</p><p>בקשת ההצטרפות שלך לסולמאות אושרה.</p>
<p>כדי להשלים את ההרשמה נכנסים לקישור האישי, בוחרים תפקיד וסיסמה, ומתחילים:</p>
<p><a href="${link}" style="display:inline-block;background:#6b4dff;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold">השלמת ההרשמה</a></p>
<p style="font-size:14px;color:#555">אם הכפתור לא נפתח, מעתיקים את הקישור הזה לדפדפן:<br><span dir="ltr">${link}</span></p>
<p style="font-size:14px;color:#555">הקישור אישי ומתאים לכתובת המייל הזאת בלבד. הוא בתוקף 30 יום.</p><p>בברכה,<br>צוות סולמאות</p></div>`;
    const text = `שלום ${name},\n\nבקשת ההצטרפות שלך לסולמאות אושרה.\nכדי להשלים את ההרשמה נכנסים לקישור האישי, בוחרים תפקיד וסיסמה, ומתחילים:\n${link}\n\nהקישור אישי ומתאים לכתובת המייל הזאת בלבד. הוא בתוקף 30 יום.\n\nבברכה,\nצוות סולמאות`;
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "סולמאות", email: sender }, to: [{ email: rq.email, name }], replyTo: { email: ADMIN }, subject: "בקשת ההצטרפות שלך לסולמאות אושרה", htmlContent: html, textContent: text }),
    });
    if (!r.ok) { const t = await r.text(); console.log("join-notify: brevo", r.status, t.slice(0, 300)); return out({ ok: true, token, sent: false, reason: "send_failed", detail: t.slice(0, 300) }); }
    await db.from("join_requests").update({ sent_at: new Date().toISOString() }).eq("id", rq.id);
    console.log("join-notify: sent");
    return out({ ok: true, token, sent: true });
  } catch (e) {
    console.log("join-notify: server error", String(e));
    return out({ error: "server" });
  }
});
