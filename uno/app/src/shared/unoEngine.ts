import type {
  ActionLogEntry,
  ActionLogKind,
  ActiveColor,
  CardValue,
  GameRules,
  GameState,
  Player,
  TeamId,
  UnoCard,
} from './unoTypes.ts';
import {
  COLOR_LABELS,
  TEAM_LABELS,
  formatCardLabel,
} from './unoTypes.ts';

export interface InternalPlayer extends Omit<Player, 'hand'> {
  hand: UnoCard[];
  token: string;
}

export interface InternalGameRoom {
  roomCode: string;
  mode: 'ai' | 'online';
  phase: 'LOBBY' | 'PLAYING' | 'ROUND_OVER';
  rules: GameRules;
  players: InternalPlayer[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  drawPile: UnoCard[];
  discardPile: UnoCard[];
  activeColor: ActiveColor;
  pendingDrawCount: number;
  drawnPlayableCardId: string | null;
  teamSequences: { A: number; B: number };
  teamChain: { A: number; B: number };
  soloSequenceCount: number;
  lastSequenceEvent: GameState['lastSequenceEvent'];
  lastActionText: string;
  actionHistory: ActionLogEntry[];
  winnerId: string | null;
  winnerTeam: TeamId | null;
  roundNumber: number;
  turnNumber: number;
  unoCatchablePlayerId: string | null;
}

const MAX_ACTION_HISTORY = 40;
let logSeqCounter = 0;

export function pushActionLog(
  room: InternalGameRoom,
  text: string,
  kind: ActionLogKind,
  player?: Pick<InternalPlayer, 'name' | 'team'>
): void {
  if (kind !== 'sequence') {
    room.lastActionText = text;
  }
  if (!room.actionHistory) {
    room.actionHistory = [];
  }
  logSeqCounter += 1;
  room.actionHistory.unshift({
    id: `log-${room.roundNumber}-${room.turnNumber}-${logSeqCounter}`,
    roundNumber: room.roundNumber,
    turnNumber: room.turnNumber,
    text,
    kind,
    playerName: player?.name,
    team: player?.team,
    timestamp: Date.now(),
  });
  if (room.actionHistory.length > MAX_ACTION_HISTORY) {
    room.actionHistory.length = MAX_ACTION_HISTORY;
  }
}

const COLORS: ActiveColor[] = ['red', 'yellow', 'green', 'blue'];
const NUMERIC_VALUES: CardValue[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function createStandardDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  let seq = 0;

  for (const color of COLORS) {
    // One 0 card per color
    deck.push({ id: `card-${seq++}-${color}-0`, color, value: '0' });

    // Two of each 1-9
    for (let n = 1; n <= 9; n++) {
      const value = String(n) as CardValue;
      deck.push({ id: `card-${seq++}-${color}-${value}-a`, color, value });
      deck.push({ id: `card-${seq++}-${color}-${value}-b`, color, value });
    }

    // Two Skip, Reverse, Draw Two per color
    for (const action of ['skip', 'reverse', 'draw2'] as CardValue[]) {
      deck.push({ id: `card-${seq++}-${color}-${action}-a`, color, value: action });
      deck.push({ id: `card-${seq++}-${color}-${action}-b`, color, value: action });
    }
  }

  // Four Wild and Four Wild Draw Four
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `card-${seq++}-wild-${i}`, color: 'wild', value: 'wild' });
    deck.push({ id: `card-${seq++}-wild4-${i}`, color: 'wild', value: 'wild4' });
  }

  return shuffleCards(deck);
}

export function shuffleCards<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function assignTeams(players: InternalPlayer[], teamMode: boolean): void {
  players.forEach((p, idx) => {
    if (teamMode) {
      p.team = idx % 2 === 0 ? 'A' : 'B';
    } else {
      delete p.team;
    }
  });
}

export function isNumericValue(value: CardValue): boolean {
  return NUMERIC_VALUES.includes(value);
}

export function getCardPoints(card: UnoCard): number {
  if (card.value === 'wild' || card.value === 'wild4') return 50;
  if (card.value === 'skip' || card.value === 'reverse' || card.value === 'draw2') return 20;
  return Number(card.value) || 0;
}

