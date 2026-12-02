// Vercel Serverless Function: ফর্মের ডাটা নিয়ে গোপন কোডসহ Google Apps Script এ পাঠায়।
// Vercel > Project > Settings > Environment Variables এ দুটি ভ্যালু দিন:
//   APPS_SCRIPT_URL  = আপনার Apps Script Web app URL
//   SUBMIT_SECRET    = আপনার বানানো লম্বা গোপন কোড (Code.gs এর SECRET এর সাথে একই)
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  var body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { return res.status(400).json({ ok: false }); }
  }
  if (!body || typeof body !== "object") return res.status(400).json({ ok: false });

  // বট ধরার ফাঁদ: লুকানো ঘর ভরা থাকলে চুপচাপ বাদ দিন
  if (body.website) return res.status(200).json({ ok: true });

  if (JSON.stringify(body).length > 20000) return res.status(413).json({ ok: false });

  // শুধু স্ট্রিং ভ্যালু, প্রতিটি সর্বোচ্চ ৩০০০ অক্ষর
  var clean = {};
  Object.keys(body).forEach(function (k) {
    if (k === "website") return;
    if (typeof body[k] === "string") clean[k.slice(0, 40)] = body[k].slice(0, 3000);
  });
  if (!clean.name) return res.status(400).json({ ok: false });

  var url = process.env.APPS_SCRIPT_URL;
  var secret = process.env.SUBMIT_SECRET;
  if (!url || !secret) return res.status(500).json({ ok: false });

  try {
    var r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: secret, data: clean }),
      redirect: "follow",
    });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};