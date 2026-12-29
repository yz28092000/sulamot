// learner: a learner enters from any computer with his name and his six-digit code.
// Nobody is signed in there, so everything passes through this function: it checks the code, limits the attempts,
// returns only what the learner's screens need, and saves only what a learner may change.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { clean, nameFits, norm, overlay, pick } from "./core.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer)).map((x) => x.toString(16).padStart(2, "0")).join("");
/* keyed, so an address or a name cannot be worked out from the table */
async function mac(s: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("learner|" + s)));
}
const HOUR = 3600e3, TTL = 12 * HOUR;
const LIMITS: [string | null, number, number][] = [["ip", 0.25 * HOUR, 15], ["nm", HOUR, 10], ["nm", 24 * HOUR, 20], [null, HOUR, 300]];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  try {
    const raw = await req.text(); if (raw.length > 4_000_000) return out({ error: "big" });
    const b = JSON.parse(raw);

    if (b.a === "login") {
      const name = norm(b.name).slice(0, 60), code = String(b.code || "").replace(/\D/g, "");
      if (name.length < 2 || code.length !== 6) return out({ error: "bad" });
      const now = Date.now(), ip = await mac("ip|" + (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?")), nm = await mac("nm|" + name.split(" ")[0]);
      /* the attempt is written before it is checked, so many at once are counted too */
      const { data: tr, error: te } = await admin.from("learner_tries").insert({ ip, nm }).select("id").single();
      if (te || !tr) return out({ error: "server" });
      for (const [col, ms, max] of LIMITS) {
        let q = admin.from("learner_tries").select("id", { count: "exact", head: true }).eq("ok", false).gte("at", new Date(now - ms).toISOString());
        if (col) q = q.eq(col, col === "ip" ? ip : nm);
        const { count, error } = await q; if (error || (count || 0) > max) return out({ error: error ? "server" : "slow" });
      }
      const { data: rows, error: re } = await admin.from("user_data").select("owner_id,k,v,updated_at").like("k", "kx-class-%#%").eq("v->>hc", code).limit(5);
      if (re) return out({ error: "server" });
      const hit = (rows || []).filter((r) => nameFits(r.v, name)); if (hit.length !== 1) return out({ error: "bad" });
      const r = hit[0], { data: pr } = await admin.from("profiles").select("status").eq("id", r.owner_id).maybeSingle();
      if (!pr || pr.status !== "approved") return out({ error: "bad" });
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      const { error: se } = await admin.from("learner_sessions").insert({ h: await mac("t|" + token), owner_id: r.owner_id, k: r.k, c: await mac("c|" + code), expires_at: new Date(now + TTL).toISOString() });
      if (se) return out({ error: "server" });
      await admin.from("learner_tries").update({ ok: true }).eq("id", tr.id);
      await admin.from("learner_tries").delete().lt("at", new Date(now - 48 * HOUR).toISOString());
      await admin.from("learner_sessions").delete().lt("expires_at", new Date(now).toISOString());
      return out({ token, id: r.k.split("#")[1], v: pick(r.v), ver: r.updated_at });
    }

    const token = String(b.token || ""); if (!/^[0-9a-f]{64}$/.test(token)) return out({ error: "ended" });
    const h = await mac("t|" + token);
    if (b.a === "out") { await admin.from("learner_sessions").delete().eq("h", h); return out({ ok: true }); }
    const { data: s, error: e1 } = await admin.from("learner_sessions").select("owner_id,k,c,expires_at").eq("h", h).maybeSingle();
    if (e1) return out({ error: "server" });
    if (!s || new Date(s.expires_at).getTime() < Date.now()) return out({ error: "ended" });
    const { data: r, error: e2 } = await admin.from("user_data").select("v,updated_at").eq("owner_id", s.owner_id).eq("k", s.k).maybeSingle();
    if (e2) return out({ error: "server" });
    const { data: pr, error: e3 } = await admin.from("profiles").select("status").eq("id", s.owner_id).maybeSingle();
    if (e3) return out({ error: "server" });
    /* the learner was deleted, the teacher's account was closed, or the code was replaced */
    if (!r || pr?.status !== "approved" || (await mac("c|" + String(r.v?.hc || ""))) !== s.c) { await admin.from("learner_sessions").delete().eq("h", h); return out({ error: "ended" }); }

    if (b.a === "load") return out(b.ver === r.updated_at ? { same: true, ver: r.updated_at } : { id: s.k.split("#")[1], v: pick(r.v), ver: r.updated_at });
    if (b.a === "save") {
      if (!b.v || typeof b.v !== "object" || Array.isArray(b.v)) return out({ error: "bad" });
      if (b.ver !== r.updated_at) return out({ conflict: true, v: pick(r.v), ver: r.updated_at });
      const { data: up, error } = await admin.from("user_data").update({ v: overlay(r.v, b.v) }).eq("owner_id", s.owner_id).eq("k", s.k).eq("updated_at", r.updated_at).select("updated_at");
      if (error) return out({ error: "server" });
      return out(up && up.length ? { ok: true, ver: up[0].updated_at } : { conflict: true });
    }
    if (b.a === "file") {
      const x = pick(r.v).fls.find((y: { id: string }) => y.id === clean(String(b.ref || ""), "ref")); if (!x?.path || String(x.path).includes("..")) return out({ error: "gone" });
      const { data: u, error } = await admin.storage.from("recordings").createSignedUrl(x.path, 300);
      return out(error || !u ? { error: "gone" } : { url: u.signedUrl });
    }
    return out({ error: "method" });
  } catch (_e) { return out({ error: "server" }); }
});
