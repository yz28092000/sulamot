// tts: a high-quality Hebrew reading voice through Google Gemini (key: GEMINI_API_KEY).
// Every sentence is made once and kept in the public "tts" bucket, so later readings are instant
// and cost nothing. Signed-in accounts only, with a daily cap on new sentences per account.
// verify_jwt is off because the site uses a publishable (non-JWT) key; the session token is checked below.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const DAILY_NEW = 400;
const VOICES = ["Kore", "Puck", "Aoede", "Charon", "Leda", "Orus", "Zephyr", "Fenrir"];
const STYLE = "קריאה ברורה, רגועה וטבעית לילד שלומד לקרוא. מקפידים על הגייה מדויקת לפי הניקוד, ולא מוסיפים ולא משמיטים מילים.";
type Any = Record<string, any>;

function b64ToBytes(b: string) { const s = atob(b); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function wav(pcm: Uint8Array, rate = 24000) {
  const h = new ArrayBuffer(44), v = new DataView(h), w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(new Uint8Array(h), 0); o.set(pcm, 44); return o;
}
function findAudio(x: Any): { data: string; mime: string } | null {
  if (!x || typeof x !== "object") return null;
  const mime = x.mime_type || x.mimeType || "";
  if (typeof x.data === "string" && x.data.length > 200 && (/audio/.test(mime) || !mime)) return { data: x.data, mime };
  for (const k of Object.keys(x)) { const r = findAudio(x[k]); if (r) return r; }
  return null;
}
async function gen(key: string, text: string, voice: string): Promise<{ bytes: Uint8Array; model: string }> {
  const errs: string[] = [];
  const env = Deno.env.get("GEMINI_TTS_MODEL") || "";
  for (const model of [env, "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview"].filter((x, i, a) => x && a.indexOf(x) === i)) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ model, input: [{ type: "user_input", content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style: STYLE }] }] }], response_format: { type: "audio", mime_type: "audio/wav", sample_rate: 24000 }, generation_config: { speech_config: [{ voice }] } }) });
    const t = await r.text();
    if (r.status === 429) throw new Error("rate_limited");
    if (!r.ok) { errs.push(model + ":" + r.status + ":" + t.slice(0, 160)); continue; }
    let j: Any = {}; try { j = JSON.parse(t); } catch { errs.push(model + ":json"); continue; }
    const a = findAudio(j); if (!a) { errs.push(model + ":noaudio:" + t.slice(0, 160)); continue; }
    const bytes = b64ToBytes(a.data);
    return { bytes: /wav/.test(a.mime) || (bytes[0] === 82 && bytes[1] === 73) ? bytes : wav(bytes), model };
  }
  /* the older request form */
  for (const model of ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"]) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: STYLE + "\n\n" + text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }) });
    const t = await r.text();
    if (r.status === 429) throw new Error("rate_limited");
    if (!r.ok) { errs.push(model + ":" + r.status + ":" + t.slice(0, 160)); continue; }
    const a = findAudio(JSON.parse(t)); if (!a) { errs.push(model + ":noaudio"); continue; }
    return { bytes: wav(b64ToBytes(a.data)), model };
  }
  throw new Error("no_model " + errs.join(" | ").slice(0, 600));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" });
  const key = Deno.env.get("GEMINI_API_KEY") || "";
  const c = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const body = await req.json().catch(() => ({}));
    let uid = "";
    const ck = await c.from("server_keys").select("v").eq("k", "cron").maybeSingle();
    const server = !!(ck.data && ck.data.v && req.headers.get("x-cron-key") === ck.data.v);
    if (!server) {
      const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: who } = await c.auth.getUser(jwt); if (!who?.user) return out({ error: "not_signed_in" }); uid = who.user.id;
      const pr = await c.from("profiles").select("status").eq("id", who.user.id).maybeSingle(); if (!pr.data || pr.data.status !== "approved") return out({ error: "not_approved" });
    }
    if (body.ping) return out({ on: !!key, voices: VOICES });
    if (server && body.drain) {
      /* prepare queued sentences in the background, until the time budget or the daily quota runs out */
      const t0 = Date.now(), res = { done: 0, cached: 0, failed: 0, left: 0, stop: "" };
      const q = await c.from("tts_queue").select("id,text,voice,tries").eq("done", false).lt("tries", 4).order("id").limit(60);
      for (const it of q.data || []) {
        if (Date.now() - t0 > 110000) { res.stop = "time"; break; }
        const tx = String(it.text).replace(/\s+/g, " ").trim().slice(0, 700), vv = VOICES.includes(it.voice) ? it.voice : "Kore";
        const dg = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("v2|" + vv + "|" + tx)));
        const hh = Array.from(dg).map((x) => x.toString(16).padStart(2, "0")).join(""), pp = hh.slice(0, 2) + "/" + hh + ".wav";
        const ex = await c.from("tts_cache").select("h").eq("h", hh).maybeSingle();
        if (ex.data) { await c.from("tts_queue").update({ done: true, done_at: new Date().toISOString() }).eq("id", it.id); res.cached++; continue; }
        try {
          const g = await gen(key, tx, vv);
          const up = await c.storage.from("tts").upload(pp, new Blob([g.bytes], { type: "audio/wav" }), { contentType: "audio/wav", upsert: true, cacheControl: "31536000" });
          if (up.error) throw new Error("store " + up.error.message);
          await c.from("tts_cache").upsert({ h: hh, chars: tx.length });
          await c.from("tts_queue").update({ done: true, done_at: new Date().toISOString(), err: null }).eq("id", it.id); res.done++;
        } catch (e) {
          const m = String((e as Error).message || e);
          if (/rate_limited/.test(m)) { res.stop = "rate_limited"; break; }
          await c.from("tts_queue").update({ tries: (it.tries || 0) + 1, err: m.slice(0, 300) }).eq("id", it.id); res.failed++;
        }
      }
      const lc = await c.from("tts_queue").select("id", { count: "exact", head: true }).eq("done", false).lt("tries", 4); res.left = lc.count || 0;
      console.log("tts drain", JSON.stringify(res)); return out(res);
    }
    if (!key) return out({ error: "not_configured" });
    const text = String(body.text || "").replace(/\s+/g, " ").trim().slice(0, 700);
    const voice = VOICES.includes(body.voice) ? body.voice : "Kore";
    if (!text || !/[א-ת]/.test(text)) return out({ error: "empty" });
    const raw = new TextEncoder().encode("v2|" + voice + "|" + text), dig = new Uint8Array(await crypto.subtle.digest("SHA-256", raw));
    const h = Array.from(dig).map((b) => b.toString(16).padStart(2, "0")).join(""), path = h.slice(0, 2) + "/" + h + ".wav";
    const url = c.storage.from("tts").getPublicUrl(path).data.publicUrl;
    const hit = await c.from("tts_cache").select("h").eq("h", h).maybeSingle();
    if (hit.data) return out({ url, cached: true });
    if (!server) {
      const since = new Date(Date.now() - 86400000).toISOString();
      const { count } = await c.from("ai_calls").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("kind", "tts").gte("t", since);
      if ((count || 0) >= DAILY_NEW) return out({ error: "rate_limited" });
      await c.from("ai_calls").insert({ user_id: uid, kind: "tts" });
    }
    const g = await gen(key, text, voice);
    const up = await c.storage.from("tts").upload(path, new Blob([g.bytes], { type: "audio/wav" }), { contentType: "audio/wav", upsert: true, cacheControl: "31536000" });
    if (up.error) { console.log("tts upload", up.error.message); return out({ error: "store_failed" }); }
    await c.from("tts_cache").upsert({ h, chars: text.length });
    console.log("tts new", g.model, voice, text.length, g.bytes.length);
    return out({ url, cached: false, model: g.model });
  } catch (e) {
    const m = String((e as Error).message || e);
    console.log("tts error", m.slice(0, 700));
    return out({ error: /rate_limited/.test(m) ? "rate_limited" : "upstream_error", detail: m.slice(0, 300) });
  }
});
