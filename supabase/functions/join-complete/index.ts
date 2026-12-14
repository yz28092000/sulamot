// join-complete: finishes a join request the admin approved.
// The visitor opens the personal link, picks a role and a password, and this function
// creates the account already confirmed and approved. The service key stays on the server.
// It also records the institutions the person named (a principal waits for the admin to verify).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const JOBS = ["parent", "teacher", "sped", "slp", "ot", "principal"];
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  try {
    const b = await req.json();
    const token = String(b.token || ""), name = String(b.name || "").trim(), job = String(b.job || ""), password = String(b.password || "");
    if (token.length < 40 || !name || name.length > 80 || !JOBS.includes(job) || password.length < 8 || !/\d/.test(password) || !/[^\d\s]/.test(password) || password.length > 72) return out({ error: "bad_input" });
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: rq } = await admin.from("join_requests").select("id,email,approved_at").eq("token", token).eq("status", "approved").maybeSingle();
    if (!rq || !rq.approved_at || Date.now() - new Date(rq.approved_at).getTime() > 30 * 864e5) return out({ error: "bad_token" });
    const now = new Date().toISOString();
    const { data: cu, error } = await admin.auth.admin.createUser({
      email: rq.email, password, email_confirm: true,
      user_metadata: { full_name: name, job, terms_ok: now, terms_ver: "2026-12-03" },
    });
    if (error || !cu?.user) return out({ error: /already|registered|exists/i.test(error?.message || "") ? "exists" : "create_failed" });
    await admin.from("profiles").update({ status: "approved", status_at: now, job, full_name: name }).eq("id", cu.user.id);
    await admin.from("join_requests").update({ status: "done", done_at: now, token: null }).eq("id", rq.id);
    /* institutions: staff join at once; a principal waits for the site admin to verify */
    const seen = new Set<string>();
    const insts = (Array.isArray(b.insts) ? b.insts : []).map((x: unknown) => String(x || "").replace(/\s+/g, " ").trim().slice(0, 60)).filter((x: string) => x.length >= 2 && !seen.has(x) && (seen.add(x), true)).slice(0, 10);
    if (insts.length) await admin.from("inst_members").upsert(insts.map((inst: string) => ({ inst, user_id: cu.user.id, role: job === "principal" ? "principal" : "staff", ok: job !== "principal" })), { onConflict: "inst,user_id" });
    return out({ ok: true, email: rq.email });
  } catch (_e) {
    return out({ error: "server" });
  }
});