export function isCardPlayable(
  card: UnoCard,
  topCard: UnoCard | null,
  activeColor: ActiveColor,
  pendingDrawCount: number,
  rules: GameRules,
  drawnPlayableCardId: string | null
): boolean {
  if (!topCard) return true;

  // If the player just drew 1 playable card, official UNO only allows playing THAT drawn card or passing
  if (drawnPlayableCardId) {
    return card.id === drawnPlayableCardId;
  }

  // If there is a pending draw penalty from +2 / +4
  if (pendingDrawCount > 0) {
    if (!rules.stacking) return false;
    if (topCard.value === 'draw2') {
      return card.value === 'draw2' || card.value === 'wild4';
    }
    if (topCard.value === 'wild4') {
      return card.value === 'wild4';
    }
    return false;
  }

  if (card.color === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === topCard.value) return true;

  return false;
}

function nextIndex(currentIndex: number, direction: 1 | -1, totalPlayers: number, steps = 1): number {
  const offset = (direction * steps) % totalPlayers;
  return (currentIndex + offset + totalPlayers * 4) % totalPlayers;
}

function drawCardsFromPile(room: InternalGameRoom, count: number): UnoCard[] {
  const drawn: UnoCard[] = [];
  for (let i = 0; i < count; i++) {
    if (room.drawPile.length === 0) {
      if (room.discardPile.length <= 1) {
        break;
      }
      const top = room.discardPile[room.discardPile.length - 1];
      const rest = room.discardPile.slice(0, -1);
      room.drawPile = shuffleCards(rest);
      room.discardPile = [top];
    }
    const next = room.drawPile.pop();
    if (next) {
      drawn.push(next);
    }
  }
  return drawn;
}

export function startRound(room: InternalGameRoom): void {
  assignTeams(room.players, room.rules.teamMode);
  const deck = createStandardDeck();

  for (const player of room.players) {
    player.hand = deck.splice(0, 7);
    player.cardCount = player.hand.length;
    player.calledUno = false;
  }

  // Pick first discard card; official UNO rule: Wild Draw Four cannot be the initial discard
  let firstCard = deck.pop()!;
  while (firstCard.value === 'wild4') {
    deck.unshift(firstCard);
    const reshuffled = shuffleCards(deck);
    deck.length = 0;
    deck.push(...reshuffled);
    firstCard = deck.pop()!;
  }

  room.drawPile = deck;
  room.discardPile = [firstCard];
  room.direction = 1;
  room.phase = 'PLAYING';
  room.winnerId = null;
  room.winnerTeam = null;
  room.pendingDrawCount = 0;
  room.drawnPlayableCardId = null;
  room.unoCatchablePlayerId = null;
  room.teamChain = { A: 0, B: 0 };
  room.lastSequenceEvent = null;
  room.turnNumber = 1;

  // Determine starting player and activeColor based on first card per real-life UNO rules
  let startIndex = 0;
  let openingText = '';
  if (firstCard.color === 'wild') {
    // Wild first: dealer's left (index 0) picks color — default to most common color in player 0's hand to keep flow smooth
    room.activeColor = pickBestColorForHand(room.players[0].hand);
    openingText = `Ván ${room.roundNumber}: Lá mở bàn là Đổi màu (${COLOR_LABELS[room.activeColor]}). ${room.players[0].name} đi trước.`;
  } else {
    room.activeColor = firstCard.color;
    if (firstCard.value === 'skip') {
      startIndex = nextIndex(0, 1, room.players.length, 1);
      openingText = `Ván ${room.roundNumber}: Lá mở bàn là ${formatCardLabel(firstCard)} — ${room.players[0].name} bị mất lượt đầu.`;
    } else if (firstCard.value === 'reverse') {
      if (room.players.length === 2) {
        startIndex = 1;
      } else {
        room.direction = -1;
        startIndex = room.players.length - 1;
      }
      openingText = `Ván ${room.roundNumber}: Lá mở bàn là ${formatCardLabel(firstCard)} — đổi chiều ngay từ đầu.`;
    } else if (firstCard.value === 'draw2') {
      const drawn = drawCardsFromPile(room, 2);
      room.players[0].hand.push(...drawn);
      room.players[0].cardCount = room.players[0].hand.length;
      startIndex = nextIndex(0, 1, room.players.length, 1);
      openingText = `Ván ${room.roundNumber}: Lá mở bàn là ${formatCardLabel(firstCard)} — ${room.players[0].name} rút 2 lá và mất lượt.`;
    } else {
      openingText = `Ván ${room.roundNumber} bắt đầu! Lá mở bàn: ${formatCardLabel(firstCard)}.`;
    }
  }

  room.currentPlayerIndex = startIndex;
  pushActionLog(room, openingText, 'system');
}

