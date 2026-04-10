// ============ TIKI TOPPLE - Accurate Game Engine ============

// 9 tikis with Hawaiian-inspired names
export const TIKIS = [
  { id: 0, name: 'Nani', bg: '#e74c3c' },        // Red
  { id: 1, name: 'Eepo', bg: '#1a5276' },         // Dark Blue
  { id: 2, name: 'Nui', bg: '#2ecc71' },           // Green
  { id: 3, name: 'Akamai', bg: '#e67e22' },        // Orange
  { id: 4, name: 'Lokahi', bg: '#9b59b6' },        // Purple
  { id: 5, name: 'Huhu', bg: '#f1c40f' },          // Yellow
  { id: 6, name: 'Kapu', bg: '#e91e8a' },          // Pink
  { id: 7, name: 'Hookipa', bg: '#95a5a6' },       // Grey
  { id: 8, name: 'Wikiwiki', bg: '#5dade2' },      // Light Blue
];

// Player colors
export const PLAYER_COLORS = [
  { name: 'Red', bg: '#e74c3c' },
  { name: 'Blue', bg: '#3498db' },
  { name: 'Green', bg: '#2ecc71' },
  { name: 'Orange', bg: '#e67e22' },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build the tiki stack: 3 groups of 3, each group shuffled, placed top to bottom
function buildTikiStack() {
  const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  // Split into 3 groups of 3
  const shuffled = shuffle(ids);
  const group1 = shuffle(shuffled.slice(0, 3));
  const group2 = shuffle(shuffled.slice(3, 6));
  const group3 = shuffle(shuffled.slice(6, 9));
  // Stack: index 0 = top (position 1), index 8 = bottom (position 9)
  return [...group1, ...group2, ...group3];
}

// Create secret tiki cards (each card has 3 tiki ids: top=9pts, mid=5pts, bot=2pts)
function buildSecretCards() {
  const ids = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  // Create 3 cards of 3 tikis each
  const cards = [];
  for (let i = 0; i < 9; i += 3) {
    cards.push([ids[i], ids[i + 1], ids[i + 2]]);
  }
  return shuffle(cards);
}

// Build action cards for a player
// Real game: Up1 ×2, Up2, Up3, Topple, Toast ×2 = 7 cards
// 3-4 players: remove one Tiki Up 1 = 6 cards
function buildActionCards(playerCount) {
  const cards = [
    { type: 'up', value: 1, label: 'Tiki Up 1' },
    { type: 'up', value: 1, label: 'Tiki Up 1' },
    { type: 'up', value: 2, label: 'Tiki Up 2' },
    { type: 'up', value: 3, label: 'Tiki Up 3' },
    { type: 'topple', label: 'Tiki Topple' },
    { type: 'toast', label: 'Tiki Toast' },
    { type: 'toast', label: 'Tiki Toast' },
  ];
  if (playerCount > 2) {
    // Remove one Tiki Up 1
    const idx = cards.findIndex(c => c.type === 'up' && c.value === 1);
    cards.splice(idx, 1);
  }
  return cards;
}

export function createGame({ playerCount, playerNames }) {
  const roundCount = playerCount === 3 ? 3 : 4;

  const players = [];
  for (let i = 0; i < playerCount; i++) {
    players.push({
      id: i,
      name: playerNames[i] || `Player ${i + 1}`,
      color: PLAYER_COLORS[i],
      score: 0,
    });
  }

  const game = {
    players,
    playerCount,
    roundCount,
    currentRound: 1,
    startingPlayer: 0,
    // Round state will be set by startRound
    tikiStack: [],
    secretCards: {},
    hands: {},
    currentPlayer: 0,
    firstCardPlayed: false,
    roundOver: false,
    gameOver: false,
  };

  return startRound(game);
}

export function startRound(game) {
  const stack = buildTikiStack();
  const secrets = buildSecretCards();
  const hands = {};
  const secretCards = {};

  for (let i = 0; i < game.playerCount; i++) {
    hands[i] = buildActionCards(game.playerCount);
    secretCards[i] = secrets[i % secrets.length];
  }

  return {
    ...game,
    tikiStack: stack, // index 0 = top position (1st), higher index = lower position
    secretCards,
    hands,
    currentPlayer: game.startingPlayer,
    firstCardPlayed: false,
    roundOver: false,
  };
}

// ============ ACTIONS ============

// Tiki Up: move a tiki up N positions in the stack
export function playTikiUp(game, tikiId, value) {
  const stack = [...game.tikiStack];
  const idx = stack.indexOf(tikiId);
  if (idx === -1 || idx < value) return null; // can't move up past top

  // Remove tiki from current position
  stack.splice(idx, 1);
  // Insert at new position (idx - value)
  stack.splice(idx - value, 0, tikiId);

  return afterCardPlayed(game, stack);
}

// Tiki Topple: move a tiki to the bottom of the stack
export function playTikiTopple(game, tikiId) {
  const stack = [...game.tikiStack];
  const idx = stack.indexOf(tikiId);
  if (idx === -1) return null;

  stack.splice(idx, 1);
  stack.push(tikiId);

  return afterCardPlayed(game, stack);
}

// Tiki Toast: remove the bottom tiki from the game (for this round)
export function playTikiToast(game) {
  const stack = [...game.tikiStack];
  stack.pop(); // remove bottom tiki

  return afterCardPlayed(game, stack);
}

function afterCardPlayed(game, newStack) {
  // Remove the played card from hand
  const hands = { ...game.hands };
  // (card removal is handled by the caller before passing to play functions)

  const newGame = {
    ...game,
    tikiStack: newStack,
    firstCardPlayed: true,
  };

  // Check round end conditions
  if (newStack.length <= 3 || allHandsEmpty(newGame)) {
    return { ...newGame, roundOver: true };
  }

  // Advance to next player
  return advancePlayer(newGame);
}

function allHandsEmpty(game) {
  for (let i = 0; i < game.playerCount; i++) {
    if (game.hands[i].length > 0) return false;
  }
  return true;
}

function advancePlayer(game) {
  let next = (game.currentPlayer + 1) % game.playerCount;
  // Skip players with no cards
  let attempts = 0;
  while (game.hands[next].length === 0 && attempts < game.playerCount) {
    next = (next + 1) % game.playerCount;
    attempts++;
  }
  return { ...game, currentPlayer: next };
}

// ============ SCORING ============

export function scoreRound(game) {
  const scores = {};
  game.players.forEach(p => { scores[p.id] = 0; });

  for (let i = 0; i < game.playerCount; i++) {
    const card = game.secretCards[i]; // [topTiki, midTiki, botTiki]
    const topTiki = card[0];
    const midTiki = card[1];
    const botTiki = card[2];

    // Top tiki on card: 9 points if in position 1 (index 0)
    const topPos = game.tikiStack.indexOf(topTiki);
    if (topPos === 0) scores[i] += 9;

    // Mid tiki on card: 5 points if in position 1 or 2 (index 0 or 1)
    const midPos = game.tikiStack.indexOf(midTiki);
    if (midPos !== -1 && midPos <= 1) scores[i] += 5;

    // Bot tiki on card: 2 points if in position 1, 2, or 3 (index 0, 1, or 2)
    const botPos = game.tikiStack.indexOf(botTiki);
    if (botPos !== -1 && botPos <= 2) scores[i] += 2;
  }

  return scores;
}

export function applyRoundScores(game) {
  const scores = scoreRound(game);
  const players = game.players.map(p => ({
    ...p,
    score: p.score + (scores[p.id] || 0),
  }));

  const nextRound = game.currentRound + 1;
  const gameOver = nextRound > game.roundCount;
  const nextStarting = (game.startingPlayer + 1) % game.playerCount;

  const newGame = {
    ...game,
    players,
    currentRound: nextRound,
    startingPlayer: nextStarting,
    gameOver,
  };

  return { newGame, roundScores: scores };
}

// Remove a card from a player's hand by index
export function removeCard(game, playerIdx, cardIdx) {
  const hands = {};
  for (let i = 0; i < game.playerCount; i++) {
    hands[i] = i === playerIdx
      ? game.hands[i].filter((_, j) => j !== cardIdx)
      : [...game.hands[i]];
  }
  return { ...game, hands };
}

// Check if Tiki Toast can be played (not as first card of round)
export function canPlayToast(game) {
  return game.firstCardPlayed;
}

// Get valid tiki targets for Tiki Up N
export function getValidUpTargets(game, value) {
  return game.tikiStack.filter((tikiId, idx) => idx >= value);
}
