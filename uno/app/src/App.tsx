import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveColor,
  ClientMessage,
  GameRules,
  GameState,
  ServerMessage,
} from './shared/unoTypes.ts';
import type { InternalGameRoom, InternalPlayer } from './shared/unoEngine.ts';
import {
  callUnoAction,
  catchUnoAction,
  chooseBestAICard,
  drawCardAction,
  passTurnAction,
  playCardAction,
  sanitizeStateForPlayer,
  startRound,
} from './shared/unoEngine.ts';
import { soundFx } from './utils/soundFx.ts';
import {
  claimHostPresence,
  connectUnoFirebase,
  disconnectUnoFirebase,
  getUnoIdentity,
  sendUnoMessage,
  setUnoGuardError,
  subscribeUnoLobby,
  watchHostPresence,
  type UnoRoomView,
} from './utils/unoFirebase.ts';
import { LobbyView } from './components/LobbyView.tsx';
import { RoomWaitingView } from './components/RoomWaitingView.tsx';
import { GameTableView } from './components/GameTableView.tsx';
import { RulesModal } from './components/RulesModal.tsx';

const AI_NAMES = ['Bot Lan', 'Bot Minh', 'Bot Hùng'];

const DEFAULT_RULES: GameRules = {
  teamMode: false,
  stacking: true,
  drawUntilPlayable: false,
  sequenceRule: true,
};

