// The rules of the learner's entrance, without network or database (checked by src/t157.js).
/* what goes to the learner's device; teacher's notes, goals, log, documents, full name, school and addresses stay on the server */
export const READ = ["name", "sec", "dl", "dlb", "level", "created", "atts", "reads", "wiz", "think", "aloud", "writes", "lmp", "games", "f3s", "att", "custom", "set", "pace", "wsf", "ws", "wsn", "days", "lmin", "ltimer", "tasks", "errs", "gjs", "glv", "gsp", "mt", "place", "auto"];
/* what the learner's device may change */
export const WRITE = READ.filter((k) => !["name", "sec", "created", "days", "lmin", "ltimer", "auto"].includes(k));
const LISTS = ["atts", "reads", "aloud", "writes", "games", "f3s", "att", "custom", "pace", "wsf", "ws", "tasks"];
export const norm = (s) => String(s || "").replace(/[\u0591-\u05C7.,'"׳״\-]/g, "").replace(/\s+/g, " ").trim();
export function nameFits(v, name) {
  const q = norm(name); if (q.length < 2) return false;
  const n = norm(v && v.name), f = norm(v && v.full);
  return n === q || f === q || n.split(" ")[0] === q || (n.length > 0 && f.length > 0 && f.split(" ")[0] === q);
}
export function pick(v) {
  const o = {}; for (const k of READ) if (v && v[k] !== undefined) o[k] = v[k];
  if (o.set && typeof o.set === "object") { o.set = { ...o.set }; delete o.set.rwm; }
  /* only the documents that were sent to the learner as a task */
  const refs = new Set((Array.isArray(v?.tasks) ? v.tasks : []).filter((t) => t && t.k === "file").map((t) => t.ref));
  o.fls = (Array.isArray(v?.fls) ? v.fls : []).filter((x) => x && refs.has(x.id)).map((x) => ({ id: x.id, t: x.t, n: x.n, m: x.m, path: x.path }));
  return o;
}
/* text from a device that nobody signed in on: only plain formatting tags stay, and no quotes in ids */
const TAG = /<(?!\/?(?:b|u|i|em|strong|small|sup|sub|p|div|span|br|ul|ol|li|table|thead|tbody|tr|td|th)(?: (?:class|dir)="[\w -]*")*\s*\/?>)/gi;
const IDS = new Set(["id", "g", "c", "k", "ref", "sid", "lm", "no", "lv"]);
export function clean(x, key, depth = 0) {
  if (depth > 12) return null;
  if (typeof x === "string") { const s = x.slice(0, 60000).replace(TAG, "‹"); return IDS.has(key) ? s.replace(/["'<>&`]/g, "") : s; }
  if (Array.isArray(x)) return x.slice(0, 6000).map((y) => clean(y, key, depth + 1));
  if (x && typeof x === "object") { const o = {}; for (const k of Object.keys(x)) if (!/^__proto__$|["<>&`]/.test(k)) o[k] = clean(x[k], k, depth + 1); return o; }
  return x;
}
export function overlay(stored, inc) {
  const o = { ...stored };
  for (const k of WRITE) {
    if (!inc || inc[k] === undefined) continue;
    const y = inc[k], was = stored[k];
    if (LISTS.includes(k) ? !Array.isArray(y) : was && typeof was === "object" && !Array.isArray(was) && (!y || typeof y !== "object" || Array.isArray(y))) continue;
    if ((k === "level" || k === "dlb") && typeof y !== "number") continue;
    o[k] = clean(y, k);
  }
  if (o.set && typeof o.set === "object") { o.set = { ...o.set }; delete o.set.rwm; if (stored.set && stored.set.rwm) o.set.rwm = stored.set.rwm; }
  return o;
}
