// admin-delete-user: the site admin permanently deletes one account.
// Deleting the auth user removes, by cascade, the profile, all learners and their data, the
// messages with the admin, encryption keys and sharing. Voice recordings are removed from storage here.
// Feedback and usage events stay, without the link to the account.
// verify_jwt is off because the site uses a publishable (non-JWT) key; the admin's session token is checked below.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ADMIN = "yz28092000@gmail.com";
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: who } = await db.auth.getUser(jwt);
    const me = who?.user;
    if (!me || String(me.email || "").toLowerCase() !== ADMIN || !me.email_confirmed_at) return out({ error: "not_allowed" });

    const { id, email } = await req.json();
    if (!id || id === me.id) return out({ error: "bad_target" });
    const { data: tgt } = await db.auth.admin.getUserById(String(id));
    const u = tgt?.user;
    if (!u) return out({ error: "not_found" });
    if (String(u.email || "").toLowerCase() === ADMIN) return out({ error: "bad_target" });
    if (String(email || "").toLowerCase() !== String(u.email || "").toLowerCase()) return out({ error: "mismatch" });

    // voice recordings live under voice/<owner id>/
    try {
      for (let i = 0; i < 50; i++) {
        const { data: files } = await db.storage.from("voice").list(u.id, { limit: 100 });
        if (!files || !files.length) break;
        await db.storage.from("voice").remove(files.map((f) => u.id + "/" + f.name));
        if (files.length < 100) break;
      }
    } catch (_e) { /* storage is best effort */ }

    // learner recordings live under recordings/<owner id>/<learner id>/
    try {
      const { data: dirs } = await db.storage.from("recordings").list(u.id, { limit: 1000 });
      for (const d of dirs || []) for (let i = 0; i < 50; i++) {
        const dir = u.id + "/" + d.name, { data: files } = await db.storage.from("recordings").list(dir, { limit: 100 });
        if (!files || !files.length) break;
        await db.storage.from("recordings").remove(files.map((f) => dir + "/" + f.name));
        if (files.length < 100) break;
      }
    } catch (_e) { /* storage is best effort */ }

    await db.from("join_requests").update({ status: "rejected", token: null }).ilike("email", u.email || "").in("status", ["pending", "approved"]);
    const { error } = await db.auth.admin.deleteUser(u.id);
    if (error) return out({ error: "delete_failed", detail: error.message });
    return out({ ok: true });
  } catch (_e) {
    return out({ error: "server" });
  }
});
