/* Sinh utils/unoServerCore.ts từ server.ts: bỏ express/ws, giữ nguyên luật phòng. */
import fs from 'node:fs';

const root = new URL('./', import.meta.url);
const src = fs.readFileSync(new URL('./server.ts', root), 'utf8');

let body = src;
const cut = body.indexOf('async function startServer');
if (cut >= 0) body = body.slice(0, cut);

// Bỏ toàn bộ import gốc (sẽ thay bằng header browser bên dưới).
body = body.replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\n/gm, '');
body = body
  .replace(/: WebSocket\b/g, ': UnoSocket')
  .replace(/<string, WebSocket>/g, '<string, UnoSocket>')
  .replace(/<WebSocket, ClientMeta>/g, '<UnoSocket, ClientMeta>');

body = body
  .replace(/^import express.*$/gm, '')
  .replace(/^import http.*$/gm, '')
  .replace(/^import path.*$/gm, '')
  .replace(/^import fs.*$/gm, '')
  .replace(/^import \{ fileURLToPath \}.*$/gm, '')
  .replace(/^import \{ WebSocketServer, WebSocket \}.*$/gm, '')
  .replace(/const __filename[\s\S]*?const __dirname[^\n]*\n/g, '')
  .replace(/const PORT[^\n]*\n/g, '')
  .replace(/const server[^\n]*\n/g, '')
  .replace(/wss[^\n]*\n/g, '');

const header = `/* Auto-generated browser port of server.ts. Do not edit by hand. */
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
`;

fs.mkdirSync(new URL('./src/utils/', root), { recursive: true });
const footer = `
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
  const meta = clientMetas.get(ws);
  if (meta?.roomCode) lastActivity.set(meta.roomCode, Date.now());
  handleMessage(ws as never, raw);
  const after = clientMetas.get(ws);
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
`;

fs.writeFileSync(new URL('./src/utils/unoServerCore.ts', root), header + body.replace(/type WebSocket = \{[^\n]*\};\n/g, '') + footer + '\n');
console.log('generated', (header + body).length, 'bytes');
