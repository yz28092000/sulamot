// tts: a high-quality Hebrew reading voice. Engine: Google Cloud Text-to-Speech, Hebrew Chirp 3 HD voices (key: GOOGLE_TTS_KEY),
// when that key is set; otherwise Google Gemini (key: GEMINI_API_KEY). Text with nikud ("say") is used for the pronunciation,
// while the cache key stays the plain text, so a sentence is found the same way with or without nikud.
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
const plainHe = (t: string) => String(t || "").replace(/[\u0591-\u05C7]/g, "").replace(/\s+/g, " ").trim();
const letters = (t: string) => plainHe(t).replace(/[^א-ת0-9]/g, "");
/* the vowelized form is used only when it is the same text with nikud added */
function sayOf(text: string, say: unknown) { const s = String(say || "").replace(/\s+/g, " ").trim().slice(0, 1400); return s && letters(s) === letters(text) ? s : text; }
async function cloudGen(key: string, text: string, voice: string): Promise<{ bytes: Uint8Array; model: string; mime: string }> {
  const r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize?key=" + encodeURIComponent(key), { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: { text }, voice: { languageCode: "he-IL", name: "he-IL-Chirp3-HD-" + voice }, audioConfig: { audioEncoding: "MP3" } }) });
  const t = await r.text();
  if (r.status === 429) throw new Error("rate_limited");
  if (!r.ok) throw new Error("cloud:" + r.status + ":" + t.slice(0, 200));
  const j = JSON.parse(t); if (!j.audioContent) throw new Error("cloud:noaudio");
  return { bytes: b64ToBytes(j.audioContent), model: "chirp3-hd", mime: "audio/mpeg" };
}
/* one sentence: the Hebrew engine first when it is set up, otherwise Gemini */
async function make(text: string, say: string, voice: string): Promise<{ bytes: Uint8Array; model: string; mime: string }> {
  const ck = Deno.env.get("GOOGLE_TTS_KEY") || "", gk = Deno.env.get("GEMINI_API_KEY") || "";
  const useNik = (Deno.env.get("GOOGLE_TTS_NIKUD") || "1") !== "0";
  if (ck) { try { return await cloudGen(ck, useNik ? say : text, voice); } catch (e) { if (!gk || /rate_limited/.test(String(e))) throw e; console.log("cloud failed, trying gemini", String(e).slice(0, 200)); } }
  if (!gk) throw new Error("not_configured");
  const g = await gen(gk, say, voice); return { bytes: g.bytes, model: g.model, mime: "audio/wav" };
}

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
    const cloud = !!Deno.env.get("GOOGLE_TTS_KEY");
    if (body.ping) return out({ on: !!(key || cloud), voices: VOICES, engine: cloud ? "cloud" : (key ? "gemini" : "") });
    /* the library: how many of these sentences are ready (any signed-in account), and adding sentences to the queue (admin only) */
    if (body.lib_stat) {
      const hs = (Array.isArray(body.lib_stat) ? body.lib_stat : []).filter((x: unknown) => typeof x === "string" && /^[0-9a-f]{64}$/.test(x as string)).slice(0, 1000);
      const have: string[] = [];
      for (let i = 0; i < hs.length; i += 200) { const r = await c.from("tts_cache").select("h").in("h", hs.slice(i, i + 200)); (r.data || []).forEach((x: Any) => have.push(x.h)); }
      const lc = await c.from("tts_queue").select("id", { count: "exact", head: true }).eq("done", false).lt("tries", 4);
      return out({ have, left: lc.count || 0, engine: cloud ? "cloud" : (key ? "gemini" : "") });
    }
    if (body.lib_add) {
      if (!server) {
        const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
        const uc = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: "Bearer " + jwt } }, auth: { persistSession: false, autoRefreshToken: false } });
        const ad = await uc.rpc("is_admin"); if (ad.error || !ad.data) return out({ error: "not_allowed" });
      }
      const vs = (Array.isArray(body.voices) ? body.voices : []).filter((v: string) => VOICES.includes(v)).slice(0, 8);
      const its = (Array.isArray(body.lib_add) ? body.lib_add : []).slice(0, 600).map((x: Any) => { const t = plainHe(x && x.t).slice(0, 700); return t && /[א-ת]/.test(t) ? { t, s: sayOf(t, x.s), p: Math.max(1, Math.min(9, +x.p || 5)) } : null; }).filter(Boolean) as Any[];
      const rows: Any[] = []; vs.forEach((v: string) => its.forEach((x) => rows.push({ text: x.t, say: x.s !== x.t ? x.s : null, voice: v, pri: x.p })));
      let added = 0;
      for (let i = 0; i < rows.length; i += 300) { const r = await c.from("tts_queue").upsert(rows.slice(i, i + 300), { onConflict: "voice,text", ignoreDuplicates: true }).select("id"); added += (r.data || []).length; if (r.error) return out({ error: "queue_failed", detail: r.error.message }); }
      return out({ added, asked: rows.length });
    }
    if (server && body.drain) {
      /* prepare queued sentences in the background, until the time budget or the daily quota runs out */
      const t0 = Date.now(), res = { done: 0, cached: 0, failed: 0, left: 0, stop: "" };
      const q = await c.from("tts_queue").select("id,text,say,voice,tries").eq("done", false).lt("tries", 4).order("pri").order("id").limit(cloud ? 200 : 60);
      for (const it of q.data || []) {
        if (Date.now() - t0 > 110000) { res.stop = "time"; break; }
        const tx = plainHe(it.text).slice(0, 700), vv = VOICES.includes(it.voice) ? it.voice : "Kore";
        const dg = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("v2|" + vv + "|" + tx)));
        const hh = Array.from(dg).map((x) => x.toString(16).padStart(2, "0")).join(""), pp = hh.slice(0, 2) + "/" + hh + ".wav";
        const ex = await c.from("tts_cache").select("h").eq("h", hh).maybeSingle();
        if (ex.data) { await c.from("tts_queue").update({ done: true, done_at: new Date().toISOString() }).eq("id", it.id); res.cached++; continue; }
        try {
          const g = await make(tx, sayOf(tx, it.say), vv);
          const up = await c.storage.from("tts").upload(pp, new Blob([g.bytes], { type: g.mime }), { contentType: g.mime, upsert: true, cacheControl: "31536000" });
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
    if (!key && !cloud) return out({ error: "not_configured" });
    const text = plainHe(body.text).slice(0, 700);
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
    const g = await make(text, sayOf(text, body.say), voice);
    const up = await c.storage.from("tts").upload(path, new Blob([g.bytes], { type: g.mime }), { contentType: g.mime, upsert: true, cacheControl: "31536000" });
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
