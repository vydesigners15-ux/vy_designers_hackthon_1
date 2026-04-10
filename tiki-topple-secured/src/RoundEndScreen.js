import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet } from 'react-native';
import { TIKIS } from './gameEngine';
import ScoreBoard from './ScoreBoard';
import TIKI_IMAGES from './tikiImages';

export default function RoundEndScreen({ gameState, roundScores, onNextRound, onGameEnd, isLastRound }) {
  const state = gameState;

  // Calculate previous scores (before this round was applied)
  const prevScores = state.players.map((p, i) => p.score - (roundScores[i] || 0));

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>
        {isLastRound ? '🏆 Game Over!' : `Round ${state.currentRound - 1} Complete`}
      </Text>

      {/* Winner announcement for game over */}
      {isLastRound && (() => {
        const sorted = [...state.players].sort((a, b) => b.score - a.score);
        const topScore = sorted[0].score;
        const winners = sorted.filter(p => p.score === topScore);

        if (winners.length > 1) {
          return (
            <View style={s.tieBanner}>
              <Text style={s.winnerEmoji}>⚔️</Text>
              <Text style={s.tieName}>It's a Tie!</Text>
              <Text style={s.tieNames}>{winners.map(w => w.name).join(' & ')}</Text>
              <Text style={s.tieHint}>Per the rules, tied players should play a tiebreaker round!</Text>
            </View>
          );
        }

        const winner = winners[0];
        return (
          <View style={s.winnerBanner}>
            <Text style={s.winnerEmoji}>👑</Text>
            <Text style={[s.winnerName, { color: winner.color.bg }]}>{winner.name} Wins!</Text>
            <Text style={s.winnerScore}>{winner.score} points</Text>
          </View>
        );
      })()}

      {/* Animated Score Board */}
      <ScoreBoard
        players={state.players}
        prevScores={prevScores}
        animated={true}
      />

      {/* Show each player's secret card and score */}
      {state.players.map((p, i) => {
        const secret = state.secretCards[i];
        const pts = roundScores[i] || 0;
        return (
          <View key={p.id} style={[s.playerBlock, { borderLeftColor: p.color.bg, borderLeftWidth: 3 }]}>
            <View style={s.playerHeader}>
              <View style={[s.dot, { backgroundColor: p.color.bg }]} />
              <Text style={s.pName}>{p.name}</Text>
              <Text style={s.pScore}>+{pts} pts</Text>
            </View>
            <View style={s.secretRow}>
              {secret.map((tikiId, j) => {
                const tiki = TIKIS[tikiId];
                const pos = state.tikiStack.indexOf(tikiId);
                const labels = ['9pts if 1st', '5pts if 1st-2nd', '2pts if 1st-3rd'];
                const scored = (j === 0 && pos === 0) ||
                               (j === 1 && pos !== -1 && pos <= 1) ||
                               (j === 2 && pos !== -1 && pos <= 2);
                return (
                  <View key={tikiId} style={[s.secretTiki, scored && s.secretScored]}>
                    <Image source={TIKI_IMAGES[tikiId]} style={s.tikiImg} resizeMode="contain" />
                    <Text style={s.tikiLabel}>{tiki.name}</Text>
                    <Text style={[s.tikiPts, scored && s.tikiPtsScored]}>
                      {labels[j]}
                    </Text>
                    {pos !== -1 && <Text style={s.tikiPos}>Pos: {pos + 1}</Text>}
                    {pos === -1 && <Text style={s.tikiElim}>Eliminated</Text>}
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}

      {/* Final rankings (sorted) */}
      <Text style={s.totalLabel}>{isLastRound ? 'Final Rankings' : 'Standings'}</Text>
      {[...state.players].sort((a, b) => b.score - a.score).map((p, i) => {
        const medals = ['🥇', '🥈', '🥉', '4️⃣'];
        return (
          <View key={p.id} style={[s.totalRow, i === 0 && isLastRound && s.winner]}>
            <Text style={s.medal}>{isLastRound ? (medals[i] || '') : ''}</Text>
            <View style={[s.dot, { backgroundColor: p.color.bg }]} />
            <Text style={s.totalName}>{p.name}</Text>
            <Text style={s.totalScore}>{p.score} pts</Text>
          </View>
        );
      })}

      <TouchableOpacity
        style={s.btn}
        onPress={isLastRound ? onGameEnd : onNextRound}
      >
        <Text style={s.btnText}>{isLastRound ? 'Play Again' : 'Next Round'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20, paddingTop: 50 },
  title: { fontSize: 28, color: '#e9b44c', fontWeight: '800', textAlign: 'center', marginBottom: 20 },

  winnerBanner: {
    alignItems: 'center', backgroundColor: 'rgba(233,180,76,0.1)',
    borderRadius: 16, padding: 20, marginBottom: 20,
    borderWidth: 2, borderColor: '#e9b44c',
  },
  winnerEmoji: { fontSize: 48, marginBottom: 8 },
  winnerName: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  winnerScore: { color: '#e9b44c', fontSize: 18, fontWeight: '600' },

  tieBanner: {
    alignItems: 'center', backgroundColor: 'rgba(231,76,60,0.1)',
    borderRadius: 16, padding: 20, marginBottom: 20,
    borderWidth: 2, borderColor: '#e74c3c',
  },
  tieName: { fontSize: 26, fontWeight: '800', color: '#e74c3c', marginBottom: 4 },
  tieNames: { color: '#e0e0e0', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  tieHint: { color: '#999', fontSize: 13, textAlign: 'center' },

  playerBlock: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14,
    padding: 14, marginBottom: 12,
  },
  playerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 8 },
  pName: { color: '#e0e0e0', fontSize: 16, fontWeight: '600', flex: 1 },
  pScore: { color: '#e9b44c', fontSize: 16, fontWeight: '700' },

  secretRow: { flexDirection: 'row' },
  secretTiki: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 10,
    padding: 8, alignItems: 'center', marginRight: 6,
  },
  secretScored: { backgroundColor: 'rgba(46,204,113,0.15)', borderWidth: 1, borderColor: '#2ecc71' },
  tikiDot: { width: 16, height: 16, borderRadius: 8, marginBottom: 4 },
  tikiImg: { width: 28, height: 34, marginBottom: 4, borderRadius: 3 },
  tikiLabel: { color: '#ccc', fontSize: 10, fontWeight: '600' },
  tikiPts: { color: '#777', fontSize: 9, marginTop: 2 },
  tikiPtsScored: { color: '#2ecc71' },
  tikiPos: { color: '#999', fontSize: 9, marginTop: 2 },
  tikiElim: { color: '#e74c3c', fontSize: 9, marginTop: 2 },

  totalLabel: { color: '#999', fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 8 },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 14, borderRadius: 12, marginBottom: 8,
  },
  winner: { borderWidth: 2, borderColor: '#e9b44c', backgroundColor: 'rgba(233,180,76,0.1)' },
  medal: { fontSize: 20, marginRight: 8 },
  totalName: { flex: 1, color: '#e0e0e0', fontSize: 15, fontWeight: '600', marginLeft: 8 },
  totalScore: { color: '#e9b44c', fontSize: 17, fontWeight: '700' },

  btn: {
    marginTop: 20, backgroundColor: '#e9b44c', paddingVertical: 16,
    borderRadius: 14, alignItems: 'center', marginBottom: 40,
  },
  btnText: { color: '#1a1a2e', fontSize: 18, fontWeight: '700' },
});
