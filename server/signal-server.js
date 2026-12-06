/* Maxi Cart 2 — Optional Zero-Dependency Self-Hosted WebSocket Signaling Relay
 * Run with: node server/signal-server.js [port]
 * Then open MaxiCart2 with: ?signal=ws://YOUR_HOST:8787
 * Speaks the exact same OPEN / OFFER / ANSWER / CANDIDATE / HEARTBEAT JSON protocol as PeerJS Cloud.
 */
'use strict';

const http = require('http');
const crypto = require('crypto');
const url = require('url');

const PORT = parseInt(process.argv[2] || process.env.PORT || '8787', 10);
const clients = new Map(); // id -> { socket, id }

function wsSend(socket, obj) {
  if (!socket || socket.destroyed) return;
  const payload = Buffer.from(JSON.stringify(obj), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.from([0x81, 126, (len >> 8) & 255, len & 255]);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  try { socket.write(Buffer.concat([header, payload])); } catch (e) {}
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
  res.end('Maxi Cart 2 WebRTC Signal Relay OK (' + clients.size + ' peers)\n');
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );

  const q = url.parse(req.url, true).query || {};
  const id = String(q.id || ('p_' + Math.random().toString(36).slice(2, 8)));
  if (clients.has(id)) {
    wsSend(socket, { type: 'ID-TAKEN' });
    socket.end();
    return;
  }
  const entry = { socket, id };
  clients.set(id, entry);
  wsSend(socket, { type: 'OPEN' });

  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const op = buf[0] & 0x0f;
      const masked = (buf[1] & 0x80) !== 0;
      let len = buf[1] & 0x7f;
      let off = 2;
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        len = buf.readUInt32BE(6);
        off = 10;
      }
      const need = off + (masked ? 4 : 0) + len;
      if (buf.length < need) return;
      let data = buf.slice(off + (masked ? 4 : 0), need);
      if (masked) {
        const mask = buf.slice(off, off + 4);
        data = Buffer.from(data);
        for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      }
      buf = buf.slice(need);

      if (op === 0x8) { socket.end(); return; }
      if (op === 0x9) { try { socket.write(Buffer.from([0x8a, 0x00])); } catch (e) {} continue; }
      if (op === 0x1) {
        try {
          const msg = JSON.parse(data.toString('utf8'));
          if (msg.dst) {
            const target = clients.get(msg.dst);
            if (target) {
              msg.src = id;
              wsSend(target.socket, msg);
            } else {
              wsSend(socket, { type: 'LEAVE', src: msg.dst });
            }
          }
        } catch (e) {}
      }
    }
  });

  const cleanup = () => { if (clients.get(id) === entry) clients.delete(id); };
  socket.on('close', cleanup);
  socket.on('error', cleanup);
});

server.listen(PORT, () => {
  console.log('Maxi Cart 2 Signal Relay listening on ws://0.0.0.0:' + PORT);
});
