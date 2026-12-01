/* Auto-generated browser port of server.ts. Do not edit by hand. */
import type { ClientMessage, GameRules, ServerMessage } from '../shared/unoTypes.ts';
import type { InternalGameRoom, InternalPlayer } from '../shared/unoEngine.ts';
import {
  assignTeams,
  callUnoAction,
  catchUnoAction,
  chooseBestAICard,
  drawCardAction,
  passTurnAction,
  playCardAction,
  pushActionLog,
  sanitizeStateForPlayer,
  startRound,
} from '../shared/unoEngine.ts';

type UnoSocket = { readyState: number; send(raw: string): void };
const WebSocket = { OPEN: 1 };


const AI_BOT_NAMES = ['Bot Lan', 'Bot Minh', 'Bot Hùng', 'Bot Vy'];

interface ClientMeta {
  ws: UnoSocket;
  roomCode: string | null;
  playerId: string | null;
}

const rooms = new Map<string, InternalGameRoom>();
const roomTimers = new Map<string, ReturnType<typeof setTimeout>>();
const socketsByPlayerKey = new Map<string, UnoSocket>();
const clientMetas = new WeakMap<UnoSocket, ClientMeta>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function send(ws: UnoSocket, msg: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcastRoomState(room: InternalGameRoom): void {
  for (const player of room.players) {
    if (player.isAI) continue;
    const key = `${room.roomCode}:${player.id}`;
    const ws = socketsByPlayerKey.get(key);
    if (ws && ws.readyState === WebSocket.OPEN) {
      send(ws, {
        type: 'STATE_UPDATE',
        state: sanitizeStateForPlayer(room, player.id),
      });
    }
  }
}

function clearRoomTimer(roomCode: string): void {
  const existing = roomTimers.get(roomCode);
  if (existing) {
    clearTimeout(existing);
    roomTimers.delete(roomCode);
  }
}

function publishRoomSnapshot(room: InternalGameRoom): void {
  const host = room.players.find((p) => p.isHost && !p.isAI);
  publishFn(
    {
      code: room.roomCode,
      hostName: host?.name ?? 'Chủ phòng',
      players: room.players.filter((p) => !p.isAI).length,
      status: room.phase === 'LOBBY' ? 'WAITING' : 'PLAYING',
      ts: lastActivity.get(room.roomCode) ?? Date.now(),
    } as never,
    room.roomCode
  );
}

function scheduleAITurnIfNeeded(room: InternalGameRoom): void {
  clearRoomTimer(room.roomCode);
  if (room.phase !== 'PLAYING') return;

  // Check if AI should catch a human who forgot UNO
  if (room.unoCatchablePlayerId) {
    const catchTarget = room.players.find((p) => p.id === room.unoCatchablePlayerId);
    const aiCatcher = room.players.find(
      (p) =>
        p.isAI &&
        p.id !== room.unoCatchablePlayerId &&
        (!room.rules.teamMode || !catchTarget?.team || p.team !== catchTarget.team)
    );
    if (catchTarget && !catchTarget.isAI && aiCatcher && Math.random() < 0.45) {
      const catchTimer = setTimeout(() => {
        const currentRoom = rooms.get(room.roomCode);
        if (!currentRoom || currentRoom.phase !== 'PLAYING') return;
        const res = catchUnoAction(currentRoom, aiCatcher.id, catchTarget.id);
        if (res.ok) {
          broadcastRoomState(currentRoom);
        }
        scheduleAITurnIfNeeded(currentRoom);
      }, 650);
      roomTimers.set(room.roomCode, catchTimer);
      return;
    }
  }

  const currentPlayer = room.players[room.currentPlayerIndex];
  if (!currentPlayer || !currentPlayer.isAI) return;

  const timer = setTimeout(() => {
    const currentRoom = rooms.get(room.roomCode);
    if (!currentRoom || currentRoom.phase !== 'PLAYING') return;
    const activePlayer = currentRoom.players[currentRoom.currentPlayerIndex];
    if (!activePlayer || !activePlayer.isAI) return;

    // If AI has 2 cards and is about to play, call UNO 85% of the time
    const decision = chooseBestAICard(currentRoom, activePlayer);
    if (decision.action === 'PLAY') {
      if (activePlayer.hand.length === 2 && Math.random() < 0.85) {
        callUnoAction(currentRoom, activePlayer.id);
      }
      playCardAction(currentRoom, activePlayer.id, decision.cardId, decision.chosenColor);
    } else if (decision.action === 'DRAW') {
      drawCardAction(currentRoom, activePlayer.id);
    } else {
      passTurnAction(currentRoom, activePlayer.id);
    }

    broadcastRoomState(currentRoom);
    scheduleAITurnIfNeeded(currentRoom);
  }, 800);

  roomTimers.set(room.roomCode, timer);
}

function sanitizeRules(rules: Partial<GameRules> | undefined): GameRules {
  return {
    teamMode: Boolean(rules?.teamMode),
    stacking: rules?.stacking ?? true,
    drawUntilPlayable: Boolean(rules?.drawUntilPlayable),
    sequenceRule: rules?.sequenceRule ?? true,
  };
}

function sanitizeName(name: string | undefined, fallback: string): string {
  const cleaned = (name ?? '').trim().slice(0, 20);
  return cleaned.length > 0 ? cleaned : fallback;
}

function handleMessage(ws: UnoSocket, raw: string): void {
  let msg: ClientMessage;
  try {
    msg = JSON.parse(raw) as ClientMessage;
  } catch {
    send(ws, { type: 'ERROR', message: 'Dữ liệu gửi lên không hợp lệ.' });
    return;
  }

  const meta = clientMetas.get(ws);
  if (!meta) return;

  if (msg.type === 'CREATE_ROOM') {
    const roomCode = generateRoomCode();
    const playerId = generateId('p');
    const playerToken = msg.playerToken || generateId('tok');
    const hostPlayer: InternalPlayer = {
      id: playerId,
      token: playerToken,
      name: sanitizeName(msg.playerName, 'Chủ phòng'),
      isAI: false,
      isHost: true,
      cardCount: 0,
      hand: [],
      calledUno: false,
      connected: true,
      score: 0,
    };

    const rules = sanitizeRules(msg.rules);
    const room: InternalGameRoom = {
      roomCode,
      mode: 'online',
      phase: 'LOBBY',
      rules,
      players: [hostPlayer],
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
      lastActionText: `Phòng ${roomCode} đã được tạo.`,
      actionHistory: [],
      winnerId: null,
      winnerTeam: null,
      roundNumber: 1,
      turnNumber: 0,
      unoCatchablePlayerId: null,
    };

    assignTeams(room.players, room.rules.teamMode);
    rooms.set(roomCode, room);

    meta.roomCode = roomCode;
    meta.playerId = playerId;
    socketsByPlayerKey.set(`${roomCode}:${playerId}`, ws);

    send(ws, {
      type: 'ROOM_JOINED',
      roomCode,
      playerId,
      playerToken,
      state: sanitizeStateForPlayer(room, playerId),
    });
    return;
  }

  if (msg.type === 'JOIN_ROOM') {
    const code = (msg.roomCode || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      send(ws, { type: 'ERROR', message: `Không tìm thấy phòng có mã ${code}.` });
      return;
    }

    // Reconnection check via token
    if (msg.playerToken) {
      const existing = room.players.find((p) => !p.isAI && p.token === msg.playerToken);
      if (existing) {
        const key = `${room.roomCode}:${existing.id}`;
        const prevWs = socketsByPlayerKey.get(key);
        if (prevWs && prevWs !== ws) {
          const prevMeta = clientMetas.get(prevWs);
          if (prevMeta) {
            prevMeta.roomCode = null;
            prevMeta.playerId = null;
          }
        }
        existing.connected = true;
        meta.roomCode = room.roomCode;
        meta.playerId = existing.id;
        socketsByPlayerKey.set(key, ws);
        send(ws, {
          type: 'ROOM_JOINED',
          roomCode: room.roomCode,
          playerId: existing.id,
          playerToken: existing.token,
          state: sanitizeStateForPlayer(room, existing.id),
        });
        broadcastRoomState(room);
        return;
      }
    }

    if (room.phase !== 'LOBBY') {
      send(ws, { type: 'ERROR', message: 'Phòng này đang chơi rồi, không thể vào giữa ván.' });
      return;
    }

    if (room.players.length >= 4) {
      send(ws, { type: 'ERROR', message: 'Phòng đã đủ tối đa 4 người chơi.' });
      return;
    }

    const playerId = generateId('p');
    const playerToken = msg.playerToken || generateId('tok');
    const newPlayer: InternalPlayer = {
      id: playerId,
      token: playerToken,
      name: sanitizeName(msg.playerName, `Người chơi ${room.players.length + 1}`),
      isAI: false,
      isHost: false,
      cardCount: 0,
      hand: [],
      calledUno: false,
      connected: true,
      score: 0,
    };

    room.players.push(newPlayer);
    assignTeams(room.players, room.rules.teamMode);
    room.lastActionText = `${newPlayer.name} đã vào phòng.`;

    meta.roomCode = room.roomCode;
    meta.playerId = playerId;
    socketsByPlayerKey.set(`${room.roomCode}:${playerId}`, ws);

    send(ws, {
      type: 'ROOM_JOINED',
      roomCode: room.roomCode,
      playerId,
      playerToken,
      state: sanitizeStateForPlayer(room, playerId),
    });
    broadcastRoomState(room);
    return;
  }

  // Subsequent commands require an active room
  if (!meta.roomCode || !meta.playerId) {
    send(ws, { type: 'ERROR', message: 'Bạn chưa tham gia phòng nào.' });
    return;
  }

  const room = rooms.get(meta.roomCode);
  if (!room) {
    send(ws, { type: 'ERROR', message: 'Phòng không còn tồn tại.' });
    return;
  }

  const sender = room.players.find((p) => p.id === meta.playerId);
  if (!sender) {
    send(ws, { type: 'ERROR', message: 'Không tìm thấy thông tin người chơi.' });
    return;
  }

  switch (msg.type) {
    case 'ADD_AI': {
      if (!sender.isHost || room.phase !== 'LOBBY') return;
      if (room.players.length >= 4) {
        send(ws, { type: 'ERROR', message: 'Phòng đã đủ 4 người.' });
        return;
      }
      const usedNames = new Set(room.players.map((p) => p.name));
      const botName = AI_BOT_NAMES.find((n) => !usedNames.has(n)) ?? `Bot ${room.players.length + 1}`;
      room.players.push({
        id: generateId('ai'),
        token: generateId('ai-tok'),
        name: botName,
        isAI: true,
        isHost: false,
        cardCount: 0,
        hand: [],
        calledUno: false,
        connected: true,
        score: 0,
      });
      assignTeams(room.players, room.rules.teamMode);
      room.lastActionText = `Đã thêm ${botName} vào bàn.`;
      broadcastRoomState(room);
      return;
    }

    case 'REMOVE_PLAYER': {
      if (!sender.isHost || room.phase !== 'LOBBY') return;
      if (msg.targetPlayerId === sender.id) return;
      const idx = room.players.findIndex((p) => p.id === msg.targetPlayerId);
      if (idx === -1) return;
      const [removed] = room.players.splice(idx, 1);
      const removedWs = socketsByPlayerKey.get(`${room.roomCode}:${removed.id}`);
      if (removedWs) {
        const rMeta = clientMetas.get(removedWs);
        if (rMeta) {
          rMeta.roomCode = null;
          rMeta.playerId = null;
        }
        send(removedWs, { type: 'ROOM_LEFT' });
        socketsByPlayerKey.delete(`${room.roomCode}:${removed.id}`);
      }
      assignTeams(room.players, room.rules.teamMode);
      room.lastActionText = `${removed.name} đã rời phòng.`;
      broadcastRoomState(room);
      return;
    }

    case 'UPDATE_RULES': {
      if (!sender.isHost || room.phase !== 'LOBBY') return;
      room.rules = sanitizeRules(msg.rules);
      assignTeams(room.players, room.rules.teamMode);
      broadcastRoomState(room);
      return;
    }

    case 'START_GAME': {
      if (!sender.isHost || room.phase !== 'LOBBY') return;
      if (room.players.length < 2) {
        send(ws, { type: 'ERROR', message: 'Cần ít nhất 2 người chơi (hoặc thêm AI) để bắt đầu.' });
        return;
      }
      if (room.rules.teamMode && room.players.length !== 4) {
        send(ws, { type: 'ERROR', message: 'Chế độ Đấu Đội 2v2 cần đủ 4 người chơi (hoặc thêm AI cho đủ 4).' });
        return;
      }
      room.roundNumber = 1;
      room.teamSequences = { A: 0, B: 0 };
      room.soloSequenceCount = 0;
      startRound(room);
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'PLAY_CARD': {
      const res = playCardAction(room, sender.id, msg.cardId, msg.chosenColor);
      if (!res.ok) {
        send(ws, { type: 'ERROR', message: res.error || 'Không thể đánh lá bài này.' });
        return;
      }
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'DRAW_CARD': {
      const res = drawCardAction(room, sender.id);
      if (!res.ok) {
        send(ws, { type: 'ERROR', message: res.error || 'Không thể rút bài.' });
        return;
      }
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'PASS_TURN': {
      const res = passTurnAction(room, sender.id);
      if (!res.ok) {
        send(ws, { type: 'ERROR', message: res.error || 'Không thể qua lượt.' });
        return;
      }
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'CALL_UNO': {
      const res = callUnoAction(room, sender.id);
      if (!res.ok) {
        send(ws, { type: 'ERROR', message: res.error || 'Không thể hô UNO lúc này.' });
        return;
      }
      broadcastRoomState(room);
      return;
    }

    case 'CATCH_UNO': {
      const res = catchUnoAction(room, sender.id, msg.targetPlayerId);
      if (!res.ok) {
        send(ws, { type: 'ERROR', message: res.error || 'Không thể bắt UNO lúc này.' });
        return;
      }
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'NEW_ROUND': {
      if (!sender.isHost || room.phase !== 'ROUND_OVER') return;
      room.roundNumber += 1;
      startRound(room);
      broadcastRoomState(room);
      scheduleAITurnIfNeeded(room);
      return;
    }

    case 'LEAVE_ROOM': {
      handleDisconnect(ws, true);
      send(ws, { type: 'ROOM_LEFT' });
      return;
    }
  }
}

function handleDisconnect(ws: UnoSocket, explicitLeave = false): void {
  const meta = clientMetas.get(ws);
  if (!meta || !meta.roomCode || !meta.playerId) return;

  const roomCode = meta.roomCode;
  const playerId = meta.playerId;
  const socketKey = `${roomCode}:${playerId}`;
  const isCurrentSocket = socketsByPlayerKey.get(socketKey) === ws;

  meta.roomCode = null;
  meta.playerId = null;

  if (!isCurrentSocket) return;
  socketsByPlayerKey.delete(socketKey);

  const room = rooms.get(roomCode);
  if (!room) return;

  const playerIdx = room.players.findIndex((p) => p.id === playerId);
  if (playerIdx === -1) return;

  const player = room.players[playerIdx];

  if (explicitLeave || room.phase === 'LOBBY') {
    const remainingHumans = room.players.filter((p) => !p.isAI && p.id !== player.id);
    if (remainingHumans.length === 0) {
      clearRoomTimer(room.roomCode);
      rooms.delete(room.roomCode);
      publishFn(null, room.roomCode);
      return;
    }
    if (player.isHost) {
      player.isHost = false;
      remainingHumans[0].isHost = true;
    }
    if (room.phase === 'LOBBY') {
      room.players.splice(playerIdx, 1);
      assignTeams(room.players, room.rules.teamMode);
    } else {
      // Convert leaving player into AI during PLAYING or ROUND_OVER to preserve seats and 2v2 teams
      player.isAI = true;
      player.connected = true;
      player.name = player.name.endsWith('(AI)') ? player.name : `${player.name} (AI)`;
    }
    pushActionLog(room, `${player.name} đã rời bàn.`, 'system');
    broadcastRoomState(room);
    scheduleAITurnIfNeeded(room);
    publishRoomSnapshot(room);
    return;
  }

  // Temporary disconnect during active game: mark offline, allow reconnect via token
  player.connected = false;
  broadcastRoomState(room);
}

export function handleGuestDisconnect(roomCode: string, playerId: string): boolean {
  const room = rooms.get((roomCode || '').toUpperCase());
  if (!room) return false;
  const idx = room.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return false;
  const player = room.players[idx];
  if (player.isAI) return false;
  const remainingHumans = room.players.filter((p) => !p.isAI && p.id !== player.id);
  if (remainingHumans.length === 0) {
    clearRoomTimer(room.roomCode);
    rooms.delete(room.roomCode);
    publishFn(null, room.roomCode);
    return true;
  }
  if (player.isHost) {
    player.isHost = false;
    remainingHumans[0].isHost = true;
  }
  if (room.phase === 'LOBBY') {
    room.players.splice(idx, 1);
    assignTeams(room.players, room.rules.teamMode);
  } else {
    // Convert leaving player into AI during PLAYING or ROUND_OVER to preserve seats and 2v2 teams
    player.isAI = true;
    player.connected = true;
    player.name = player.name.endsWith('(AI)') ? player.name : `${player.name} (AI)`;
  }
  pushActionLog(room, `${player.name} đã rời bàn.`, 'system');
  broadcastRoomState(room);
  scheduleAITurnIfNeeded(room);
  publishRoomSnapshot(room);
  return false;
}


/* ---- Browser bridge: RTDB transport ---- */
export type UnoRoomView = {
  code: string;
  hostName: string;
  players: number;
  status: string;
  ts: number;
};

export type UnoEmitFn = (clientId: string, msg: ServerMessage) => void;
let emitFn: UnoEmitFn = () => {};
export function setUnoEmitFn(fn: UnoEmitFn) { emitFn = fn; }

export type UnoPublishFn = (info: UnoRoomView | null, code?: string) => void;
let publishFn: UnoPublishFn = () => {};
export function setUnoPublishFn(fn: UnoPublishFn) { publishFn = fn; }

const fakeSockets = new Map<string, UnoSocket>();
const lastActivity = new Map<string, number>();
const clientToPlayer = new Map<string, string>();

export function isClientInRoom(code: string, clientId: string): boolean {
  const playerId = clientToPlayer.get(clientId);
  if (!playerId) return false;
  const room = rooms.get((code || '').toUpperCase());
  return !!room?.players.some((p) => p.id === playerId);
}

/** Rời phòng theo token dự phòng khi phiên/uid hiện tại không còn khớp socket cũ. */
function leaveByToken(roomCode: string, playerToken: string): boolean {
  const room = rooms.get((roomCode || '').toUpperCase());
  if (!room) return false;
  const player = room.players.find((p) => !p.isAI && p.token === playerToken);
  if (!player) return false;
  const key = room.roomCode + ':' + player.id;
  const ws = socketsByPlayerKey.get(key);
  if (!ws) return false;
  const meta = clientMetas.get(ws);
  if (!meta) return false;
  meta.roomCode = room.roomCode;
  meta.playerId = player.id;
  handleMessage(ws as never, JSON.stringify({ type: 'LEAVE_ROOM' }));
  return true;
}

function ensureSocket(clientId: string): UnoSocket {
  let ws = fakeSockets.get(clientId);
  if (!ws) {
    ws = {
      readyState: WebSocket.OPEN,
      send(raw: string) {
        try { emitFn(clientId, JSON.parse(raw) as ServerMessage); } catch { /* ignore */ }
      },
    };
    fakeSockets.set(clientId, ws);
    clientMetas.set(ws, { ws, roomCode: null, playerId: null });
  }
  return ws;
}

export function hasUnoRoom(code: string): boolean {
  return rooms.has((code || '').toUpperCase());
}

function publishRooms() {
  const list: UnoRoomView[] = [];
  for (const room of rooms.values()) {
    const host = room.players.find((p) => p.isHost && !p.isAI);
    list.push({
      code: room.roomCode,
      hostName: host?.name ?? 'Chủ phòng',
      players: room.players.filter((p) => !p.isAI).length,
      status: room.phase === 'LOBBY' ? 'WAITING' : 'PLAYING',
      ts: lastActivity.get(room.roomCode) ?? Date.now(),
    });
  }
  publishFn(list as never, undefined);
}

export function handleBrowserMessage(clientId: string, raw: string): void {
  const ws = ensureSocket(clientId);
  lastActivity.set(clientId, Date.now());
  let meta = clientMetas.get(ws);
  if (meta?.roomCode) lastActivity.set(meta.roomCode, Date.now());

  let parsed: ClientMessage | null = null;
  try { parsed = JSON.parse(raw) as ClientMessage; } catch { /* ignore */ }
  if (parsed?.type === 'LEAVE_ROOM' && (!meta?.roomCode || !meta?.playerId)) {
    const code = String((parsed as { roomCode?: string }).roomCode || '');
    const token = String((parsed as { playerToken?: string }).playerToken || '');
    if (code && token && leaveByToken(code, token)) {
      clientToPlayer.delete(clientId);
      return;
    }
  }

  handleMessage(ws as never, raw);
  const after = clientMetas.get(ws);
  if (after?.playerId) clientToPlayer.set(clientId, after.playerId);
  else clientToPlayer.delete(clientId);
  if (after?.roomCode) {
    lastActivity.set(after.roomCode, Date.now());
    const room = rooms.get(after.roomCode);
    if (room) {
      publishFn({
        code: room.roomCode,
        hostName: room.players.find((p) => p.isHost && !p.isAI)?.name ?? 'Chủ phòng',
        players: room.players.filter((p) => !p.isAI).length,
        status: room.phase === 'LOBBY' ? 'WAITING' : 'PLAYING',
        ts: lastActivity.get(room.roomCode) ?? Date.now(),
      } as never);
    }
  }
  void publishRooms;
}

export function disconnectBrowserClient(clientId: string): void {
  const ws = fakeSockets.get(clientId);
  if (!ws) return;
  handleDisconnect(ws as never, true);
  fakeSockets.delete(clientId);
  lastActivity.delete(clientId);
}

const IDLE_MS = 30 * 60 * 1000;
setInterval(() => {
  const cutoff = Date.now() - IDLE_MS;
  for (const [code, room] of Array.from(rooms.entries())) {
    if ((lastActivity.get(code) ?? 0) >= cutoff) continue;
    clearRoomTimer(code);
    rooms.delete(code);
    lastActivity.delete(code);
    publishFn(null, code);
  }
}, 5 * 60 * 1000);