export function playCardAction(
  room: InternalGameRoom,
  playerId: string,
  cardId: string,
  chosenColor?: ActiveColor
): { ok: boolean; error?: string } {
  if (room.phase !== 'PLAYING') return { ok: false, error: 'Ván đấu chưa bắt đầu.' };
  const playerIdx = room.players.findIndex((p) => p.id === playerId);
  if (playerIdx !== room.currentPlayerIndex) {
    return { ok: false, error: 'Chưa đến lượt của bạn.' };
  }

  const player = room.players[playerIdx];
  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) {
    return { ok: false, error: 'Không tìm thấy lá bài này trên tay.' };
  }

  const card = player.hand[cardIdx];
  const prevTop = room.discardPile[room.discardPile.length - 1] ?? null;

  if (
    !isCardPlayable(
      card,
      prevTop,
      room.activeColor,
      room.pendingDrawCount,
      room.rules,
      room.drawnPlayableCardId
    )
  ) {
    return { ok: false, error: 'Lá bài này không hợp lệ với lá trên bàn.' };
  }

  // Clear previous catchable UNO once next move happens
  room.unoCatchablePlayerId = null;
  room.drawnPlayableCardId = null;

  // Remove card from hand & push to discard
  player.hand.splice(cardIdx, 1);
  player.cardCount = player.hand.length;
  room.discardPile.push(card);

  // Set active color
  if (card.color === 'wild') {
    room.activeColor = chosenColor && COLORS.includes(chosenColor) ? chosenColor : pickBestColorForHand(player.hand);
  } else {
    room.activeColor = card.color;
  }

  // Check Win Condition (0 cards left)
  if (player.hand.length === 0) {
    pushActionLog(room, `${player.name} đánh lá cuối: ${formatCardLabel(card)}`, 'play', player);
    evaluateSequenceOnPlay(room, player, prevTop, card);
    finishRound(room, player);
    return { ok: true };
  }

  // Resolve special card effects & turn advancement
  const total = room.players.length;
  let steps = 1;
  let actionSuffix = '';
  let logKind: ActionLogKind = 'play';

  if (card.value === 'skip') {
    steps = 2;
    const skipped = room.players[nextIndex(playerIdx, room.direction, total, 1)];
    actionSuffix = ` · ${skipped.name} bị mất lượt`;
    logKind = 'penalty';
  } else if (card.value === 'reverse') {
    if (total === 2) {
      // Official 2-player UNO rule: Reverse acts like Skip
      steps = 2;
      actionSuffix = ' · Đổi chiều (được đánh tiếp)';
    } else {
      room.direction = room.direction === 1 ? -1 : 1;
      steps = 1;
      actionSuffix = ' · Đổi chiều vòng đánh';
    }
  } else if (card.value === 'draw2') {
    logKind = 'penalty';
    if (room.rules.stacking) {
      room.pendingDrawCount += 2;
      steps = 1;
      actionSuffix = ` · Cộng dồn +${room.pendingDrawCount} lá`;
    } else {
      const victimIdx = nextIndex(playerIdx, room.direction, total, 1);
      const victim = room.players[victimIdx];
      const drawn = drawCardsFromPile(room, 2);
      victim.hand.push(...drawn);
      victim.cardCount = victim.hand.length;
      victim.calledUno = false;
      resetTeamChain(room, victim.team);
      steps = 2;
      actionSuffix = ` · ${victim.name} rút 2 lá và mất lượt`;
    }
  } else if (card.value === 'wild4') {
    logKind = 'penalty';
    if (room.rules.stacking) {
      room.pendingDrawCount += 4;
      steps = 1;
      actionSuffix = ` · Chọn màu ${COLOR_LABELS[room.activeColor]} (+${room.pendingDrawCount} lá)`;
    } else {
      const victimIdx = nextIndex(playerIdx, room.direction, total, 1);
      const victim = room.players[victimIdx];
      const drawn = drawCardsFromPile(room, 4);
      victim.hand.push(...drawn);
      victim.cardCount = victim.hand.length;
      victim.calledUno = false;
      resetTeamChain(room, victim.team);
      steps = 2;
      actionSuffix = ` · Chọn màu ${COLOR_LABELS[room.activeColor]} · ${victim.name} rút 4 lá và mất lượt`;
    }
  } else if (card.value === 'wild') {
    actionSuffix = ` · Chọn màu ${COLOR_LABELS[room.activeColor]}`;
  }

  pushActionLog(room, `${player.name} đánh ${formatCardLabel(card)}${actionSuffix}`, logKind, player);
  evaluateSequenceOnPlay(room, player, prevTop, card);
  room.currentPlayerIndex = nextIndex(playerIdx, room.direction, total, steps);
  room.turnNumber += 1;

  return { ok: true };
}

