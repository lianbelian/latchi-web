import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomRegistry } from './rooms.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const port = Number(process.env.PORT) || 3000;
const registry = new RoomRegistry();
const clients = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function send(ws, payload) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}

function broadcast(room, payload, exceptId) {
  for (const id of room.peers.keys()) {
    if (id === exceptId) continue;
    send(clients.get(id), payload);
  }
}

function normaliseCode(value) {
  return String(value || '').trim().toUpperCase();
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  if (pathname === '/') pathname = '/index.html';

  const filePath = path.resolve(root, `.${pathname}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  const id = randomUUID();
  clients.set(id, ws);
  send(ws, { type: 'welcome', id });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      send(ws, { type: 'error', message: 'Pesan tidak valid.' });
      return;
    }

    const room = registry.roomFor(id);

    switch (msg.type) {
      case 'create': {
        if (room) registry.leave(id);
        const created = registry.create(id);
        send(ws, { type: 'created', ...registry.snapshot(created) });
        break;
      }

      case 'join': {
        const code = normaliseCode(msg.code);
        const joined = registry.join(code, id, msg.role === 'viewer' ? 'viewer' : 'device');
        if (!joined) {
          send(ws, { type: 'error', message: 'Room tidak ditemukan. Cek kode room-nya.' });
          break;
        }
        send(ws, { type: 'joined', ...registry.snapshot(joined) });
        broadcast(joined, { type: 'peer-joined', peer: { id, role: msg.role === 'viewer' ? 'viewer' : 'device' } }, id);
        break;
      }

      case 'leave': {
        const result = registry.leave(id);
        if (result) broadcast(result.room, { type: 'peer-left', id }, id);
        send(ws, { type: 'left' });
        break;
      }

      case 'control': {
        if (!room || room.hostId !== id) break;
        const targetId = String(msg.to || '');
        if (!room.peers.has(targetId)) break;
        send(clients.get(targetId), {
          type: 'relay',
          from: id,
          kind: 'control',
          data: { action: msg.action, payload: msg.payload },
        });
        break;
      }

      case 'remote-state': {
        if (!room) break;
        const active = Boolean(msg.active);

        // A controlled device may always revoke its own session.
        if (room.hostId !== id && active === false) {
          registry.setRemote(room.code, id, false);
          send(clients.get(room.hostId), { type: 'relay', from: id, kind: 'remote-state', data: { active: false } });
          send(clients.get(room.hostId), { type: 'remote-updated', id, active: false });
          break;
        }

        if (room.hostId !== id) break;
        const targetId = String(msg.to || '');
        if (!registry.setRemote(room.code, targetId, active)) break;
        send(clients.get(targetId), { type: 'relay', from: id, kind: 'remote-state', data: { active } });
        send(ws, { type: 'remote-updated', id: targetId, active });
        break;
      }

      case 'frame': {
        if (!room || room.hostId === id) break;
        send(clients.get(room.hostId), {
          type: 'relay',
          from: id,
          kind: 'frame',
          data: msg.data,
        });
        break;
      }

      case 'signal': {
        if (!room) break;
        const targetId = String(msg.to || '');
        if (!room.peers.has(targetId)) break;
        send(clients.get(targetId), {
          type: 'relay',
          from: id,
          kind: 'signal',
          data: msg.data,
        });
        break;
      }

      default:
        send(ws, { type: 'error', message: `Jenis pesan tidak dikenal: ${msg.type}` });
    }
  });

  ws.on('close', () => {
    clients.delete(id);
    const result = registry.leave(id);
    if (result) broadcast(result.room, { type: 'peer-left', id }, id);
  });
});

export function startServer(listenPort = port) {
  return new Promise((resolve) => {
    server.listen(listenPort, () => resolve(server));
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer().then(() => {
    console.log(`LATCHI Web listening on http://localhost:${port}`);
  });
}
