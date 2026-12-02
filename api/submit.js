// Vercel function: validates the form and forwards it to the Apps Script web app.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, reason: "method_not_allowed" });

  var body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { return res.status(400).json({ ok: false, reason: "invalid_json" }); }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ ok: false, reason: "invalid_body" });
  }
  if (body.website) return res.status(200).json({ ok: true }); // honeypot
  if (JSON.stringify(body).length > 20000) return res.status(413).json({ ok: false, reason: "payload_too_large" });

  var clean = {};
  Object.keys(body).forEach(function (k) {
    if (k !== "website" && typeof body[k] === "string") clean[k.slice(0, 40)] = body[k].slice(0, 3000);
  });
  if (!clean.name) return res.status(400).json({ ok: false, reason: "name_required" });

  var url = process.env.APPS_SCRIPT_URL;
  var secret = process.env.SUBMIT_SECRET;
  if (!url || !secret) return res.status(500).json({ ok: false, reason: "server_configuration" });
  if (!/\/exec(?:[?#].*)?$/.test(url)) return res.status(500).json({ ok: false, reason: "invalid_apps_script_url" });

  try {
    var r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: secret, data: clean }),
      redirect: "follow",
    });
    var responseText = (await r.text()).trim();
    if (!r.ok) return res.status(502).json({ ok: false, reason: "apps_script_http_error", upstreamStatus: r.status });
    if (responseText !== "ok") {
      var reason = responseText === "denied" ? "denied" : responseText === "bad" ? "bad_payload" : "unexpected_apps_script_response";
      return res.status(502).json({ ok: false, reason, upstreamResponse: responseText.slice(0, 200) });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("Apps Script request failed:", e && e.message ? e.message : e);
    return res.status(502).json({ ok: false, reason: "apps_script_unreachable" });
  }
};
