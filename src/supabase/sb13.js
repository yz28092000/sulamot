/* ---------- learner recordings on the site: a private server folder per learner, and the check of what was said (audio-check) ---------- */
(function () {
  function bk() { return SB.cli.storage.from("recordings"); }
  RSTORE = {
    local: false,
    path: function (id, rid, ext) { var s = typeof SHARED !== "undefined" && SHARED[id]; return (s ? s.owner : SB.user.id) + "/" + id + "/" + rid + "." + ext; },
    put: function (p, b, m) { return bk().upload(p, b, { contentType: m || b.type || "audio/webm", upsert: false }).then(function (r) { if (r && r.error) throw r.error; }); },
    get: function (p) {
      function bad(e) { var o = e && (e.originalError || e), st = o && o.status; return { code: st === 404 || st === 400 ? "missing" : "blocked", why: st ? "קוד " + st : String((o && (o.name || o.message)) || "").slice(0, 60) }; }
      function one() { return bk().download(p).then(function (r) { if (!r || r.error || !r.data || !r.data.size) throw bad(r && r.error); return r.data; }, function (e) { throw bad(e); }); }
      /* one more try, with a fresh link and without the browser's cache */
      return one().catch(function (e) {
        if (e.code === "missing") throw e;
        return bk().createSignedUrl(p, 120).then(function (r) { if (!r || r.error || !r.data) throw e; return fetch(r.data.signedUrl, { cache: "no-store" }); }).then(function (q) { if (!q.ok) throw e; return q.blob(); }).then(function (b) { if (!b.size) throw e; return b; }, function () { throw e; });
      });
    },
    del: function (ps) { return bk().remove(ps).then(function (r) { if (r && r.error) throw r.error; }); }
  };
  RAI = function (wav, kind, text) {
    return sbBlobB64(wav).then(function (e) { return SB.cli.functions.invoke("audio-check", { body: { data: e.data, kind: kind, text: text } }); }).then(function (r) {
      var d = r && r.data; if ((r && r.error) || !d || d.error) throw { code: (d && d.error) || "upstream_error" }; return d;
    });
  };
})();
