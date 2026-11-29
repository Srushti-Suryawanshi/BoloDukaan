// BoloDukaan server. No npm dependencies. Needs Node 18+.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.BD_MODEL || 'claude-haiku-5-5';
const DATA = path.join(__dirname, 'data');
fs.mkdirSync(DATA, { recursive: true });

const SYSTEM = `You convert spoken commands from an Indian kirana shopkeeper (Hindi, Marathi, Tamil, Telugu, Gujarati, Bengali, English or mixed) into records.
Return ONLY a JSON array, one object per action, no prose. Shapes:
{"type":"sale","amt":number,"item":string?,"qty":number?}  (money received from a sale; item/qty if mentioned)
{"type":"exp","amt":number}  (shop expense)
{"type":"credit","name":string,"amt":number}  (customer takes goods on udhaar)
{"type":"pay","name":string,"amt":number}  (customer repays udhaar)
{"type":"low","item":string}  (item running low)
{"type":"add","item":string,"qty":number,"unit":string?,"price":number?}  (stock received; price is per unit)
{"type":"price","item":string,"price":number}  (new selling price per unit)
Write names, items and units in Latin script (e.g. "Rice", "kg"). Return [] if nothing fits.`;

const safe = c => (/^[A-Za-z0-9_-]{4,64}$/.test(c) ? c : null);
const readBody = req => new Promise((ok, no) => {
  let b = '';
  req.on('data', d => { b += d; if (b.length > 2e6) { no(new Error('too big')); req.destroy(); } });
  req.on('end', () => ok(b));
  req.on('error', no);
});

const send = (res, code, obj, type = 'application/json') => {
  res.writeHead(code, { 'Content-Type': type });

  if (Buffer.isBuffer(obj)) {
    return res.end(obj);
  }

  res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
};


async function parse(text, known) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL, max_tokens: 500, system: SYSTEM,
      messages: [{ role: 'user', content: `Known names/items: ${known || 'none'}\nCommand: ${text}` }],
    }),
  });
  if (!r.ok) throw new Error('Anthropic API ' + r.status);
  const j = await r.json();
  const t = (j.content || []).map(c => c.text || '').join('').replace(/```json|```/g, '').trim();
  return JSON.parse(t);
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname;
    if (req.method === 'GET' && (p === '/' || p === '/index.html'))
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'public', 'index.html')), 'text/html; charset=utf-8');

    if (p === '/api/parse' && req.method === 'POST') {
      if (!KEY) return send(res, 501, { error: 'ANTHROPIC_API_KEY not set' });
      const { text, known } = JSON.parse(await readBody(req));
      if (!text || text.length > 500) return send(res, 400, { error: 'bad text' });
      return send(res, 200, await parse(String(text), String(known || '').slice(0, 800)));
    }

    const m = p.match(/^\/api\/data\/([^/]+)$/);
    if (m) {
      const code = safe(decodeURIComponent(m[1]));
      if (!code) return send(res, 400, { error: 'bad shop code' });
      const file = path.join(DATA, code + '.json');
      if (req.method === 'GET') return fs.existsSync(file) ? send(res, 200, fs.readFileSync(file, 'utf8')) : send(res, 404, { error: 'new shop' });
      if (req.method === 'PUT') {
        const d = JSON.parse(await readBody(req));
        if (typeof d !== 'object' || !d) return send(res, 400, { error: 'bad data' });
        fs.writeFileSync(file, JSON.stringify(d));
        return send(res, 200, { ok: true });
      }
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    console.error(e.message);
    send(res, 500, { error: 'server error' });
  }
}).listen(PORT, () => console.log(`BoloDukaan running at http://localhost:${PORT}  (AI parsing: ${KEY ? 'on' : 'off, set ANTHROPIC_API_KEY'})`));
