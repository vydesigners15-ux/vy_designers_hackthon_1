import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '🗿',
    title: 'Welcome to Tiki Topple!',
    body: 'A tactical game of totem domination. Secretly push your tikis to the top while sabotaging your opponents!',
  },
  {
    emoji: '🎴',
    title: 'Secret Card',
    body: 'Each round you get a secret card with 3 tikis. Get them to the top of the stack to score points!\n\n• Top tiki → 9 pts if 1st place\n• Middle tiki → 5 pts if 1st or 2nd\n• Bottom tiki → 2 pts if 1st, 2nd, or 3rd',
  },
  {
    emoji: '⬆',
    title: 'Tiki Up Cards',
    body: 'Play a Tiki Up card to move any tiki up 1, 2, or 3 positions in the stack. The tiki must move the exact number shown on the card.',
  },
  {
    emoji: '⬇',
    title: 'Tiki Topple Card',
    body: 'Send any tiki crashing down to the bottom of the stack! Great for sabotaging opponents\' tikis.',
  },
  {
    emoji: '🔥',
    title: 'Tiki Toast Card',
    body: 'Eliminate the bottom tiki from the round entirely! It\'s removed from the board.\n\nNote: Cannot be the first card played in a round.',
  },
  {
    emoji: '🏆',
    title: 'Winning the Game',
    body: '2 players → 4 rounds\n3 players → 3 rounds\n4 players → 4 rounds\n\nA round ends when only 3 tikis remain or all cards are played. Highest total score wins!',
  },
];

export default function TutorialScreen({ onDone }) {
  const [page, setPage] = useState(0);
  const isLast = page === SLIDES.length - 1;
  const slide = SLIDES[page];

  return (
    <View style={s.container}>
      {/* Skip button */}
      <TouchableOpacity style={s.skipBtn} onPress={onDone}>
        <Text style={s.skipText}>Skip</Text>
      </TouchableOpacity>

      <View style={s.slideArea}>
        <Text style={s.emoji}>{slide.emoji}</Text>
        <Text style={s.title}>{slide.title}</Text>
        <Text style={s.body}>{slide.body}</Text>
      </View>

      {/* Dots */}
      <View style={s.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[s.dot, i === page && s.dotActive]} />
        ))}
      </View>

      {/* Navigation */}
      <View style={s.navRow}>
        {page > 0 ? (
          <TouchableOpacity style={s.navBtn} onPress={() => setPage(page - 1)}>
            <Text style={s.navBtnText}>← Back</Text>
          </TouchableOpacity>
        ) : <View style={s.navBtn} />}

        <TouchableOpacity
          style={[s.navBtn, s.navBtnPrimary]}
          onPress={isLast ? onDone : () => setPage(page + 1)}
        >
          <Text style={s.navBtnPrimaryText}>{isLast ? 'Let\'s Play!' : 'Next →'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 50, paddingBottom: 30 },
  skipBtn: { position: 'absolute', top: 54, right: 20, zIndex: 10 },
  skipText: { color: '#777', fontSize: 15 },

  slideArea: {
    flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32,
  },
  emoji: { fontSize: 64, marginBottom: 20 },
  title: { fontSize: 26, color: '#e9b44c', fontWeight: '800', textAlign: 'center', marginBottom: 16 },
  body: { fontSize: 15, color: '#ccc', textAlign: 'center', lineHeight: 22 },

  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  dot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: '#e9b44c', width: 20 },

  navRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24,
  },
  navBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, minWidth: 120, alignItems: 'center' },
  navBtnText: { color: '#888', fontSize: 15, fontWeight: '600' },
  navBtnPrimary: { backgroundColor: '#e9b44c' },
  navBtnPrimaryText: { color: '#1a1a2e', fontSize: 15, fontWeight: '700' },
});
