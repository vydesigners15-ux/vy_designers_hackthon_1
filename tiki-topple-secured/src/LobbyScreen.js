import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { createRoom, joinRoom, onRoomUpdate } from './firebase';

const PLAYER_OPTIONS = [2, 3, 4];

export default function LobbyScreen({ onGameStart, onBack }) {
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [name, setName] = useState('');
  const [playerCount, setPlayerCount] = useState(2);
  const [roomCode, setRoomCode] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [room, setRoom] = useState(null);
  const [mySlot, setMySlot] = useState(null);
  const [currentCode, setCurrentCode] = useState('');

  useEffect(() => {
    if (!currentCode) return;
    const unsub = onRoomUpdate(currentCode, (data) => {
      setRoom(data);
      if (data.status === 'playing' && data.gameState) {
        onGameStart(data.gameState, currentCode, mySlot);
      }
    });
    return () => unsub();
  }, [currentCode, mySlot, onGameStart]);

  const handleCreate = async () => {
    if (!name.trim()) { Alert.alert('Enter your name'); return; }
    try {
      const code = await createRoom(name.trim(), playerCount);
      setCurrentCode(code);
      setMySlot(0);
      setWaiting(true);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleJoin = async () => {
    if (!name.trim()) { Alert.alert('Enter your name'); return; }
    if (!roomCode.trim()) { Alert.alert('Enter room code'); return; }
    try {
      const result = await joinRoom(roomCode.trim().toUpperCase(), name.trim());
      if (result.error) { Alert.alert('Error', result.error); return; }
      setCurrentCode(roomCode.trim().toUpperCase());
      setMySlot(result.slotIndex);
      setWaiting(true);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleLeave = () => {
    setWaiting(false);
    setCurrentCode('');
    setRoom(null);
    setMySlot(null);
    setMode(null);
  };

  if (waiting && room) {
    const players = room.players || {};
    const joined = Object.keys(players).length;
    const isHost = mySlot === 0;

    return (
      <ScrollView style={s.container} contentContainerStyle={s.content}>
        <Text style={s.title}>🗿 Waiting Room</Text>
        <View style={s.codeBox}>
          <Text style={s.codeLabel}>Room Code</Text>
          <Text style={s.code}>{currentCode}</Text>
          <Text style={s.codeHint}>Share this with friends</Text>
        </View>

        <Text style={s.label}>Players ({joined}/{room.playerCount})</Text>
        {Object.values(players).map((p, i) => (
          <View key={i} style={s.playerRow}>
            <View style={[s.dot, { backgroundColor: ['#e74c3c', '#3498db', '#2ecc71', '#e67e22'][i] }]} />
            <Text style={s.playerName}>{p.name}</Text>
            {i === 0 && <Text style={s.hostBadge}>HOST</Text>}
          </View>
        ))}

        {isHost && joined >= room.playerCount && (
          <TouchableOpacity style={s.startBtn} onPress={() => onStartGame()}>
            <Text style={s.startText}>Start Game</Text>
          </TouchableOpacity>
        )}

        {isHost && joined < room.playerCount && (
          <Text style={s.waitText}>Waiting for players to join...</Text>
        )}

        {!isHost && (
          <Text style={s.waitText}>Waiting for host to start...</Text>
        )}

        <TouchableOpacity style={s.leaveBtn} onPress={handleLeave}>
          <Text style={s.leaveText}>← Leave Room</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Mode selection
  if (!mode) {
    return (
      <ScrollView style={s.container} contentContainerStyle={s.content}>
        <Text style={s.title}>🗿 Tiki Topple</Text>
        <Text style={s.subtitle}>Online Multiplayer</Text>

        <TouchableOpacity style={s.modeBtn} onPress={() => setMode('create')}>
          <Text style={s.modeBtnIcon}>🏠</Text>
          <Text style={s.modeBtnText}>Create Room</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.modeBtn} onPress={() => setMode('join')}>
          <Text style={s.modeBtnIcon}>🔗</Text>
          <Text style={s.modeBtnText}>Join Room</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.backBtn} onPress={onBack}>
          <Text style={s.backText}>← Back to Menu</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>🗿 {mode === 'create' ? 'Create Room' : 'Join Room'}</Text>

      <Text style={s.label}>Your Name</Text>
      <TextInput
        style={s.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
        placeholderTextColor="#666"
      />

      {mode === 'create' && (
        <>
          <Text style={s.label}>Players</Text>
          <View style={s.optionRow}>
            {PLAYER_OPTIONS.map(n => (
              <TouchableOpacity
                key={n}
                style={[s.optionBtn, playerCount === n && s.optionActive]}
                onPress={() => setPlayerCount(n)}
              >
                <Text style={[s.optionText, playerCount === n && s.optionTextActive]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={s.startBtn} onPress={handleCreate}>
            <Text style={s.startText}>Create Room</Text>
          </TouchableOpacity>
        </>
      )}

      {mode === 'join' && (
        <>
          <Text style={s.label}>Room Code</Text>
          <TextInput
            style={s.input}
            value={roomCode}
            onChangeText={setRoomCode}
            placeholder="Enter 6-letter code"
            placeholderTextColor="#666"
            autoCapitalize="characters"
            maxLength={6}
          />
          <TouchableOpacity style={s.startBtn} onPress={handleJoin}>
            <Text style={s.startText}>Join Room</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={s.backBtn} onPress={() => setMode(null)}>
        <Text style={s.backText}>← Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  function onStartGame() {
    // Host creates the game and pushes state to Firebase
    // This is handled by the parent (App.js)
    const players = Object.values(room.players);
    const playerNames = players.map(p => p.name);
    onGameStart(null, currentCode, mySlot, { playerCount: room.playerCount, playerNames });
  }
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 24, alignItems: 'center', paddingTop: 60 },
  title: { fontSize: 32, color: '#e9b44c', fontWeight: '800', marginBottom: 4 },
  subtitle: { color: '#888', fontSize: 16, marginBottom: 32 },

  modeBtn: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14,
    padding: 20, alignItems: 'center', marginBottom: 12,
    borderWidth: 2, borderColor: 'transparent',
  },
  modeBtnIcon: { fontSize: 32, marginBottom: 6 },
  modeBtnText: { color: '#e0e0e0', fontSize: 17, fontWeight: '600' },

  label: { color: '#ccc', fontSize: 14, fontWeight: '600', alignSelf: 'flex-start', marginBottom: 8, marginTop: 16 },
  input: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10,
    padding: 12, color: '#e0e0e0', fontSize: 15, marginBottom: 8,
    borderWidth: 1, borderColor: '#333',
  },
  optionRow: { flexDirection: 'row', width: '100%' },
  optionBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center',
    borderWidth: 2, borderColor: 'transparent', marginRight: 10,
  },
  optionActive: { borderColor: '#e9b44c', backgroundColor: 'rgba(233,180,76,0.12)' },
  optionText: { color: '#aaa', fontSize: 16, fontWeight: '600' },
  optionTextActive: { color: '#e9b44c' },

  startBtn: {
    marginTop: 24, backgroundColor: '#e9b44c', paddingVertical: 16,
    borderRadius: 14, width: '100%', alignItems: 'center',
  },
  startText: { color: '#1a1a2e', fontSize: 18, fontWeight: '700' },
  backBtn: { marginTop: 16 },
  backText: { color: '#888', fontSize: 15 },

  // Waiting room
  codeBox: {
    backgroundColor: 'rgba(233,180,76,0.1)', borderRadius: 14, padding: 20,
    alignItems: 'center', width: '100%', marginTop: 20, marginBottom: 10,
    borderWidth: 1, borderColor: '#e9b44c',
  },
  codeLabel: { color: '#999', fontSize: 12, marginBottom: 4 },
  code: { color: '#e9b44c', fontSize: 36, fontWeight: '800', letterSpacing: 6 },
  codeHint: { color: '#777', fontSize: 12, marginTop: 4 },

  playerRow: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)', padding: 14, borderRadius: 10,
    marginBottom: 6,
  },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 10 },
  playerName: { color: '#e0e0e0', fontSize: 15, fontWeight: '600', flex: 1 },
  hostBadge: { color: '#e9b44c', fontSize: 11, fontWeight: '700', backgroundColor: 'rgba(233,180,76,0.15)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  waitText: { color: '#888', fontSize: 14, marginTop: 20 },
  leaveBtn: { marginTop: 24, alignItems: 'center' },
  leaveText: { color: '#ef9a9a', fontSize: 15, fontWeight: '600' },
});
