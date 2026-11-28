import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { startServer } from './index.js';

function openClient(url) {
  const ws = new WebSocket(url);
  const inbox = [];
  const waiters = [];

  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    const index = waiters.findIndex((waiter) => waiter.type === msg.type);
    if (index >= 0) {
      const [waiter] = waiters.splice(index, 1);
      waiter.resolve(msg);
    } else {
      inbox.push(msg);
    }
  });

  return {
    ws,
    ready: new Promise((resolve) => ws.on('open', resolve)),
    send: (payload) => ws.send(JSON.stringify(payload)),
    next(type) {
      const index = inbox.findIndex((msg) => msg.type === type);
      if (index >= 0) return Promise.resolve(inbox.splice(index, 1)[0]);
      return new Promise((resolve, reject) => {
        const waiter = { type, resolve };
        waiters.push(waiter);
        setTimeout(() => {
          const position = waiters.indexOf(waiter);
          if (position >= 0) {
            waiters.splice(position, 1);
            reject(new Error(`Timeout menunggu ${type}`));
          }
        }, 3000);
      });
    },
    close: () => ws.close(),
  };
}

test('full room flow: create, join, remote notice, frame and control relay', async () => {
  const server = await startServer(0);
  const { port } = server.address();
  const url = `ws://127.0.0.1:${port}/ws`;

  const host = openClient(url);
  await host.ready;
  const welcomeHost = await host.next('welcome');
  host.send({ type: 'create' });
  const created = await host.next('created');
  assert.equal(created.code.length, 6);
  assert.equal(created.hostId, welcomeHost.id);

  const device = openClient(url);
  await device.ready;
  const welcomeDevice = await device.next('welcome');
  device.send({ type: 'join', code: created.code, role: 'device' });
  const joined = await device.next('joined');
  assert.equal(joined.code, created.code);
  assert.equal(joined.peers.length, 2);
  const peerJoined = await host.next('peer-joined');
  assert.equal(peerJoined.peer.id, welcomeDevice.id);

  host.send({ type: 'remote-state', to: welcomeDevice.id, active: true });
  const notice = await device.next('relay');
  assert.equal(notice.kind, 'remote-state');
  assert.equal(notice.data.active, true);
  const updated = await host.next('remote-updated');
  assert.equal(updated.active, true);

  device.send({ type: 'frame', data: 'data:image/jpeg;base64,AAAA' });
  const frame = await host.next('relay');
  assert.equal(frame.kind, 'frame');
  assert.equal(frame.data, 'data:image/jpeg;base64,AAAA');

  host.send({ type: 'control', to: welcomeDevice.id, action: 'tap', payload: { x: 0.4, y: 0.6 } });
  const control = await device.next('relay');
  assert.equal(control.kind, 'control');
  assert.equal(control.data.action, 'tap');
  assert.equal(control.data.payload.x, 0.4);

  device.send({ type: 'remote-state', active: false, to: created.hostId });
  const stopped = await host.next('relay');
  assert.equal(stopped.kind, 'remote-state');
  assert.equal(stopped.data.active, false);

  device.close();
  host.close();
  await new Promise((resolve) => server.close(resolve));
});
