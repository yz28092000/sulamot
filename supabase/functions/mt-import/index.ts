// mt-import: turns a worksheet shared from Google Drive into the text of a computerised worksheet for מעלות התורה.
// Admin only. Body { url } or { url, raw: true } (answers { ok, mime, data } – the file in base64) – a Google Docs document, a PDF or an image on Drive, shared as "anyone with the link can view".
// Answers { ok, title, lines } – each line: "# heading", "> passage to read", or a question; or { error }.
// A Google Doc is read as plain text; a PDF or an image is transcribed by Gemini (GEMINI_API_KEY), word for word.
// verify_jwt is off; the session token is checked here.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const ADMIN = "yz28092000@gmail.com";
const MAX = 12 * 1024 * 1024;
type Any = Record<string, any>;

function parse(u: string) {
  u = String(u || "").trim(); if (!/^https:\/\/(docs|drive)\.google\.com\//.test(u)) return null;
  let m = u.match(/\/document\/d\/([\w-]{10,})/); if (m) return { kind: "doc", id: m[1] };
  m = u.match(/\/presentation\/d\/([\w-]{10,})/); if (m) return { kind: "slides", id: m[1] };
  m = u.match(/\/file\/d\/([\w-]{10,})/) || u.match(/[?&]id=([\w-]{10,})/); if (m && !/folders/.test(u)) return { kind: "file", id: m[1] };
  return null;
}
async function grab(url: string): Promise<{ type: string; buf: Uint8Array } | { error: string }> {
  const r = await fetch(url, { redirect: "follow" });
  if (r.status === 401 || r.status === 403 || r.status === 404) return { error: "not_shared" };
  if (!r.ok) return { error: "fetch_" + r.status };
  const type = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length > MAX) return { error: "too_big" };
  if (type === "text/html") return { error: "not_shared" };
  return { type, buf };
}
function b64(buf: Uint8Array) { let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(s); }