export default function App() {
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('uno_player_name') || 'Bạn';
  });
  const [rules, setRules] = useState<GameRules>(DEFAULT_RULES);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [rulesModalOpen, setRulesModalOpen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<boolean>(false);

  // Active game state (either AI local or Online WebSocket)
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [localPlayerId, setLocalPlayerId] = useState<string>('local-human');

  // Refs for Local AI engine
  const aiRoomRef = useRef<InternalGameRoom | null>(null);
  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Danh sách phòng công khai (Firebase RTDB)
  const [publicRooms, setPublicRooms] = useState<UnoRoomView[]>([]);
  const leavingRoomRef = useRef<boolean>(false);

  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    localStorage.setItem('uno_player_name', name);
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFx.enabled = next;
      return next;
    });
  };

  const clearAITimer = useCallback(() => {
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  }, []);

  const syncLocalAIState = useCallback(() => {
    if (!aiRoomRef.current) return;
    setGameState(sanitizeStateForPlayer(aiRoomRef.current, 'local-human'));
  }, []);

  const scheduleLocalAITurn = useCallback(() => {
    clearAITimer();
    const room = aiRoomRef.current;
    if (!room || room.phase !== 'PLAYING') return;

    // AI attempts to catch human who forgot UNO (never catch own teammate in 2v2)
    if (room.unoCatchablePlayerId === 'local-human') {
      const humanPlayer = room.players.find((p) => p.id === 'local-human');
      const aiCatcher = room.players.find(
        (p) =>
          p.isAI &&
          (!room.rules.teamMode || !humanPlayer?.team || p.team !== humanPlayer.team)
      );
      if (aiCatcher && Math.random() < 0.45) {
        aiTimerRef.current = setTimeout(() => {
          if (!aiRoomRef.current || aiRoomRef.current.phase !== 'PLAYING') return;
          catchUnoAction(aiRoomRef.current, aiCatcher.id, 'local-human');
          syncLocalAIState();
          scheduleLocalAITurn();
        }, 700);
        return;
      }
    }

    const activePlayer = room.players[room.currentPlayerIndex];
    if (!activePlayer || !activePlayer.isAI) return;

    aiTimerRef.current = setTimeout(() => {
      const curr = aiRoomRef.current;
      if (!curr || curr.phase !== 'PLAYING') return;
      const ai = curr.players[curr.currentPlayerIndex];
      if (!ai || !ai.isAI) return;

      const decision = chooseBestAICard(curr, ai);
      if (decision.action === 'PLAY') {
        if (ai.hand.length === 2 && Math.random() < 0.85) {
          callUnoAction(curr, ai.id);
          soundFx.playUnoShout();
        }
        playCardAction(curr, ai.id, decision.cardId, decision.chosenColor);
        soundFx.playCardSnap();
      } else if (decision.action === 'DRAW') {
        drawCardAction(curr, ai.id);
        soundFx.playDrawSound();
      } else {
        passTurnAction(curr, ai.id);
      }

      syncLocalAIState();
      scheduleLocalAITurn();
    }, 800);
  }, [clearAITimer, syncLocalAIState]);

  const handleStartAI = (playerCount: 2 | 3 | 4) => {
    leavingRoomRef.current = false;
    clearAITimer();
    setErrorMsg(null);
    const cleanName = playerName.trim() || 'Bạn';

    const players: InternalPlayer[] = [
      {
        id: 'local-human',
        token: 'local',
        name: cleanName,
        isAI: false,
        isHost: true,
        cardCount: 0,
        hand: [],
        calledUno: false,
        connected: true,
        score: 0,
      },
    ];

    const botsToAdd = rules.teamMode ? 3 : playerCount - 1;
    // In 2v2 mode, order seats alternating: [Human (A), Bot Lan (B), Bot Minh (A), Bot Hùng (B)]
    for (let i = 0; i < botsToAdd; i++) {
      players.push({
        id: `ai-${i + 1}`,
        token: `ai-${i + 1}`,
        name: AI_NAMES[i] || `Bot ${i + 1}`,
        isAI: true,
        isHost: false,
        cardCount: 0,
        hand: [],
        calledUno: false,
        connected: true,
        score: 0,
      });
    }

    const room: InternalGameRoom = {
      roomCode: 'AI-LOCAL',
      mode: 'ai',
      phase: 'LOBBY',
      rules: { ...rules },
      players,
      currentPlayerIndex: 0,
      direction: 1,
      drawPile: [],
      discardPile: [],
      activeColor: 'red',
      pendingDrawCount: 0,
      drawnPlayableCardId: null,
      teamSequences: { A: 0, B: 0 },
      teamChain: { A: 0, B: 0 },
      soloSequenceCount: 0,
      lastSequenceEvent: null,
      lastActionText: '',
      actionHistory: [],
      winnerId: null,
      winnerTeam: null,
      roundNumber: 1,
      turnNumber: 0,
      unoCatchablePlayerId: null,
    };

    startRound(room);
    aiRoomRef.current = room;
    setLocalPlayerId('local-human');
    setGameState(sanitizeStateForPlayer(room, 'local-human'));
    scheduleLocalAITurn();
  };

  // RTDB transport: chủ phòng chạy engine, client gửi intent qua node intents.
  const sendOnlineMessage = useCallback((msg: ClientMessage) => {
    sendUnoMessage(msg);
  }, []);

  const connectAndSend = useCallback((initialMsg: ClientMessage) => {
    setErrorMsg(null);
    setConnecting(true);
    setGameState(null);
    setLocalPlayerId('');
    connectUnoFirebase((data: ServerMessage) => {
      if (leavingRoomRef.current) return;
      if (data.type === 'ROOM_JOINED') {
        setConnecting(false);
        setErrorMsg(null);
        setLocalPlayerId(data.playerId);
        setGameState(data.state);
        sessionStorage.setItem(`uno_token_${data.roomCode}`, data.playerToken);
        const isHost = data.state.players.find((p) => p.id === data.playerId)?.isHost ?? false;
        if (isHost) claimHostPresence(data.roomCode);
        else watchHostPresence(data.roomCode);
        const url = new URL(window.location.href);
        url.searchParams.set('room', data.roomCode);
        window.history.replaceState({}, '', url.toString());
      } else if (data.type === 'STATE_UPDATE') {
        setErrorMsg(null);
        setGameState(data.state);
      } else if (data.type === 'ERROR') {
        setConnecting(false);
        setErrorMsg(data.message);
      } else if (data.type === 'ROOM_LEFT') {
        setConnecting(false);
        setGameState(null);
        if ((data as { reason?: string }).reason) {
          setErrorMsg((data as { reason?: string }).reason ?? null);
        }
        const url = new URL(window.location.href);
        url.searchParams.delete('room');
        window.history.replaceState({}, '', url.toString());
      }
    }).then((ok) => {
      if (!ok) {
        setConnecting(false);
        setErrorMsg('Không kết nối được Firebase. Vui lòng thử lại.');
        return;
      }
      sendUnoMessage(initialMsg);
    });
  }, []);

  const handleCreateOnlineRoom = () => {
    leavingRoomRef.current = false;
    setErrorMsg(null);
    clearAITimer();
    aiRoomRef.current = null;
    connectAndSend({
      type: 'CREATE_ROOM',
      playerName: playerName.trim() || 'Chủ phòng',
      rules,
    });
  };

  const handleJoinOnlineRoom = useCallback(
    (code: string) => {
      leavingRoomRef.current = false;
      setErrorMsg(null);
      clearAITimer();
      aiRoomRef.current = null;
      const upper = code.trim().toUpperCase();
      const savedToken = sessionStorage.getItem(`uno_token_${upper}`) || undefined;
      connectAndSend({
        type: 'JOIN_ROOM',
        roomCode: upper,
        playerName: playerName.trim() || 'Người chơi',
        playerToken: savedToken,
      });
    },
    [clearAITimer, connectAndSend, playerName]
  );

  const hasAutoJoinedRef = useRef<boolean>(false);

  // Auto-rejoin or join room if ?room=CODE is in URL on initial mount only
  useEffect(() => {
    if (!hasAutoJoinedRef.current) {
      hasAutoJoinedRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam && roomParam.trim().length >= 4) {
        handleJoinOnlineRoom(roomParam);
      }
    }
  }, [handleJoinOnlineRoom]);

  useEffect(() => {
    setUnoGuardError(setErrorMsg);
  }, []);

  // Lấy danh sách phòng đang mở để người chơi khác thấy và vào.
  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | null = null;
    getUnoIdentity().then(() => {
      if (!cancelled) unsub = subscribeUnoLobby(setPublicRooms);
    });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  // Cleanup timers và kết nối RTDB khi rời trang.
  useEffect(() => {
    const onExit = () => {
      if (gameState?.mode !== 'online' || leavingRoomRef.current) return;
      sendOnlineMessage({
        type: 'LEAVE_ROOM',
        roomCode: gameState?.roomCode,
        playerToken: sessionStorage.getItem(`uno_token_${gameState?.roomCode}`) || undefined,
      });
    };
    window.addEventListener('beforeunload', onExit);
    window.addEventListener('pagehide', onExit);
    return () => {
      window.removeEventListener('beforeunload', onExit);
      window.removeEventListener('pagehide', onExit);
      clearAITimer();
      disconnectUnoFirebase();
    };
  }, [clearAITimer, gameState?.mode, gameState?.roomCode]);

  // Unified Action Dispatchers (AI local vs Online WS)
  const handlePlayCard = (cardId: string, chosenColor?: ActiveColor) => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      const res = playCardAction(aiRoomRef.current, 'local-human', cardId, chosenColor);
      if (!res.ok) {
        setErrorMsg(res.error || 'Nước đi không hợp lệ.');
        return;
      }
      syncLocalAIState();
      scheduleLocalAITurn();
    } else {
      sendOnlineMessage({ type: 'PLAY_CARD', cardId, chosenColor });
    }
  };

  const handleDrawCard = () => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      const res = drawCardAction(aiRoomRef.current, 'local-human');
      if (!res.ok) {
        setErrorMsg(res.error || 'Không thể rút bài.');
        return;
      }
      syncLocalAIState();
      scheduleLocalAITurn();
    } else {
      sendOnlineMessage({ type: 'DRAW_CARD' });
    }
  };

  const handlePassTurn = () => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      const res = passTurnAction(aiRoomRef.current, 'local-human');
      if (!res.ok) {
        setErrorMsg(res.error || 'Không thể qua lượt.');
        return;
      }
      syncLocalAIState();
      scheduleLocalAITurn();
    } else {
      sendOnlineMessage({ type: 'PASS_TURN' });
    }
  };

  const handleCallUno = () => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      const res = callUnoAction(aiRoomRef.current, 'local-human');
      if (!res.ok) {
        setErrorMsg(res.error || 'Không thể hô UNO.');
        return;
      }
      syncLocalAIState();
    } else {
      sendOnlineMessage({ type: 'CALL_UNO' });
    }
  };

  const handleCatchUno = (targetPlayerId: string) => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      const res = catchUnoAction(aiRoomRef.current, 'local-human', targetPlayerId);
      if (!res.ok) {
        setErrorMsg(res.error || 'Không thể bắt UNO.');
        return;
      }
      syncLocalAIState();
    } else {
      sendOnlineMessage({ type: 'CATCH_UNO', targetPlayerId });
    }
  };

  const handleNewRound = () => {
    setErrorMsg(null);
    if (gameState?.mode === 'ai' && aiRoomRef.current) {
      aiRoomRef.current.roundNumber += 1;
      startRound(aiRoomRef.current);
      syncLocalAIState();
      scheduleLocalAITurn();
    } else {
      sendOnlineMessage({ type: 'NEW_ROUND' });
    }
  };

  const handleLeave = () => {
    setErrorMsg(null);
    clearAITimer();
    if (gameState?.mode === 'ai') {
      aiRoomRef.current = null;
      setGameState(null);
    } else {
      leavingRoomRef.current = true;
      sendOnlineMessage({
        type: 'LEAVE_ROOM',
        roomCode: gameState?.roomCode,
        playerToken: sessionStorage.getItem(`uno_token_${gameState?.roomCode}`) || undefined,
      });
      disconnectUnoFirebase();
      setGameState(null);
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  };

  return (
    <>
      {!gameState && (
        <LobbyView
          playerName={playerName}
          onPlayerNameChange={handlePlayerNameChange}
          rules={rules}
          onRulesChange={setRules}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onOpenRules={() => setRulesModalOpen(true)}
          onStartAI={handleStartAI}
          onCreateOnlineRoom={handleCreateOnlineRoom}
          onJoinOnlineRoom={handleJoinOnlineRoom}
          publicRooms={publicRooms}
          errorMsg={errorMsg}
          connecting={connecting}
        />
      )}

      {gameState && gameState.phase === 'LOBBY' && (
        <RoomWaitingView
          state={gameState}
          localPlayerId={localPlayerId}
          onAddAI={() => sendOnlineMessage({ type: 'ADD_AI' })}
          onRemovePlayer={(targetPlayerId) => sendOnlineMessage({ type: 'REMOVE_PLAYER', targetPlayerId })}
          onUpdateRules={(nextRules) => sendOnlineMessage({ type: 'UPDATE_RULES', rules: nextRules })}
          onStartGame={() => sendOnlineMessage({ type: 'START_GAME' })}
          onLeaveRoom={handleLeave}
          errorMsg={errorMsg}
        />
      )}

      {gameState && (gameState.phase === 'PLAYING' || gameState.phase === 'ROUND_OVER') && (
        <GameTableView
          state={gameState}
          localPlayerId={localPlayerId}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onOpenRules={() => setRulesModalOpen(true)}
          onPlayCard={handlePlayCard}
          onDrawCard={handleDrawCard}
          onPassTurn={handlePassTurn}
          onCallUno={handleCallUno}
          onCatchUno={handleCatchUno}
          onNewRound={handleNewRound}
          onLeave={handleLeave}
          errorMsg={errorMsg}
        />
      )}

      <RulesModal open={rulesModalOpen} onClose={() => setRulesModalOpen(false)} />
    </>
  );
}
