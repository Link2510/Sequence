export type ActiveColor = 'red' | 'yellow' | 'green' | 'blue';
export type CardColor = ActiveColor | 'wild';

export type CardValue =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | 'skip'
  | 'reverse'
  | 'draw2'
  | 'wild'
  | 'wild4';

export interface UnoCard {
  id: string;
  color: CardColor;
  value: CardValue;
}

export type TeamId = 'A' | 'B';

export interface Player {
  id: string;
  name: string;
  isAI: boolean;
  isHost: boolean;
  team?: TeamId;
  cardCount: number;
  hand?: UnoCard[];
  calledUno: boolean;
  connected: boolean;
  score: number;
}

export interface GameRules {
  teamMode: boolean;
  stacking: boolean;
  drawUntilPlayable: boolean;
  sequenceRule: boolean;
}

export interface SequenceEvent {
  id: string;
  team: TeamId | 'SOLO';
  teamLabel: string;
  count: number;
  reason: string;
  playerName: string;
  timestamp: number;
}

export type ActionLogKind = 'play' | 'draw' | 'pass' | 'uno' | 'penalty' | 'sequence' | 'system';

export interface ActionLogEntry {
  id: string;
  roundNumber: number;
  turnNumber: number;
  text: string;
  kind: ActionLogKind;
  playerName?: string;
  team?: TeamId;
  timestamp: number;
}

export interface GameState {
  roomCode: string;
  mode: 'ai' | 'online';
  phase: 'LOBBY' | 'PLAYING' | 'ROUND_OVER';
  rules: GameRules;
  players: Player[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  topCard: UnoCard | null;
  activeColor: ActiveColor;
  drawPileCount: number;
  pendingDrawCount: number;
  drawnPlayableCardId: string | null;
  teamSequences: { A: number; B: number };
  teamChain: { A: number; B: number };
  soloSequenceCount: number;
  lastSequenceEvent: SequenceEvent | null;
  lastActionText: string;
  actionHistory: ActionLogEntry[];
  winnerId: string | null;
  winnerTeam: TeamId | null;
  roundNumber: number;
  turnNumber: number;
  unoCatchablePlayerId: string | null;
}

export const COLOR_LABELS: Record<ActiveColor, string> = {
  red: 'Đỏ',
  yellow: 'Vàng',
  green: 'Xanh lá',
  blue: 'Xanh dương',
};

export const TEAM_LABELS: Record<TeamId, string> = {
  A: 'Đội Đỏ',
  B: 'Đội Xanh',
};

export function formatCardLabel(card: UnoCard): string {
  const colorName = card.color === 'wild' ? '' : `${COLOR_LABELS[card.color]} `;
  switch (card.value) {
    case 'skip':
      return `${colorName}Cấm lượt`;
    case 'reverse':
      return `${colorName}Đổi chiều`;
    case 'draw2':
      return `${colorName}+2`;
    case 'wild':
      return 'Đổi màu';
    case 'wild4':
      return 'Đổi màu +4';
    default:
      return `${colorName}${card.value}`;
  }
}

export type ClientMessage =
  | { type: 'CREATE_ROOM'; playerName: string; rules: GameRules; playerToken?: string }
  | { type: 'JOIN_ROOM'; roomCode: string; playerName: string; playerToken?: string }
  | { type: 'ADD_AI' }
  | { type: 'REMOVE_PLAYER'; targetPlayerId: string }
  | { type: 'UPDATE_RULES'; rules: GameRules }
  | { type: 'START_GAME' }
  | { type: 'PLAY_CARD'; cardId: string; chosenColor?: ActiveColor }
  | { type: 'DRAW_CARD' }
  | { type: 'PASS_TURN' }
  | { type: 'CALL_UNO' }
  | { type: 'CATCH_UNO'; targetPlayerId: string }
  | { type: 'NEW_ROUND' }
  | { type: 'LEAVE_ROOM'; roomCode?: string; playerId?: string; playerToken?: string };

export type ServerMessage =
  | { type: 'ROOM_JOINED'; roomCode: string; playerId: string; playerToken: string; state: GameState }
  | { type: 'STATE_UPDATE'; state: GameState }
  | { type: 'ERROR'; message: string }
  | { type: 'ROOM_LEFT'; reason?: string };
