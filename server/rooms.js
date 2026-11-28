import { randomInt } from 'node:crypto';

// Characters that are easy to read aloud and type on a phone keyboard.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCode(length = 6) {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}

export class RoomRegistry {
  constructor() {
    this.rooms = new Map();
    this.clientRoom = new Map();
  }

  create(hostId) {
    let code = generateCode();
    while (this.rooms.has(code)) code = generateCode();
    const room = {
      code,
      hostId,
      createdAt: Date.now(),
      peers: new Map([[hostId, { id: hostId, role: 'host', remote: false }]]),
    };
    this.rooms.set(code, room);
    this.clientRoom.set(hostId, code);
    return room;
  }

  join(code, id, role = 'device') {
    const room = this.rooms.get(code);
    if (!room) return null;
    if (this.clientRoom.has(id)) this.leave(id);
    room.peers.set(id, { id, role, remote: false });
    this.clientRoom.set(id, code);
    return room;
  }

  leave(id) {
    const code = this.clientRoom.get(id);
    if (!code) return null;
    this.clientRoom.delete(id);
    const room = this.rooms.get(code);
    if (!room) return null;

    room.peers.delete(id);
    if (room.hostId === id) {
      this.rooms.delete(code);
      for (const peerId of room.peers.keys()) this.clientRoom.delete(peerId);
      return { room, closed: true };
    }
    if (room.peers.size === 0) this.rooms.delete(code);
    return { room, closed: false };
  }

  setRemote(code, id, active) {
    const room = this.rooms.get(code);
    if (!room) return false;
    const peer = room.peers.get(id);
    if (!peer) return false;
    peer.remote = Boolean(active);
    return true;
  }

  get(code) {
    return this.rooms.get(code);
  }

  roomFor(id) {
    const code = this.clientRoom.get(id);
    return code ? this.rooms.get(code) : null;
  }

  snapshot(room) {
    return {
      code: room.code,
      hostId: room.hostId,
      peers: [...room.peers.values()].map((peer) => ({ ...peer })),
    };
  }
}
