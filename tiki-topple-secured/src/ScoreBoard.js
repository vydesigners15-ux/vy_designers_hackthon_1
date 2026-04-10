import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, ScrollView, StyleSheet } from 'react-native';

const TRACK_MAX = 35;

export default function ScoreBoard({ players, prevScores, animated }) {
  const anims = useRef(
    players.map((p, i) => new Animated.Value(prevScores ? prevScores[i] : p.score))
  ).current;

  useEffect(() => {
    if (!animated) return;
    const animations = players.map((p, i) =>
      Animated.timing(anims[i], {
        toValue: p.score,
        duration: 1200,
        delay: i * 400,
        useNativeDriver: false,
      })
    );
    Animated.stagger(300, animations).start();
  }, [players, animated, anims]);

  return (
    <View style={s.container}>
      <Text style={s.title}>Score Track</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={s.track}>
          {/* Track cells */}
          <View style={s.cellRow}>
            {Array.from({ length: TRACK_MAX + 1 }, (_, i) => (
              <View key={i} style={[s.cell, i === 0 && s.cellStart, i === TRACK_MAX && s.cellEnd]}>
                <Text style={s.cellText}>{i}</Text>
              </View>
            ))}
          </View>

          {/* Player pawns */}
          {players.map((p, i) => {
            const left = anims[i].interpolate({
              inputRange: [0, TRACK_MAX],
              outputRange: [0, TRACK_MAX * 38],
              extrapolate: 'clamp',
            });
            const topOffset = 28 + i * 22;
            return (
              <Animated.View
                key={p.id}
                style={[
                  s.pawn,
                  {
                    backgroundColor: p.color.bg,
                    left: Animated.add(left, 5),
                    top: topOffset,
                  },
                ]}
              >
                <Text style={s.pawnText}>{p.name.substring(0, 1)}</Text>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>

      {/* Legend */}
      <View style={s.legend}>
        {players.map(p => (
          <View key={p.id} style={s.legendItem}>
            <View style={[s.legendDot, { backgroundColor: p.color.bg }]} />
            <Text style={s.legendName}>{p.name}</Text>
            <Text style={s.legendScore}>{p.score}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { marginBottom: 16 },
  title: { color: '#999', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  track: { height: 120, position: 'relative' },
  cellRow: { flexDirection: 'row' },
  cell: {
    width: 38, height: 24, backgroundColor: 'rgba(255,255,255,0.06)',
    borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  cellStart: { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  cellEnd: { borderTopRightRadius: 6, borderBottomRightRadius: 6, borderRightWidth: 0 },
  cellText: { color: '#555', fontSize: 9 },
  pawn: {
    position: 'absolute', width: 28, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4, shadowRadius: 3, elevation: 4,
  },
  pawnText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  legend: { flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendName: { color: '#ccc', fontSize: 12, marginRight: 6 },
  legendScore: { color: '#e9b44c', fontSize: 13, fontWeight: '700' },
});
