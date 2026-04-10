import React, { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, TouchableOpacity, Image, Platform, StyleSheet } from 'react-native';
import SetupScreen from './src/SetupScreen';
import LobbyScreen from './src/LobbyScreen';
import GameScreen from './src/GameScreen';
import RoundEndScreen from './src/RoundEndScreen';
import TutorialScreen from './src/TutorialScreen';
import {
  createGame, applyRoundScores, startRound,
} from './src/gameEngine';
import { updateGameState, updateRoom, onRoomUpdate } from './src/firebase';

export default function App() {
  const [screen, setScreen] = useState('menu'); // menu | setup | lobby | game | roundEnd
  const [gameState, setGameState] = useState(null);
  const [roundScores, setRoundScores] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [roomCode, setRoomCode] = useState(null);
  const [mySlot, setMySlot] = useState(null);

  // Listen to Firebase for online games
  useEffect(() => {
    if (!isOnline || !roomCode) return;
    const unsub = onRoomUpdate(roomCode, (data) => {
      if (data.gameState) {
        setGameState(data.gameState);
        if (data.status === 'roundEnd' && data.roundScores) {
          setRoundScores(data.roundScores);
          setScreen('roundEnd');
        } else if (data.status === 'playing') {
          setScreen('game');
        }
      }
    });
    return () => unsub();
  }, [isOnline, roomCode]);

  // ---- LOCAL MODE ----
  const handleLocalStart = (config) => {
    setIsOnline(false);
    setGameState(createGame(config));
    setScreen('game');
  };

  const handleLocalUpdate = (newState) => setGameState(newState);

  const handleLocalRoundEnd = (finalState) => {
    const { newGame, roundScores: scores } = applyRoundScores(finalState);
    setGameState(newGame);
    setRoundScores(scores);
    setScreen('roundEnd');
  };

  const handleLocalNextRound = () => {
    setGameState(startRound(gameState));
    setRoundScores(null);
    setScreen('game');
  };

  // ---- ONLINE MODE ----
  const handleOnlineGameStart = async (existingState, code, slot, config) => {
    setIsOnline(true);
    setRoomCode(code);
    setMySlot(slot);

    if (config) {
      // Host starts the game
      const state = createGame(config);
      await updateRoom(code, {
        gameState: JSON.parse(JSON.stringify(state)),
        status: 'playing',
      });
      setGameState(state);
      setScreen('game');
    }
    // Non-host: state comes via Firebase listener
  };

  const handleOnlineUpdate = async (newState) => {
    setGameState(newState);
    if (roomCode) {
      await updateGameState(roomCode, newState);
    }
  };

  const handleOnlineRoundEnd = async (finalState) => {
    const { newGame, roundScores: scores } = applyRoundScores(finalState);
    setGameState(newGame);
    setRoundScores(scores);
    setScreen('roundEnd');
    if (roomCode) {
      await updateRoom(roomCode, {
        gameState: JSON.parse(JSON.stringify(newGame)),
        roundScores: scores,
        status: 'roundEnd',
      });
    }
  };

  const handleOnlineNextRound = async () => {
    const newRound = startRound(gameState);
    setGameState(newRound);
    setRoundScores(null);
    setScreen('game');
    if (roomCode) {
      await updateRoom(roomCode, {
        gameState: JSON.parse(JSON.stringify(newRound)),
        roundScores: null,
        status: 'playing',
      });
    }
  };

  const handlePlayAgain = () => {
    setGameState(null);
    setRoundScores(null);
    setIsOnline(false);
    setRoomCode(null);
    setMySlot(null);
    setScreen('menu');
  };

  // Route to correct handlers based on mode
  const onUpdate = isOnline ? handleOnlineUpdate : handleLocalUpdate;
  const onRoundEnd = isOnline ? handleOnlineRoundEnd : handleLocalRoundEnd;
  const onNextRound = isOnline ? handleOnlineNextRound : handleLocalNextRound;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {screen === 'menu' && (
            <MenuScreen
              onLocal={() => setScreen('setup')}
              onOnline={() => setScreen('lobby')}
              onTutorial={() => setScreen('tutorial')}
            />
          )}

      {screen === 'tutorial' && (
        <TutorialScreen onDone={() => setScreen('menu')} />
      )}

      {screen === 'setup' && (
        <SetupScreen onStart={handleLocalStart} onBack={() => setScreen('menu')} />
      )}

      {screen === 'lobby' && (
        <LobbyScreen onGameStart={handleOnlineGameStart} onBack={() => setScreen('menu')} />
      )}

      {screen === 'game' && gameState && (
        <GameScreen
          gameState={gameState}
          onUpdate={onUpdate}
          onRoundEnd={onRoundEnd}
          isOnline={isOnline}
          mySlot={mySlot}
          onExit={handlePlayAgain}
        />
      )}

      {screen === 'roundEnd' && gameState && (
        <RoundEndScreen
          gameState={gameState}
          roundScores={roundScores}
          onNextRound={onNextRound}
          onGameEnd={handlePlayAgain}
          isLastRound={gameState.gameOver}
        />
      )}
    </View>
  );
}

// Simple menu screen
function MenuScreen({ onLocal, onOnline, onTutorial }) {
  return (
    <View style={menuStyles.container}>
      <StatusBar style="light" />
      <Image
        source={require('./assets/box-art.png')}
        style={menuStyles.bgImage}
        resizeMode="cover"
      />
      <View style={menuStyles.overlay}>
        <View style={menuStyles.titleBlock}>
          <Text style={menuStyles.title}>Tiki Topple</Text>
          <Text style={menuStyles.subtitle}>The Tactical Game of Totem Domination</Text>
        </View>

        <TouchableOpacity style={menuStyles.btn} onPress={onLocal}>
          <Text style={menuStyles.btnIcon}>🎮</Text>
          <Text style={menuStyles.btnText}>Local Multiplayer</Text>
          <Text style={menuStyles.btnHint}>Pass & play on one device</Text>
        </TouchableOpacity>

        <TouchableOpacity style={menuStyles.btn} onPress={onOnline}>
          <Text style={menuStyles.btnIcon}>🌐</Text>
          <Text style={menuStyles.btnText}>Online Multiplayer</Text>
          <Text style={menuStyles.btnHint}>Play with friends remotely</Text>
        </TouchableOpacity>

        <TouchableOpacity style={menuStyles.tutorialBtn} onPress={onTutorial}>
          <Text style={menuStyles.tutorialText}>❓ How to Play</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
});

const menuStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  bgImage: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    width: '100%', height: '100%', opacity: 0.3,
  },
  overlay: { flex: 1, justifyContent: 'flex-end', padding: 24, paddingBottom: 40 },
  titleBlock: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 38, color: '#e9b44c', fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
  subtitle: { color: '#ccc', fontSize: 14, marginTop: 4, textAlign: 'center' },
  btn: {
    backgroundColor: 'rgba(26,26,46,0.85)', borderRadius: 16,
    padding: 22, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(233,180,76,0.3)',
  },
  btnIcon: { fontSize: 28, marginBottom: 4 },
  btnText: { color: '#e0e0e0', fontSize: 18, fontWeight: '600' },
  btnHint: { color: '#777', fontSize: 13, marginTop: 2 },
  tutorialBtn: {
    alignItems: 'center', paddingVertical: 14,
  },
  tutorialText: { color: '#999', fontSize: 15, fontWeight: '600' },
});
