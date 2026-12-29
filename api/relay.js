// Vercel serverless function: forwards GET requests to a short allow-list of exchange API hosts.
// Protected by the secret RELAY_KEY (set it in Vercel → Settings → Environment Variables).
const ALLOW = ['fapi.binance.com', 'dapi.binance.com', 'api.bybit.com'];

module.exports = async (req, res) => {
  const key = process.env.RELAY_KEY;
  if (!key || req.headers['x-relay-key'] !== key) return res.status(401).send('unauthorized');
  let u;
  try { u = new URL(String(req.query.u || '')); } catch { return res.status(400).send('bad url'); }
  if (u.protocol !== 'https:' || !ALLOW.includes(u.hostname)) return res.status(400).send('host not allowed');
  try {
    const r = await fetch(u, { headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; FundingBot/1.0)' } });
    const body = await r.text();
    res.status(r.status).setHeader('content-type', 'application/json').send(body);
  } catch (e) {
    res.status(502).send(String((e && e.message) || e));
  }
};