function resetTeamChain(room: InternalGameRoom, team?: TeamId): void {
  if (!team) return;
  room.teamChain[team] = 0;
}

function evaluateSequenceOnPlay(
  room: InternalGameRoom,
  player: InternalPlayer,
  prevTop: UnoCard | null,
  played: UnoCard
): void {
  if (!room.rules.sequenceRule) return;

  const isTeam = Boolean(room.rules.teamMode && player.team);
  const teamKey: TeamId | 'SOLO' = isTeam ? player.team! : 'SOLO';
  const teamLabel = isTeam ? TEAM_LABELS[player.team!] : player.name;

  const reasons: string[] = [];
  let sequenceGain = 0;

  // 1) Consecutive numeric sequence on the table (same color, |a - b| === 1)
  if (
    prevTop &&
    prevTop.color !== 'wild' &&
    played.color === prevTop.color &&
    isNumericValue(prevTop.value) &&
    isNumericValue(played.value)
  ) {
    const diff = Math.abs(Number(played.value) - Number(prevTop.value));
    if (diff === 1) {
      sequenceGain += 1;
      reasons.push(`Chuỗi số liên tiếp ${COLOR_LABELS[played.color]} ${prevTop.value} → ${played.value}`);
    }
  }

  // 2) Team relay combo (3 consecutive plays by team without drawing)
  if (isTeam && player.team) {
    room.teamChain[player.team] += 1;
    if (room.teamChain[player.team] >= 3) {
      sequenceGain += 1;
      reasons.push(`Chuỗi 3 lượt phối hợp liên hoàn của ${teamLabel}`);
      room.teamChain[player.team] = 0;
    }
  }

  if (sequenceGain > 0) {
    let newCount = 0;
    if (isTeam && player.team) {
      room.teamSequences[player.team] += sequenceGain;
      newCount = room.teamSequences[player.team];
    } else {
      room.soloSequenceCount += sequenceGain;
      newCount = room.soloSequenceCount;
    }

    room.lastSequenceEvent = {
      id: `seq-r${room.roundNumber}-t${room.turnNumber}-${newCount}`,
      team: teamKey,
      teamLabel,
      count: newCount,
      reason: reasons.join(' + '),
      playerName: player.name,
      timestamp: Date.now(),
    };

    pushActionLog(
      room,
      `SEQUENCE! ${teamLabel} đạt ${newCount} Sequence (${reasons.join(' + ')})`,
      'sequence',
      player
    );
  }
}

