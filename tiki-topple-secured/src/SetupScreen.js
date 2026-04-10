import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet,
} from 'react-native';

const PLAYER_OPTIONS = [2, 3, 4];

export default function SetupScreen({ onStart, onBack }) {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState(['Player 1', 'Player 2', 'Player 3', 'Player 4']);

  const updateName = (i, val) => {
    const n = [...names];
    n[i] = val;
    setNames(n);
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>🗿 Tiki Topple</Text>
      <Text style={s.subtitle}>A strategic stacking game</Text>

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

      <Text style={s.label}>Player Names</Text>
      {Array.from({ length: playerCount }).map((_, i) => (
        <TextInput
          key={i}
          style={s.input}
          value={names[i]}
          onChangeText={v => updateName(i, v)}
          placeholder={`Player ${i + 1}`}
          placeholderTextColor="#666"
        />
      ))}

      <View style={s.infoBox}>
        <Text style={s.infoText}>
          {playerCount === 3 ? '3 rounds' : '4 rounds'} • {playerCount === 2 ? '7' : '6'} action cards each
        </Text>
      </View>

      <TouchableOpacity
        style={s.startBtn}
        onPress={() => onStart({ playerCount, playerNames: names.slice(0, playerCount) })}
      >
        <Text style={s.startText}>Start Game</Text>
      </TouchableOpacity>

      <TouchableOpacity style={s.backBtn} onPress={onBack}>
        <Text style={s.backText}>← Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 24, alignItems: 'center', paddingTop: 60 },
  title: { fontSize: 40, color: '#e9b44c', fontWeight: '800', marginBottom: 4 },
  subtitle: { color: '#888', fontSize: 16, marginBottom: 32 },
  label: { color: '#ccc', fontSize: 14, fontWeight: '600', alignSelf: 'flex-start', marginBottom: 8, marginTop: 16 },
  optionRow: { flexDirection: 'row', width: '100%' },
  optionBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center',
    borderWidth: 2, borderColor: 'transparent', marginRight: 10,
  },
  optionActive: { borderColor: '#e9b44c', backgroundColor: 'rgba(233,180,76,0.12)' },
  optionText: { color: '#aaa', fontSize: 16, fontWeight: '600' },
  optionTextActive: { color: '#e9b44c' },
  input: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10,
    padding: 12, color: '#e0e0e0', fontSize: 15, marginBottom: 8,
    borderWidth: 1, borderColor: '#333',
  },
  infoBox: {
    marginTop: 16, backgroundColor: 'rgba(233,180,76,0.1)', borderRadius: 10,
    padding: 12, width: '100%', alignItems: 'center',
  },
  infoText: { color: '#e9b44c', fontSize: 13 },
  startBtn: {
    marginTop: 24, backgroundColor: '#e9b44c', paddingVertical: 16,
    paddingHorizontal: 48, borderRadius: 14, width: '100%', alignItems: 'center',
  },
  startText: { color: '#1a1a2e', fontSize: 18, fontWeight: '700' },
  backBtn: { marginTop: 16, alignItems: 'center' },
  backText: { color: '#888', fontSize: 15 },
});
