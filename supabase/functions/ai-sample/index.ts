// ai-sample: lets the website use an AI model for the same checks the Claude version does
// (reading a photographed notebook page, writing feedback). Engines, with keys kept only here:
//  - Claude (secret ANTHROPIC_API_KEY; model CLAUDE_MODEL, default claude-sonnet-5-5) – used first when its key is set,
//  - Google Gemini (secret GEMINI_API_KEY) – otherwise, and as a fallback if Claude fails.
// Without any key it answers { on: false } and the site keeps its manual tools. Only signed-in accounts may call it, with a daily cap per account.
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
  const key = Deno.env.get("GEMINI_API_KEY") || "", akey = Deno.env.get("ANTHROPIC_API_KEY") || "";
  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: who } = await db.auth.getUser(jwt);
    const u = who?.user;
    if (!u) return out({ error: "not_signed_in" });
    const pr = await db.from("profiles").select("status").eq("id", u.id).maybeSingle(); if (!pr.data || pr.data.status !== "approved") return out({ error: "not_approved" });
    const body = await req.json();
    if (body && body.ping) return out({ on: !!(key || akey), daily: DAILY, engine: akey ? "claude" : "gemini" });
    if (!key && !akey) return out({ error: "not_configured" });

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

    /* Claude first, when its key is set */
    if (akey) {
      try {
        const msgs: { role: string; content: unknown[] }[] = contents.map((c) => {
          const cc = c as { role: string; parts: { text?: string; inline_data?: { mime_type: string; data: string } }[] };
          const blocks: unknown[] = [];
          for (const p of cc.parts) {
            if (p.inline_data) blocks.push({ type: "image", source: { type: "base64", media_type: p.inline_data.mime_type, data: p.inline_data.data } });
            else if (p.text) blocks.push({ type: "text", text: p.text });
          }
          return { role: cc.role === "model" ? "assistant" : "user", content: blocks };
        });
        /* images before the instructions read best */
        const lastU = msgs[msgs.length - 1];
        if (lastU && lastU.role === "user") lastU.content.sort((x, y) => ((x as { type: string }).type === "image" ? 0 : 1) - ((y as { type: string }).type === "image" ? 0 : 1));
        const cm = Deno.env.get("CLAUDE_MODEL") || "claude-sonnet-5-5";
        const ar = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-api-key": akey, "anthropic-version": "2023-06-01" },
          body: JSON.stringify({ model: cm, max_tokens: 8000, temperature: 0.2,
            system: body.json ? "Answer with JSON only, with no text before or after it." : undefined, messages: msgs }),
        });
        if (ar.ok) {
          const aj = await ar.json();
          const text = ((aj.content || []) as { type: string; text?: string }[]).filter((b) => b.type === "text").map((b) => b.text || "").join("");
          const u3 = aj.usage || {};
          console.log("ai-sample ok", cm, imgs.length, text.length, aj.stop_reason || "", "in", u3.input_tokens || 0, "out", u3.output_tokens || 0,
            body.json ? (/"legible"\s*:\s*false/.test(text) ? "legible:false" : "") : "");
          if (text.trim()) return out({ text, model: cm });
        } else console.log("ai-sample claude", cm, ar.status, (await ar.text()).slice(0, 300));
      } catch (e) { console.log("ai-sample claude error", String(e).slice(0, 200)); }
      if (!key) return out({ error: "upstream_error" });
    }

    /* reading handwriting: the strong Flash models first; the light model is kept for last, with full thinking, when the others are busy */
    const models = (imgs.length
      ? [Deno.env.get("GEMINI_IMAGE_MODEL") || "", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"]
      : [Deno.env.get("GEMINI_MODEL") || "", "gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash"]).filter((x, i, a) => x && a.indexOf(x) === i);
    const t0 = Date.now();
    let last = "", busy = 0, limited = 0;
    const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
    for (const model of models) {
      /* images: high detail and medium thinking (a full page within the time limit; the light model, which is fast, thinks fully);
         text: little thinking. The whole call must end within about two minutes, so each request gets what is left of 110 seconds.
         If a model refuses these settings, the same model is asked again with plain settings. */
      const left = 110000 - (Date.now() - t0);
      if (left < 15000) { last = last || "time"; break; }
      const lite = /lite/.test(model);
      if (imgs.length && !lite && left < 50000) continue; /* keep time for the light model */
      const base = { maxOutputTokens: 24000, ...(body.json ? { responseMimeType: "application/json" } : {}) };
      const tries = [
        { ...base, ...(imgs.length ? { mediaResolution: "MEDIA_RESOLUTION_HIGH" } : {}), thinkingConfig: { thinkingLevel: imgs.length ? (lite ? "high" : "medium") : "low" } },
        base,
      ];
      let res: Response | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
      for (const gc of tries) {
        try {
          res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({ contents, generationConfig: gc }),
            signal: AbortSignal.timeout(Math.max(10000, lite ? Math.min(45000, 110000 - (Date.now() - t0)) : Math.min(80000, 110000 - (Date.now() - t0) - (imgs.length ? 35000 : 0)))),
          });
        } catch (e) { console.log("ai-sample timeout or network", model, String(e).slice(0, 120)); res = new Response("timeout", { status: 504 }); }
        if (res.status !== 400 || gc === tries[tries.length - 1]) break;
        console.log("ai-sample settings refused", model, (await res.text()).slice(0, 200));
      }
      /* a busy model (503 and the like) is asked once more after a short wait, then the next model is tried */
      if (res && res.status >= 500 && res.status !== 504 && attempt === 0 && 110000 - (Date.now() - t0) > 40000) { console.log("ai-sample busy, retrying", model, res.status); await res.text().catch(() => ""); await wait(1500); continue; }
      break;
      }
      const r = res!;
      if (r.status === 404 || r.status === 400) { last = "model_" + r.status; console.log("ai-sample model refused", model, r.status, (await r.text()).slice(0, 300)); continue; }
      if (r.status === 429) { limited++; last = "rate_limited"; console.log("ai-sample limited", model, (await r.text()).slice(0, 200)); continue; }
      if (r.status >= 500) { busy++; last = "busy"; console.log("ai-sample busy, next model", model, r.status, (await r.text()).slice(0, 200)); continue; }
      if (!r.ok) { console.log("ai-sample upstream", model, r.status, (await r.text()).slice(0, 300)); last = "upstream_" + r.status; continue; }
      const j = await r.json();
      const c0 = j.candidates && j.candidates[0];
      const text = ((c0 && c0.content && c0.content.parts) || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || "").join("");
      const fin = (c0 && c0.finishReason) || "", u2 = j.usageMetadata || {};
      console.log("ai-sample ok", model, imgs.length, text.length, fin, "in", u2.promptTokenCount || 0, "think", u2.thoughtsTokenCount || 0, "out", u2.candidatesTokenCount || 0,
        body.json ? (/"legible"\s*:\s*false/.test(text) ? "legible:false" : "") : "");
      if (fin === "MAX_TOKENS" && !text.trim()) { last = "max_tokens"; continue; }
      return out({ text, model, finish: fin });
    }
    if (limited && !busy) return out({ error: "rate_limited" });
    return out({ error: busy ? "busy" : "upstream_error", detail: last });
  } catch (e) {
    console.log("ai-sample error", String(e).slice(0, 300));
    return out({ error: "server" });
  }
});
