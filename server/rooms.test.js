import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomRegistry, generateCode } from './rooms.js';

test('generated room codes are six uppercase readable characters', () => {
  for (let i = 0; i < 50; i += 1) {
    assert.match(generateCode(), /^[A-HJ-NP-Z2-9]{6}$/);
  }
});

test('host creates a room and is the only initial peer', () => {
  const registry = new RoomRegistry();
  const room = registry.create('host-1');
  assert.equal(room.code.length, 6);
  assert.equal(room.hostId, 'host-1');
  assert.equal(room.peers.size, 1);
  assert.equal(room.peers.get('host-1').role, 'host');
  assert.equal(registry.roomFor('host-1'), room);
});

test('device joins an existing room and receives a snapshot', () => {
  const registry = new RoomRegistry();
  const room = registry.create('host-1');
  const joined = registry.join(room.code, 'device-1', 'device');
  assert.ok(joined);
  assert.equal(joined.peers.size, 2);
  assert.equal(joined.peers.get('device-1').role, 'device');
  const snapshot = registry.snapshot(joined);
  assert.equal(snapshot.peers.length, 2);
});

test('joining an unknown room fails without side effects', () => {
  const registry = new RoomRegistry();
  assert.equal(registry.join('ZZZZZZ', 'device-1'), null);
  assert.equal(registry.roomFor('device-1'), null);
});

test('disabled remote state is tracked per device', () => {
  const registry = new RoomRegistry();
  const room = registry.create('host-1');
  registry.join(room.code, 'device-1', 'device');
  assert.equal(registry.setRemote(room.code, 'device-1', true), true);
  assert.equal(room.peers.get('device-1').remote, true);
  assert.equal(registry.setRemote(room.code, 'missing', true), false);
  assert.equal(registry.setRemote(room.code, 'device-1', false), true);
  assert.equal(room.peers.get('device-1').remote, false);
});

test('leaving removes the peer and closing the host removes the room', () => {
  const registry = new RoomRegistry();
  const room = registry.create('host-1');
  registry.join(room.code, 'device-1', 'device');
  const deviceLeave = registry.leave('device-1');
  assert.equal(deviceLeave.closed, false);
  assert.equal(room.peers.size, 1);

  const hostLeave = registry.leave('host-1');
  assert.equal(hostLeave.closed, true);
  assert.equal(registry.get(room.code), undefined);
  assert.equal(registry.roomFor('device-1'), null);
});
