const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const port = process.env.PORT || 4173;
const root = __dirname;
const rooms = new Map();

function room(id) {
  if (!rooms.has(id)) rooms.set(id, { state: null, clients: new Set() });
  return rooms.get(id);
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  if (parsed.pathname === '/api/events') {
    const r = room(parsed.query.room || 'default');
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
    res.write(': connected\n\n');
    if (r.state) res.write(`data: ${JSON.stringify(r.state)}\n\n`);
    r.clients.add(res);
    req.on('close', () => r.clients.delete(res));
    return;
  }
  if (parsed.pathname === '/api/update' && req.method === 'POST') {
    const r = room(parsed.query.room || 'default'); let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try {
        r.state = JSON.parse(raw);
        const message = `data: ${JSON.stringify(r.state)}\n\n`;
        for (const client of r.clients) client.write(message);
        send(res, 200, 'application/json', '{"ok":true}');
      } catch { send(res, 400, 'application/json', '{"ok":false}'); }
    });
    return;
  }
  const requested = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
  const file = path.join(root, requested);
  if (!file.startsWith(root) || !fs.existsSync(file)) return send(res, 404, 'text/plain', 'Not found');
  const ext = path.extname(file); const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.md': 'text/plain' };
  send(res, 200, types[ext] || 'application/octet-stream', fs.readFileSync(file));
});

server.listen(port, '0.0.0.0', () => console.log(`Boundary Live running at http://localhost:${port}`));
