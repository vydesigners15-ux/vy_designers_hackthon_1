# 🗿 Tiki Topple

A digital implementation of the classic board game **Tiki Topple — The Tactical Game of Totem Domination**, built for the NPC Board2Code Hackathon 2026.

## 🎮 How to Play

Tiki Topple is a turn-based strategy game where 2–4 players secretly try to get their assigned tikis to the top of a 9-tiki stack.

### Setup
- 9 named tikis are placed in a randomized vertical stack
- Each player receives a **secret card** with 3 tikis they're trying to promote
- Each player gets a hand of action cards (7 for 2 players, 6 for 3-4 players)

### Actions (one per turn)
| Card | Count | Effect |
|------|-------|--------|
| **Tiki Up 1** | ×2 (×1 for 3-4p) | Move any tiki up 1 position |
| **Tiki Up 2** | ×1 | Move any tiki up 2 positions |
| **Tiki Up 3** | ×1 | Move any tiki up 3 positions |
| **Tiki Topple** | ×1 | Send any tiki to the bottom of the stack |
| **Tiki Toast** | ×2 | Eliminate the bottom tiki (cannot be first card played) |

### Scoring (per round)
- **Top tiki** on your secret card → **9 points** if it finishes in 1st position
- **Middle tiki** → **5 points** if it finishes in 1st or 2nd position
- **Bottom tiki** → **2 points** if it finishes in 1st, 2nd, or 3rd position

### Round ends when:
- Only 3 tikis remain, OR
- All players have played all their cards

### Game length
- 2 players → 4 rounds
- 3 players → 3 rounds
- 4 players → 4 rounds

### Ties
If players are tied at the end, a tiebreaker round is played.

## 🗿 The Nine Tikis

| Color | Name |
|-------|------|
| 🔴 Red | Nani |
| 🔵 Dark Blue | Eepo |
| 🟢 Green | Nui |
| 🟠 Orange | Akamai |
| 🟣 Purple | Lokahi |
| 🟡 Yellow | Huhu |
| 🩷 Pink | Kapu |
| ⚪ Grey | Hookipa |
| 🩵 Light Blue | Wikiwiki |

## ✨ Features

- **Local Multiplayer** — Pass-and-play on a single device with a handoff screen to protect secret cards
- **Online Multiplayer** — Create/join rooms with a 6-letter code, powered by Firebase Realtime Database
- **Visual Tiki Totem** — Stacked tiki face images in a vertical totem, just like the real board game
- **Uno-style Card Fan** — Action cards displayed as a fanned hand with rotation and lift on selection
- **Tap to Cancel** — Re-tap a selected card to deselect it
- **Animated Score Track** — Pawns slide along a 0–35 score track at the end of each round
- **Player-colored Action Cards** — Cards match each player's color
- **Tie Detection** — Properly handles tied scores with tiebreaker prompt
- **Winner Display** — Crown banner for the winner at game end
- **Navigation** — Back buttons on all screens, exit button during gameplay

## 🛠 Tech Stack

- **React Native** (Expo)
- **Firebase Realtime Database** (REST API — no native SDK needed)
- **JavaScript**
- Platform: Android, iOS, Web via Expo

## 🚀 Running the Project

### Expo Go (recommended)
```bash
cd TikiTopple
npm install
npx expo start
```
Scan the QR code with Expo Go on your phone.

### Expo Snack
Upload all files to [snack.expo.dev](https://snack.expo.dev) and run directly in the browser.

## 📁 Project Structure

```
TikiTopple/
├── App.js                    # Main app with routing, menu, game flow
├── package.json
├── assets/
│   ├── box-art.png           # Title screen background
│   ├── tiki-mask.png         # Handoff screen image
│   ├── tiki-red.png          # Nani
│   ├── tiki-brown.png        # Eepo
│   ├── tiki-green.png        # Nui
│   ├── tiki-orange.png       # Akamai
│   ├── tiki-purple.png       # Lokahi
│   ├── tiki-yellow.png       # Huhu
│   ├── tiki-pink.png         # Kapu
│   ├── tiki-grey.png         # Hookipa
│   └── tiki-blue.png         # Wikiwiki
└── src/
    ├── gameEngine.js         # Core game logic (stack, cards, scoring)
    ├── firebase.js           # Firebase REST API for online multiplayer
    ├── tikiImages.js         # Image asset mapping for tiki faces
    ├── SetupScreen.js        # Local game setup (player count, names)
    ├── LobbyScreen.js        # Online room creation/joining
    ├── GameScreen.js         # Main gameplay screen
    ├── GameScreenStyles.js   # Game screen styles
    ├── RoundEndScreen.js     # Round results and score reveal
    └── ScoreBoard.js         # Animated score track component
```

## 📝 Assumptions & Simplifications

- Secret tiki cards are generated randomly each round (3 cards of 3 tikis each)
- In 3–4 player games, one Tiki Up 1 card is removed per the original rules
- Online multiplayer uses polling (1s interval) via Firebase REST API for Snack compatibility
- Score track goes to 35 matching the original board game
- Tiki Toast cannot be the first card played in a round

## 👥 Team

Built at NPC Board2Code Hackathon 2026, Lovely Professional University.