export function drawCardAction(
  room: InternalGameRoom,
  playerId: string
): { ok: boolean; error?: string } {
  if (room.phase !== 'PLAYING') return { ok: false, error: 'Ván đấu chưa bắt đầu.' };
  const playerIdx = room.players.findIndex((p) => p.id === playerId);
  if (playerIdx !== room.currentPlayerIndex) {
    return { ok: false, error: 'Chưa đến lượt của bạn.' };
  }

  const player = room.players[playerIdx];
  const total = room.players.length;
  room.unoCatchablePlayerId = null;

  // Case 1: Must accept stacked penalty draw
  if (room.pendingDrawCount > 0) {
    const count = room.pendingDrawCount;
    const drawn = drawCardsFromPile(room, count);
    player.hand.push(...drawn);
    player.cardCount = player.hand.length;
    player.calledUno = false;
    room.pendingDrawCount = 0;
    resetTeamChain(room, player.team);

    pushActionLog(room, `${player.name} rút ${drawn.length} lá phạt và mất lượt.`, 'penalty', player);
    room.currentPlayerIndex = nextIndex(playerIdx, room.direction, total, 1);
    room.turnNumber += 1;
    return { ok: true };
  }

  // Case 2: Already drew 1 playable card this turn
  if (room.drawnPlayableCardId) {
    return { ok: false, error: 'Bạn đã rút bài lượt này. Hãy đánh lá vừa rút hoặc qua lượt.' };
  }

  const topCard = room.discardPile[room.discardPile.length - 1] ?? null;

  if (room.rules.drawUntilPlayable) {
    const drawnAll: UnoCard[] = [];
    let playableCard: UnoCard | null = null;
    // Cap safety at 20 draws if deck is exhausted
    for (let attempt = 0; attempt < 20; attempt++) {
      const [c] = drawCardsFromPile(room, 1);
      if (!c) break;
      drawnAll.push(c);
      player.hand.push(c);
      if (isCardPlayable(c, topCard, room.activeColor, 0, room.rules, null)) {
        playableCard = c;
        break;
      }
    }
    player.cardCount = player.hand.length;
    player.calledUno = false;
    resetTeamChain(room, player.team);

    if (playableCard) {
      room.drawnPlayableCardId = playableCard.id;
      pushActionLog(room, `${player.name} rút ${drawnAll.length} lá và tìm được lá đánh được.`, 'draw', player);
      return { ok: true };
    } else {
      pushActionLog(room, `${player.name} rút ${drawnAll.length} lá nhưng hết bài để đánh.`, 'draw', player);
      room.currentPlayerIndex = nextIndex(playerIdx, room.direction, total, 1);
      room.turnNumber += 1;
      return { ok: true };
    }
  }

  // Official real-life UNO: Draw 1 card. If playable, player may play it immediately or pass.
  const [drawn] = drawCardsFromPile(room, 1);
  if (!drawn) {
    pushActionLog(room, `${player.name} qua lượt vì hết bài rút.`, 'pass', player);
    room.currentPlayerIndex = nextIndex(playerIdx, room.direction, total, 1);
    room.turnNumber += 1;
    return { ok: true };
  }

  player.hand.push(drawn);
  player.cardCount = player.hand.length;
  player.calledUno = false;
  resetTeamChain(room, player.team);

  if (isCardPlayable(drawn, topCard, room.activeColor, 0, room.rules, null)) {
    room.drawnPlayableCardId = drawn.id;
    pushActionLog(room, `${player.name} rút 1 lá (có thể đánh ngay hoặc qua lượt).`, 'draw', player);
    return { ok: true };
  }

  pushActionLog(room, `${player.name} rút 1 lá và qua lượt.`, 'draw', player);
  room.currentPlayerIndex = nextIndex(playerIdx, room.direction, total, 1);
  room.turnNumber += 1;
  return { ok: true };
}

export function passTurnAction(
  room: InternalGameRoom,
  playerId: string
): { ok: boolean; error?: string } {
  if (room.phase !== 'PLAYING') return { ok: false, error: 'Ván đấu chưa bắt đầu.' };
  const playerIdx = room.players.findIndex((p) => p.id === playerId);
  if (playerIdx !== room.currentPlayerIndex) {
    return { ok: false, error: 'Chưa đến lượt của bạn.' };
  }
  if (!room.drawnPlayableCardId) {
    return { ok: false, error: 'Bạn cần rút 1 lá trước khi qua lượt.' };
  }

  const player = room.players[playerIdx];
  room.drawnPlayableCardId = null;
  pushActionLog(room, `${player.name} giữ lá vừa rút và qua lượt.`, 'pass', player);
  room.currentPlayerIndex = nextIndex(playerIdx, room.direction, room.players.length, 1);
  room.turnNumber += 1;
  return { ok: true };
}

