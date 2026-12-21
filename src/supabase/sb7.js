/* ---------- AI on the website: the same checks as in the Claude version, through the ai-sample server function ---------- */
var SBAI = { on: false, asked: false };
function sbBlobB64(b) {
  return new Promise(function (ok, no) {
    var r = new FileReader();
    r.onload = function () { var s = String(r.result || ""); ok({ mime: (b && b.type) || "image/jpeg", data: s.slice(s.indexOf(",") + 1) }); };
    r.onerror = function () { no({ code: "bad_image" }); };
    r.readAsDataURL(b);
  });
}
function sbAiCall(input, opts, json) {
  opts = opts || {};
  var imgs = (opts.images || []).slice(0, 4);
  return Promise.all(imgs.map(sbBlobB64)).then(function (enc) {
    return SB.cli.functions.invoke("ai-sample", { body: { input: input, images: enc, json: !!json } });
  }).then(function (r) {
    var d = r && r.data;
    if (r && r.error) throw { code: "upstream_error", message: String(r.error.message || "") };
    if (!d || d.error) throw { code: (d && d.error) || "upstream_error" };
    var t = String(d.text || "");
    if (opts.onText) { try { opts.onText({ text: t, delta: t }); } catch (e) {} }
    return t;
  });
}
function sbAiJson(t) {
  var s = String(t || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try { return JSON.parse(s); } catch (e) {}
  var a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e2) {} }
  a = s.indexOf("["); b = s.lastIndexOf("]");
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e3) {} }
  throw { code: "bad_json" };
}
function sbMakeSmp() {
  var f = function (input, opts) { return sbAiCall(input, opts, false).then(function (t) { return { text: t, truncated: false }; }); };
  f.json = function (input, opts) { return sbAiCall(input, opts, true).then(sbAiJson); };
  f.limits = function () { return Promise.resolve({ images: { maxCount: 3, maxBytes: 2000000 } }); };
  return f;
}
function sbAiInit() {
  if (SBAI.asked || !SB.cli) return; SBAI.asked = true;
  SB.cli.functions.invoke("ai-sample", { body: { ping: 1 } }).then(function (r) {
    var d = r && r.data;
    if (d && d.on) { SBAI.on = true; AINAME = d.engine === "claude" ? "בינה מלאכותית (Claude)" : "בינה מלאכותית (Google Gemini)"; SMP = sbMakeSmp(); WIMG = null; }
  }, function () {});
}