/* plain text of a document: numbered or question-like lines are questions, the first short line a heading, other lines passages */
function fromText(t: string) {
  const raw = t.replace(/\r/g, "").replace(/‏|‎|﻿/g, "").split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  const lines: string[] = []; let title = "";
  raw.forEach((x, i) => {
    const num = /^(\(?\d{1,2}[.)]|\(?[א-ת]{1,2}['׳]?[.)]|[-•*▪●])\s*/;
    if (i === 0 && x.length < 70 && !num.test(x) && !/[?؟]$/.test(x)) { title = x; lines.push("# " + x); return; }
    if (num.test(x) || /[?؟]\s*$/.test(x)) { lines.push(x.replace(num, "").trim() || x); return; }
    if (/^_{3,}$|^\.{3,}$/.test(x)) return;
    lines.push("> " + x);
  });
  return { title, lines };
}

async function ai(key: string, mime: string, data: string) {
  const prompt = `זהו דף עבודה של מורה (בעברית או בארמית). העתק אותו מילה במילה לדף ממוחשב.
החזר JSON בלבד במבנה: {"title": "...", "blocks": [{"k": "h"|"p"|"q", "t": "..."}]}
- "h": כותרת או כותרת משנה בדף.
- "p": קטע שהתלמיד צריך לקרוא (הוראה, ציטוט, טקסט מקור) כפי שהוא מופיע בדף.
- "q": שאלה או משימה שהתלמיד צריך לענות עליה, בלי המספור שלה.
כללים: העתק רק מה שכתוב בדף, באותו סדר ובאותן מילים. אל תוסיף, אל תשנה, אל תפרש, אל תענה על השאלות ואל תמציא מקורות. שורות ריקות לתשובה, קווים ותיבות – השמט.`;
  const models = [Deno.env.get("GEMINI_MODEL") || "", "gemini-3.5-flash", "gemini-2.5-flash"].filter((x, i, a) => x && a.indexOf(x) === i);
  for (const model of models) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: mime, data } }] }], generationConfig: { temperature: 0, maxOutputTokens: 8192, responseMimeType: "application/json" } }),
    });
    if (r.status === 404 || r.status === 400) { console.log("mt-import model", model, r.status); continue; }
    if (!r.ok) { console.log("mt-import upstream", r.status, (await r.text()).slice(0, 200)); return null; }
    const j = await r.json();
    const text = ((j.candidates?.[0]?.content?.parts) || []).map((p: Any) => p.text || "").join("");
    try {
      const o = JSON.parse(text.replace(/^```json|```$/g, "").trim());
      const lines = (Array.isArray(o.blocks) ? o.blocks : []).map((b: Any) => {
        const t = String(b.t || "").replace(/\s+/g, " ").trim().slice(0, 1200); if (!t) return "";
        return b.k === "h" ? "# " + t : b.k === "p" ? "> " + t : t.replace(/^[#>]\s*/, "");
      }).filter(Boolean);
      return { title: String(o.title || "").trim().slice(0, 100), lines };
    } catch (_) { return null; }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return out({ ok: true });
  try {
    const c = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const u = tok ? await c.auth.getUser(tok) : null;
    if (!u || !u.data?.user || u.data.user.email !== ADMIN) return out({ error: "forbidden" }, 403);
    const b: Any = await req.json().catch(() => ({}));
    const f = parse(b.url);
    if (!f) return out({ error: "bad_type" });
    /* raw: the file itself (a PDF or an image), so the page can show the sheet exactly as it was printed */
    if (b.raw) {
      const url = f.kind === "doc" ? "https://docs.google.com/document/d/" + f.id + "/export?format=pdf" : f.kind === "slides" ? "https://docs.google.com/presentation/d/" + f.id + "/export/pdf" : "https://drive.google.com/uc?export=download&id=" + f.id;
      const g = await grab(url); if ("error" in g) return out({ error: g.error });
      const mime = g.type === "application/pdf" || /^image\/(png|jpeg|webp|gif)$/.test(g.type) ? g.type : (g.buf[0] === 0x25 && g.buf[1] === 0x50 ? "application/pdf" : g.buf[0] === 0x89 && g.buf[1] === 0x50 ? "image/png" : g.buf[0] === 0xff && g.buf[1] === 0xd8 ? "image/jpeg" : "");
      if (!mime) return out({ error: "bad_type" });
      return out({ ok: true, mime, data: b64(g.buf) });
    }
    const key = Deno.env.get("GEMINI_API_KEY") || "";
    let res: { title: string; lines: string[] } | null = null;
    if (f.kind === "doc" || f.kind === "slides") {
      const base = f.kind === "doc" ? "https://docs.google.com/document/d/" + f.id + "/export?format=" : "https://docs.google.com/presentation/d/" + f.id + "/export/";
      if (key) { const g = await grab(base + "pdf"); if ("error" in g) return out({ error: g.error }); res = await ai(key, "application/pdf", b64(g.buf)); }
      if (!res || !res.lines.length) { const g = await grab(base + "txt"); if ("error" in g) return out({ error: g.error }); res = fromText(new TextDecoder().decode(g.buf)); }
    } else {
      const g = await grab("https://drive.google.com/uc?export=download&id=" + f.id);
      if ("error" in g) return out({ error: g.error });
      const mime = g.type === "application/pdf" || /^image\/(png|jpeg|webp)$/.test(g.type) ? g.type : (g.buf[0] === 0x25 && g.buf[1] === 0x50 ? "application/pdf" : "");
      if (g.type === "text/plain") res = fromText(new TextDecoder().decode(g.buf));
      else if (!mime) return out({ error: "bad_type" });
      else if (!key) return out({ error: "no_ai" });
      else res = await ai(key, mime, b64(g.buf));
    }
    if (!res) return out({ error: "server" });
    const lines = res.lines.slice(0, 120);
    if (!lines.some((x) => !/^[#>]/.test(x))) return out({ error: "empty" });
    return out({ ok: true, title: res.title, lines });
  } catch (e) { console.log("mt-import error", String(e).slice(0, 300)); return out({ error: "server" }); }
});