export function callUnoAction(room: InternalGameRoom, playerId: string): { ok: boolean; error?: string } {
  if (room.phase !== 'PLAYING') return { ok: false, error: 'Ván đấu chưa diễn ra.' };
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return { ok: false, error: 'Không tìm thấy người chơi.' };

  if (player.hand.length > 2) {
    return { ok: false, error: 'Chỉ có thể hô UNO khi còn tối đa 2 lá bài!' };
  }

  player.calledUno = true;
  if (room.unoCatchablePlayerId === player.id) {
    room.unoCatchablePlayerId = null;
  }
  pushActionLog(room, `${player.name} hô lớn: UNO!`, 'uno', player);
  return { ok: true };
}

export function catchUnoAction(
  room: InternalGameRoom,
  catcherId: string,
  targetPlayerId: string
): { ok: boolean; error?: string } {
  if (room.phase !== 'PLAYING') return { ok: false, error: 'Ván đấu chưa diễn ra.' };
  if (room.unoCatchablePlayerId !== targetPlayerId) {
    return { ok: false, error: 'Không thể bắt lỗi UNO lúc này.' };
  }

  const catcher = room.players.find((p) => p.id === catcherId);
  const target = room.players.find((p) => p.id === targetPlayerId);
  if (!catcher || !target || catcher.id === target.id) {
    return { ok: false, error: 'Người chơi không hợp lệ.' };
  }

  const penalty = drawCardsFromPile(room, 2);
  target.hand.push(...penalty);
  target.cardCount = target.hand.length;
  target.calledUno = false;
  room.unoCatchablePlayerId = null;
  resetTeamChain(room, target.team);
  pushActionLog(room, `${catcher.name} bắt lỗi quên hô UNO! ${target.name} bị phạt +2 lá.`, 'penalty', catcher);
  return { ok: true };
}

function finishRound(room: InternalGameRoom, winner: InternalPlayer): void {
  let roundPoints = 0;
  for (const p of room.players) {
    if (p.id !== winner.id) {
      for (const c of p.hand) {
        roundPoints += getCardPoints(c);
      }
    }
  }

  winner.score += roundPoints;
  if (room.rules.teamMode && winner.team) {
    // Award round points to teammate as well
    for (const p of room.players) {
      if (p.team === winner.team && p.id !== winner.id) {
        p.score += roundPoints;
      }
    }
    room.winnerTeam = winner.team;
  }

  room.phase = 'ROUND_OVER';
  room.winnerId = winner.id;
  room.drawnPlayableCardId = null;
  room.pendingDrawCount = 0;
  room.unoCatchablePlayerId = null;

  const teamText =
    room.rules.teamMode && winner.team
      ? ` (${TEAM_LABELS[winner.team]} thắng · ${room.teamSequences[winner.team]} Sequence)`
      : '';
  pushActionLog(
    room,
    `${winner.name} hết bài và thắng Ván ${room.roundNumber}! (+${roundPoints} điểm)${teamText}`,
    'system',
    winner
  );
}

export function pickBestColorForHand(hand: UnoCard[]): ActiveColor {
  const counts: Record<ActiveColor, number> = { red: 0, yellow: 0, green: 0, blue: 0 };
  for (const card of hand) {
    if (card.color !== 'wild') {
      counts[card.color] += 1;
    }
  }
  let best: ActiveColor = 'red';
  let bestCount = -1;
  for (const c of COLORS) {
    if (counts[c] > bestCount) {
      bestCount = counts[c];
      best = c;
    }
  }
  return best;
}

