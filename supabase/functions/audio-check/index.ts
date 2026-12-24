// audio-check: listens to one learner recording (WAV, up to 4 minutes) with Google Gemini and returns what was heard, word for word,
// with short notes on clarity, expression and flow. The recording is only passed on for the check and is not kept here.
// Only signed-in approved accounts, within the same daily cap as ai-sample. verify_jwt is off because the site uses a publishable key; the session is checked below.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, "Content-Type": "application/json" } });
const DAILY = 120, MAX_B64 = 11_500_000;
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
    const pr = await db.from("profiles").select("status").eq("id", u.id).maybeSingle();
    if (!pr.data || pr.data.status !== "approved") return out({ error: "not_approved" });
    if (!key) return out({ error: "not_configured" });
    const b = await req.json();
    const data = String(b.data || ""), kind = b.kind === "song" ? "song" : b.kind === "story" ? "story" : "other", text = String(b.text || "").slice(0, 6000);
    if (!data || data.length > MAX_B64) return out({ error: "bad_audio" });
    const since = new Date(Date.now() - 86400000).toISOString();
    const { count } = await db.from("ai_calls").select("id", { count: "exact", head: true }).eq("user_id", u.id).gte("t", since);
    if ((count || 0) >= DAILY) return out({ error: "rate_limited" });
    await db.from("ai_calls").insert({ user_id: u.id, kind: "audio" });
    const prompt = `You are helping a Hebrew reading teacher. Listen to this recording of a learner (${kind === "song" ? "singing or reciting" : kind === "story" ? "reading aloud" : "speaking"}).
Write down in Hebrew letters, without vowel signs, EXACTLY what is heard, in order: keep mistakes, repeated words, half words and self-corrections as they were said. Never correct, complete or guess from the expected text. If a word cannot be understood write [?]. If there is no speech, return an empty string.
${text ? "The text the learner was meant to say is given only so that you can recognise names; do NOT copy from it words that were not said:\n<<<" + text + ">>>\n" : ""}Then give short, specific notes in simple respectful Hebrew, only about what is really heard; do not flatter and do not diagnose. Do not judge the sound of the voice itself.
Answer with JSON only: {"heard": string, "clear": "good"|"partial"|"poor", "expr": one sentence on expression${kind === "song" ? ", rhythm and keeping the tempo" : " and intonation"}, "flow": one sentence on flow and pauses, "good": one thing done well, "work": one thing to practise}`;
    const t0 = Date.now(); let busy = false, limited = false;
    for (const model of ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"]) {
      const lite = /lite/.test(model), left = 110000 - (Date.now() - t0);
      if (left < 12000) break;
      if (!lite && left < 45000) continue;
      let r: Response;
      try {
        r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ inline_data: { mime_type: "audio/wav", data } }, { text: prompt }] }],
            generationConfig: { maxOutputTokens: 12000, responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "low" } } }),
          signal: AbortSignal.timeout(lite ? Math.min(left, 40000) : Math.min(60000, left - 35000)),
        });
      } catch (e) { busy = true; console.log("audio-check timeout", model, String(e).slice(0, 100)); continue; }
      if (!r.ok) { if (r.status === 429) limited = true; else if (r.status >= 500) busy = true; console.log("audio-check", model, r.status, (await r.text()).slice(0, 200)); continue; }
      const j = await r.json();
      const t = ((j.candidates?.[0]?.content?.parts || []) as { text?: string; thought?: boolean }[]).filter((p) => !p.thought).map((p) => p.text || "").join("");
      try {
        const o = JSON.parse(t.trim().replace(/^```(?:json)?\s*|```\s*$/g, "")), s = (x: unknown, n: number) => String(x || "").slice(0, n);
        console.log("audio-check ok", model, j.usageMetadata?.promptTokenCount || 0, s(o.heard, 6000).length);
        return out({ heard: s(o.heard, 6000), clear: s(o.clear, 10), expr: s(o.expr, 400), flow: s(o.flow, 400), good: s(o.good, 400), work: s(o.work, 400) });
      } catch (_e) { console.log("audio-check bad json", model, t.length); }
    }
    return out({ error: limited && !busy ? "rate_limited" : busy ? "busy" : "upstream_error" });
  } catch (e) { console.log("audio-check error", String(e).slice(0, 200)); return out({ error: "server" }); }
});
