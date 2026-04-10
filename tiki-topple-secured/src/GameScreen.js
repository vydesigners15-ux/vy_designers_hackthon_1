import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Modal, Image,
} from 'react-native';
import {
  TIKIS, PLAYER_COLORS,
  playTikiUp, playTikiTopple, playTikiToast,
  removeCard, canPlayToast, getValidUpTargets,
} from './gameEngine';
import st from './GameScreenStyles';
import TIKI_IMAGES from './tikiImages';

export default function GameScreen({ gameState, onUpdate, onRoundEnd, isOnline, mySlot, onExit }) {
  const [selectedCard, setSelectedCard] = useState(null);
  const [selectingTiki, setSelectingTiki] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [handoff, setHandoff] = useState(!isOnline);
  const [prevPlayer, setPrevPlayer] = useState(null);

  const state = gameState;
  const player = state.players[state.currentPlayer];
  const hand = state.hands[state.currentPlayer];
  const isMyTurn = !isOnline || state.currentPlayer === mySlot;
  const secretOwner = isOnline ? mySlot : state.currentPlayer;
  const secret = state.secretCards[secretOwner];

  useEffect(() => {
    if (!isOnline && prevPlayer !== null && prevPlayer !== state.currentPlayer) {
      setHandoff(true);
    }
    setPrevPlayer(state.currentPlayer);
  }, [state.currentPlayer, isOnline, prevPlayer]);

  const resetSelection = () => {
    setSelectedCard(null);
    setSelectingTiki(false);
  };

  const handleCardSelect = (idx) => {
    if (!isMyTurn) return;

    // Re-tap to cancel
    if (selectedCard && selectedCard.index === idx) {
      resetSelection();
      return;
    }

    const card = hand[idx];
    if (card.type === 'toast' && !canPlayToast(state)) return;

    setSelectedCard({ index: idx, card });

    if (card.type === 'toast') {
      const newGame = removeCard(state, state.currentPlayer, idx);
      const result = playTikiToast(newGame);
      if (result) {
        resetSelection();
        if (result.roundOver) onRoundEnd(result);
        else onUpdate(result);
      }
    } else {
      setSelectingTiki(true);
    }
  };

  const handleTikiSelect = (tikiId) => {
    if (!selectedCard) return;
    const { index, card } = selectedCard;
    let newGame = removeCard(state, state.currentPlayer, index);
    let result = null;
    if (card.type === 'up') result = playTikiUp(newGame, tikiId, card.value);
    else if (card.type === 'topple') result = playTikiTopple(newGame, tikiId);
    if (result) {
      resetSelection();
      if (result.roundOver) onRoundEnd(result);
      else onUpdate(result);
    }
  };

  const getValidTargets = () => {
    if (!selectedCard) return [];
    const { card } = selectedCard;
    if (card.type === 'up') return getValidUpTargets(state, card.value);
    if (card.type === 'topple') return state.tikiStack.map(id => id);
    return [];
  };

  const validTargets = selectingTiki ? getValidTargets() : [];

  // Handoff screen
  if (handoff && !isOnline) {
    return (
      <View style={st.handoffContainer}>
        <Image source={require('../assets/tiki-mask.png')} style={st.handoffImage} resizeMode="contain" />
        <Text style={st.handoffTitle}>Pass the phone to</Text>
        <Text style={[st.handoffPlayer, { color: player.color.bg }]}>{player.name}</Text>
        <Text style={st.handoffHint}>Make sure no one else is looking!</Text>
        <TouchableOpacity style={st.handoffBtn} onPress={() => setHandoff(false)}>
          <Text style={st.handoffBtnText}>I'm {player.name} — Start My Turn</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={st.container}>
      {/* Board background */}
      <Image
        source={require('../assets/board.png')}
        style={st.boardBg}
        resizeMode="cover"
      />

      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity onPress={onExit} style={st.backBtn}>
          <Text style={st.backBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={st.headerTitle}>🗿 Tiki Topple</Text>
        <View style={st.turnBadge}>
          <Text style={st.turnText}>Round {state.currentRound}/{state.roundCount}</Text>
        </View>
      </View>

      <View style={[st.playerBanner, { borderLeftColor: player.color.bg }]}>
        <Text style={[st.playerName, { color: player.color.bg }]}>
          {player.name}'s Turn{isOnline && !isMyTurn ? ' (waiting...)' : ''}
        </Text>
        <TouchableOpacity style={st.secretBtn} onPress={() => setShowSecret(true)}>
          <Text style={st.secretBtnText}>👁 Secret</Text>
        </TouchableOpacity>
      </View>

      {/* Tiki Stack — Visual Totem */}
      <ScrollView style={st.stackScroll} contentContainerStyle={st.stackContent}>
        <View style={st.totemColumn}>
          {state.tikiStack.map((tikiId, idx) => {
            const tiki = TIKIS[tikiId];
            const isTarget = validTargets.includes(tikiId);
            return (
              <TouchableOpacity
                key={tikiId}
                style={[st.totemTiki, isTarget && st.totemTikiTarget]}
                disabled={!isTarget}
                onPress={() => handleTikiSelect(tikiId)}
                activeOpacity={0.7}
              >
                <Text style={st.totemPos}>{idx + 1}</Text>
                <Image source={TIKI_IMAGES[tikiId]} style={st.totemImg} resizeMode="contain" />
                <Text style={st.totemName}>{tiki.name}</Text>
                {isTarget && <Text style={st.totemTap}>TAP</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Scores */}
      <View style={st.scoreRow}>
        {state.players.map((p, i) => (
          <View key={p.id} style={[st.scoreCard, i === state.currentPlayer && st.scoreCardActive]}>
            <View style={[st.scoreDot, { backgroundColor: p.color.bg }]} />
            <Text style={st.scoreName} numberOfLines={1}>{p.name}</Text>
            <Text style={st.scoreVal}>{p.score}</Text>
          </View>
        ))}
      </View>

      {/* Instruction bar */}
      {selectingTiki && (
        <View style={st.instructionBox}>
          <Text style={st.instructionText}>
            Select a tiki to {selectedCard.card.type === 'up' ? `move up ${selectedCard.card.value}` : 'topple to bottom'}
          </Text>
          <TouchableOpacity onPress={resetSelection}>
            <Text style={st.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action Cards — Uno-style fan */}
      <View style={st.cardFan}>
        {hand.map((card, idx) => {
          const isToast = card.type === 'toast';
          const disabled = isToast && !canPlayToast(state);
          const isSelected = selectedCard && selectedCard.index === idx;
          const playerBg = player.color.bg;
          const totalCards = hand.length;
          const mid = (totalCards - 1) / 2;
          const rotation = (idx - mid) * 5;
          const translateY = isSelected ? -16 : Math.abs(idx - mid) * 3;

          return (
            <TouchableOpacity
              key={idx}
              style={[
                st.unoCard,
                {
                  borderColor: isSelected ? playerBg : playerBg + '44',
                  backgroundColor: isSelected ? playerBg + '33' : '#1e1e3a',
                  transform: [{ rotate: `${rotation}deg` }, { translateY }],
                  marginLeft: idx === 0 ? 0 : -14,
                  zIndex: isSelected ? 10 : idx,
                },
                disabled && st.cardDisabled,
              ]}
              disabled={disabled}
              onPress={() => handleCardSelect(idx)}
            >
              <Text style={st.unoCardIcon}>
                {card.type === 'up' ? '⬆' : card.type === 'topple' ? '⬇' : '🔥'}
              </Text>
              <Text style={[st.unoCardValue, { color: playerBg }]}>
                {card.type === 'up' ? card.value : ''}
              </Text>
              <Text style={[st.unoCardLabel, disabled && st.cardLabelDisabled]} numberOfLines={1}>
                {card.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Secret Card Modal */}
      <Modal visible={showSecret} transparent animationType="fade">
        <View style={st.modalOverlay}>
          <View style={st.modalContent}>
            <Text style={st.modalTitle}>Your Secret Tikis</Text>
            <Text style={st.modalSubtitle}>Get these tikis to the top!</Text>
            {secret.map((tikiId, i) => {
              const tiki = TIKIS[tikiId];
              const labels = ['9 pts if 1st', '5 pts if 1st-2nd', '2 pts if 1st-3rd'];
              return (
                <View key={tikiId} style={st.secretRow}>
                  <Image source={TIKI_IMAGES[tikiId]} style={st.secretTikiImg} resizeMode="contain" />
                  <Text style={st.secretName}>{tiki.name}</Text>
                  <Text style={st.secretPts}>{labels[i]}</Text>
                </View>
              );
            })}
            <TouchableOpacity style={st.modalClose} onPress={() => setShowSecret(false)}>
              <Text style={st.modalCloseText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