export function chooseBestAICard(
  room: InternalGameRoom,
  aiPlayer: InternalPlayer
): { action: 'PLAY'; cardId: string; chosenColor?: ActiveColor } | { action: 'DRAW' } | { action: 'PASS' } {
  const topCard = room.discardPile[room.discardPile.length - 1] ?? null;

  // If AI just drew a playable card, play it unless it's a wild4 it wants to save? Actually in UNO playing the drawn card immediately is standard.
  if (room.drawnPlayableCardId) {
    const drawnCard = aiPlayer.hand.find((c) => c.id === room.drawnPlayableCardId);
    if (drawnCard && isCardPlayable(drawnCard, topCard, room.activeColor, 0, room.rules, room.drawnPlayableCardId)) {
      return {
        action: 'PLAY',
        cardId: drawnCard.id,
        chosenColor: drawnCard.color === 'wild' ? pickBestColorForHand(aiPlayer.hand) : undefined,
      };
    }
    return { action: 'PASS' };
  }

  const playable = aiPlayer.hand.filter((c) =>
    isCardPlayable(c, topCard, room.activeColor, room.pendingDrawCount, room.rules, null)
  );

  if (playable.length === 0) {
    return { action: 'DRAW' };
  }

  const aiIdx = room.players.findIndex((p) => p.id === aiPlayer.id);
  const nextPlayer = room.players[nextIndex(aiIdx, room.direction, room.players.length, 1)];
  const nextIsTeammate = Boolean(room.rules.teamMode && aiPlayer.team && nextPlayer?.team === aiPlayer.team);

  // Score each candidate card heuristically
  let bestCard = playable[0];
  let bestScore = -9999;

  for (const card of playable) {
    let score = 0;

    // Sequence bonus when sequenceRule is enabled
    if (
      room.rules.sequenceRule &&
      topCard &&
      card.color === topCard.color &&
      isNumericValue(card.value) &&
      isNumericValue(topCard.value) &&
      Math.abs(Number(card.value) - Number(topCard.value)) === 1
    ) {
      score += 45;
    }

    // Prefer keeping Wilds for later
    if (card.value === 'wild') score -= 25;
    if (card.value === 'wild4') score -= 40;

    // Prefer high-point cards early to shed points
    score += getCardPoints(card) * 0.4;

    // Teammate protection in 2v2 mode
    if (nextIsTeammate) {
      if (card.value === 'draw2' || card.value === 'wild4' || card.value === 'skip') {
        score -= 60;
      }
    } else if (nextPlayer && nextPlayer.cardCount <= 2) {
      // Attack opponent close to winning!
      if (card.value === 'draw2' || card.value === 'wild4' || card.value === 'skip') {
        score += 55;
      }
    }

    // Prefer matching color over switching color unless switching to dominant hand color
    if (card.color === room.activeColor) {
      score += 10;
    }

    if (score > bestScore) {
      bestScore = score;
      bestCard = card;
    }
  }

  return {
    action: 'PLAY',
    cardId: bestCard.id,
    chosenColor: bestCard.color === 'wild' ? pickBestColorForHand(aiPlayer.hand.filter((c) => c.id !== bestCard.id)) : undefined,
  };
}

export function sanitizeStateForPlayer(room: InternalGameRoom, viewerId: string): GameState {
  const topCard = room.discardPile.length > 0 ? room.discardPile[room.discardPile.length - 1] : null;
  return {
    roomCode: room.roomCode,
    mode: room.mode,
    phase: room.phase,
    rules: { ...room.rules },
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      isAI: p.isAI,
      isHost: p.isHost,
      team: p.team,
      cardCount: p.hand.length,
      hand: p.id === viewerId || room.phase === 'ROUND_OVER' ? p.hand : undefined,
      calledUno: p.calledUno,
      connected: p.connected,
      score: p.score,
    })),
    currentPlayerIndex: room.currentPlayerIndex,
    direction: room.direction,
    topCard,
    activeColor: room.activeColor,
    drawPileCount: room.drawPile.length,
    pendingDrawCount: room.pendingDrawCount,
    drawnPlayableCardId: room.drawnPlayableCardId,
    teamSequences: { ...room.teamSequences },
    teamChain: { ...room.teamChain },
    soloSequenceCount: room.soloSequenceCount,
    lastSequenceEvent: room.lastSequenceEvent,
    lastActionText: room.lastActionText,
    actionHistory: [...room.actionHistory],
    winnerId: room.winnerId,
    winnerTeam: room.winnerTeam,
    roundNumber: room.roundNumber,
    turnNumber: room.turnNumber,
    unoCatchablePlayerId: room.unoCatchablePlayerId,
  };
}
