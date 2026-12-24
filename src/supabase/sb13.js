/* ---------- learner recordings on the site: a private server folder per learner, and the check of what was said (audio-check) ---------- */
(function () {
  function bk() { return SB.cli.storage.from("recordings"); }
  RSTORE = {
    local: false,
    path: function (id, rid, ext) { var s = typeof SHARED !== "undefined" && SHARED[id]; return (s ? s.owner : SB.user.id) + "/" + id + "/" + rid + "." + ext; },
    put: function (p, b, m) { return bk().upload(p, b, { contentType: m || b.type || "audio/webm", upsert: false }).then(function (r) { if (r && r.error) throw r.error; }); },
    get: function (p) { return bk().download(p).then(function (r) { if (!r || r.error || !r.data) throw new Error("missing-net"); return r.data; }); },
    del: function (ps) { return bk().remove(ps).then(function (r) { if (r && r.error) throw r.error; }); }
  };
  RAI = function (wav, kind, text) {
    return sbBlobB64(wav).then(function (e) { return SB.cli.functions.invoke("audio-check", { body: { data: e.data, kind: kind, text: text } }); }).then(function (r) {
      var d = r && r.data; if ((r && r.error) || !d || d.error) throw { code: (d && d.error) || "upstream_error" }; return d;
    });
  };
})();
