// Firebase Realtime Database via REST API (no SDK needed, works on Snack)

const DB_URL = process.env.EXPO_PUBLIC_FIREBASE_DB_URL;

// Generate a 6-char room code
function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

async function fbGet(path) {
  const res = await fetch(`${DB_URL}/${path}.json`);
  return res.json();
}

async function fbSet(path, data) {
  await fetch(`${DB_URL}/${path}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

async function fbUpdate(path, data) {
  await fetch(`${DB_URL}/${path}.json`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

async function fbDelete(path) {
  await fetch(`${DB_URL}/${path}.json`, { method: 'DELETE' });
}

// Create a new room
export async function createRoom(hostName, playerCount) {
  const code = generateCode();
  await fbSet(`rooms/${code}`, {
    host: hostName,
    playerCount,
    players: { 0: { name: hostName, ready: true } },
    playerSlots: 1,
    status: 'waiting',
    gameState: null,
    createdAt: Date.now(),
  });
  return code;
}

// Join an existing room
export async function joinRoom(code, playerName) {
  const room = await fbGet(`rooms/${code}`);
  if (!room) return { error: 'Room not found' };
  if (room.status !== 'waiting') return { error: 'Game already started' };
  if (room.playerSlots >= room.playerCount) return { error: 'Room is full' };

  const slotIndex = room.playerSlots;
  await fbUpdate(`rooms/${code}`, {
    [`players/${slotIndex}`]: { name: playerName, ready: true },
    playerSlots: slotIndex + 1,
  });
  return { slotIndex };
}

// Poll room state (since REST API doesn't support listeners)
// Returns a cleanup function like onValue would
export function onRoomUpdate(code, callback) {
  let active = true;

  const poll = async () => {
    while (active) {
      try {
        const data = await fbGet(`rooms/${code}`);
        if (data && active) callback(data);
      } catch (e) {
        // ignore fetch errors, retry
      }
      await new Promise(r => setTimeout(r, 1000)); // poll every 1s
    }
  };

  poll();
  return () => { active = false; };
}

// Update game state in room
export async function updateGameState(code, gameState) {
  await fbUpdate(`rooms/${code}`, { gameState });
}

// Update room status
export async function updateRoomStatus(code, status) {
  await fbUpdate(`rooms/${code}`, { status });
}

// Update full room data
export async function updateRoom(code, data) {
  await fbUpdate(`rooms/${code}`, data);
}

// Delete room
export async function deleteRoom(code) {
  await fbDelete(`rooms/${code}`);
}
