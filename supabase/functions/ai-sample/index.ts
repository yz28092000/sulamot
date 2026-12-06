// ai-sample: lets the website use an AI model for the same checks the Claude version does
// (reading a photographed notebook page, writing feedback). It calls Google Gemini with a key kept
// only here (secret GEMINI_API_KEY). Without the key it answers { on: false } and the site keeps
// its manual tools. Only signed-in accounts may call it, with a daily cap per account.
// verify_jwt is off because the site uses a publishable (non-JWT) key; the session token is checked below.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const DAILY = 120;
const MAX_IMG = 4;
const MAX_IMG_B64 = 2_800_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  const key = Deno.env.get("GEMINI_API_KEY") || "";
  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: who } = await db.auth.getUser(jwt);
    const u = who?.user;
    if (!u) return out({ error: "not_signed_in" });
    const pr = await db.from("profiles").select("status").eq("id", u.id).maybeSingle(); if (!pr.data || pr.data.status !== "approved") return out({ error: "not_approved" });
    const body = await req.json();
    if (body && body.ping) return out({ on: !!key, daily: DAILY });
    if (!key) return out({ error: "not_configured" });

    const since = new Date(Date.now() - 86400000).toISOString();
    const { count } = await db.from("ai_calls").select("id", { count: "exact", head: true }).eq("user_id", u.id).gte("t", since);
    if ((count || 0) >= DAILY) return out({ error: "rate_limited" });

    const parts: unknown[] = [];
    const contents: unknown[] = [];
    if (Array.isArray(body.input)) {
      for (const m of body.input.slice(-20)) contents.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.content || "").slice(0, 60000) }] });
    } else parts.push({ text: String(body.input || "").slice(0, 60000) });
    const imgs = Array.isArray(body.images) ? body.images.slice(0, MAX_IMG) : [];
    for (const im of imgs) {
      const mime = /^image\/(jpeg|png|webp)$/.test(String(im.mime)) ? im.mime : "image/jpeg";
      const data = String(im.data || "");
      if (!data || data.length > MAX_IMG_B64 || !/^[A-Za-z0-9+/=]+$/.test(data)) return out({ error: "bad_image" });
      parts.push({ inline_data: { mime_type: mime, data } });
    }
    if (parts.length) {
      if (contents.length) (contents[contents.length - 1] as { parts: unknown[] }).parts.push(...parts);
      else contents.push({ role: "user", parts });
    }
    if (!contents.length) return out({ error: "empty" });

    await db.from("ai_calls").insert({ user_id: u.id, kind: imgs.length ? "image" : "text" });

    const models = [Deno.env.get("GEMINI_MODEL") || "", "gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash"].filter((x, i, a) => x && a.indexOf(x) === i);
    let last = "";
    for (const model of models) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents, generationConfig: { temperature: 0.2, maxOutputTokens: 4096, ...(body.json ? { responseMimeType: "application/json" } : {}) } }),
      });
      if (r.status === 404 || r.status === 400) { last = "model_" + r.status; console.log("ai-sample model refused", model, r.status, (await r.text()).slice(0, 300)); continue; }
      if (r.status === 429) return out({ error: "rate_limited" });
      if (!r.ok) { console.log("ai-sample upstream", model, r.status, (await r.text()).slice(0, 300)); return out({ error: "upstream_error" }); }
      const j = await r.json();
      const text = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map((p: { text?: string }) => p.text || "").join("");
      console.log("ai-sample ok", model, imgs.length, text.length);
      return out({ text, model });
    }
    return out({ error: "upstream_error", detail: last });
  } catch (e) {
    console.log("ai-sample error", String(e).slice(0, 300));
    return out({ error: "server" });
  }
});
