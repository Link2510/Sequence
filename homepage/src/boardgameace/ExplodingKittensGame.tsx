import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bomb,
  Eye,
  Flame,
  Hand,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  SkipForward,
  Swords,
} from 'lucide-react';

type CardKind =
  | 'bomb'
  | 'defuse'
  | 'attack'
  | 'skip'
  | 'see_future'
  | 'shuffle'
  | 'favor'
  | 'cat_melon'
  | 'cat_taco';

interface KittenCard {
  uid: string;
  kind: CardKind;
  label: string;
  detail: string;
}

interface PlayerSeat {
  id: number;
  name: string;
  isBot: boolean;
  alive: boolean;
  hand: KittenCard[];
}

interface MeoNoState {
  players: PlayerSeat[];
  deck: KittenCard[];
  discard: KittenCard[];
  currentTurn: number;
  turnsRemaining: number;
  phase: 'PLAYING' | 'DEFUSING' | 'GAME_OVER';
  winnerId: number | null;
  lastLog: string;
  futureCards: KittenCard[] | null;
}

const CARD_META: Record<CardKind, { label: string; detail: string; accent: string }> = {
  bomb: {
    label: 'Mèo Nổ',
    detail: 'Rút trúng sẽ bị loại ngay nếu không có Gỡ Bom.',
    accent: '#EF4444',
  },
  defuse: {
    label: 'Gỡ Bom',
    detail: 'Vô hiệu hóa 1 lá Mèo Nổ và giấu lại vào chồng bài.',
    accent: '#22C55E',
  },
  attack: {
    label: 'Tấn Công',
    detail: 'Kết thúc lượt không cần rút bài, dồn 2 lượt cho người kế tiếp.',
    accent: '#F97316',
  },
  skip: {
    label: 'Bỏ Lượt',
    detail: 'Kết thúc lượt ngay mà không phải rút bài.',
    accent: '#38BDF8',
  },
  see_future: {
    label: 'Xem Tương Lai',
    detail: 'Soi trước 3 lá bài trên cùng của chồng bài rút.',
    accent: '#A855F7',
  },
  shuffle: {
    label: 'Xáo Bài',
    detail: 'Trộn ngẫu nhiên lại toàn bộ chồng bài rút.',
    accent: '#E5A93B',
  },
  favor: {
    label: 'Cướp Bài',
    detail: 'Lấy ngẫu nhiên 1 lá bài từ một đối thủ còn sống.',
    accent: '#EC4899',
  },
  cat_melon: {
    label: 'Mèo Dưa Hấu',
    detail: 'Đánh 2 lá giống nhau để cướp 1 lá của đối thủ.',
    accent: '#10B981',
  },
  cat_taco: {
    label: 'Mèo Khoai Tây',
    detail: 'Đánh 2 lá giống nhau để cướp 1 lá của đối thủ.',
    accent: '#F59E0B',
  },
};

function makeCard(kind: CardKind, idx: number): KittenCard {
  const m = CARD_META[kind];
  return {
    uid: `${kind}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    label: m.label,
    detail: m.detail,
  };
}

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createInitialGame(): MeoNoState {
  const actionPool: CardKind[] = [
    'attack',
    'attack',
    'attack',
    'attack',
    'skip',
    'skip',
    'skip',
    'skip',
    'see_future',
    'see_future',
    'see_future',
    'see_future',
    'shuffle',
    'shuffle',
    'shuffle',
    'favor',
    'favor',
    'favor',
    'cat_melon',
    'cat_melon',
    'cat_melon',
    'cat_melon',
    'cat_taco',
    'cat_taco',
    'cat_taco',
    'cat_taco',
  ];

  let poolCards = shuffleList(actionPool.map((k, i) => makeCard(k, i)));

  const names = ['Bạn', 'Mèo Đen (AI)', 'Mèo Mướp (AI)', 'Mèo Tam Thể (AI)'];
  const players: PlayerSeat[] = names.map((name, idx) => {
    const startingFour = poolCards.slice(0, 4);
    poolCards = poolCards.slice(4);
    return {
      id: idx,
      name,
      isBot: idx !== 0,
      alive: true,
      hand: [makeCard('defuse', idx), ...startingFour],
    };
  });

  // Add 2 extra defuses & 3 Exploding Kittens for 4 players
  const deckCards = shuffleList([
    ...poolCards,
    makeCard('defuse', 91),
    makeCard('defuse', 92),
    makeCard('bomb', 101),
    makeCard('bomb', 102),
    makeCard('bomb', 103),
  ]);

  return {
    players,
    deck: deckCards,
    discard: [],
    currentTurn: 0,
    turnsRemaining: 1,
    phase: 'PLAYING',
    winnerId: null,
    lastLog: 'Ván đấu bắt đầu! Mỗi người có 1 lá Gỡ Bom và 4 lá chức năng.',
    futureCards: null,
  };
}

function findNextAlive(players: PlayerSeat[], fromIndex: number): number {
  for (let offset = 1; offset <= players.length; offset++) {
    const idx = (fromIndex + offset) % players.length;
    if (players[idx].alive) return idx;
  }
  return fromIndex;
}

function renderCardIcon(kind: CardKind) {
  switch (kind) {
    case 'bomb':
      return <Bomb className="w-5 h-5" />;
    case 'defuse':
      return <ShieldCheck className="w-5 h-5" />;
    case 'attack':
      return <Swords className="w-5 h-5" />;
    case 'skip':
      return <SkipForward className="w-5 h-5" />;
    case 'see_future':
      return <Eye className="w-5 h-5" />;
    case 'shuffle':
      return <Shuffle className="w-5 h-5" />;
    case 'favor':
      return <Hand className="w-5 h-5" />;
    default:
      return <Flame className="w-5 h-5" />;
  }
}

interface ExplodingKittensGameProps {
  onLeave: () => void;
}

export const ExplodingKittensGame: React.FC<ExplodingKittensGameProps> = ({ onLeave }) => {
  const [game, setGame] = useState<MeoNoState>(() => createInitialGame());

  const handleRestart = () => {
    setGame(createInitialGame());
  };

  const advanceAfterDrawOrSkip = (
    prev: MeoNoState,
    players: PlayerSeat[],
    deck: KittenCard[],
    discard: KittenCard[],
    logText: string,
    overrideNextTurns?: number
  ): MeoNoState => {
    const aliveList = players.filter((p) => p.alive);
    if (aliveList.length === 1) {
      return {
        ...prev,
        players,
        deck,
        discard,
        phase: 'GAME_OVER',
        winnerId: aliveList[0].id,
        lastLog: `${aliveList[0].name} là người sống sót cuối cùng!`,
        futureCards: null,
      };
    }

    if (overrideNextTurns !== undefined) {
      const nextSeat = findNextAlive(players, prev.currentTurn);
      return {
        ...prev,
        players,
        deck,
        discard,
        currentTurn: nextSeat,
        turnsRemaining: overrideNextTurns,
        phase: 'PLAYING',
        lastLog: logText,
        futureCards: null,
      };
    }

    const currentAlive = players[prev.currentTurn]?.alive;
    if (currentAlive && prev.turnsRemaining > 1) {
      return {
        ...prev,
        players,
        deck,
        discard,
        turnsRemaining: prev.turnsRemaining - 1,
        phase: 'PLAYING',
        lastLog: logText,
        futureCards: null,
      };
    }

    const nextSeat = findNextAlive(players, prev.currentTurn);
    return {
      ...prev,
      players,
      deck,
      discard,
      currentTurn: nextSeat,
      turnsRemaining: 1,
      phase: 'PLAYING',
      lastLog: logText,
      futureCards: null,
    };
  };

  const drawFromDeckForSeat = (prev: MeoNoState, seatIndex: number): MeoNoState => {
    if (prev.deck.length === 0) {
      const aliveList = prev.players.filter((p) => p.alive);
      return {
        ...prev,
        phase: 'GAME_OVER',
        winnerId: aliveList[0]?.id ?? 0,
        lastLog: 'Hết bài rút!',
      };
    }

    const drawn = prev.deck[0];
    const remainingDeck = prev.deck.slice(1);
    const players = prev.players.map((p) => ({ ...p, hand: [...p.hand] }));
    const actor = players[seatIndex];

    if (drawn.kind === 'bomb') {
      const defuseIdx = actor.hand.findIndex((c) => c.kind === 'defuse');
      if (defuseIdx === -1) {
        actor.alive = false;
        const discard = [drawn, ...prev.discard];
        return advanceAfterDrawOrSkip(
          prev,
          players,
          remainingDeck,
          discard,
          `${actor.name} rút trúng Mèo Nổ và không có Gỡ Bom — đã bị loại!`
        );
      }

      // Remove 1 Defuse
      const [usedDefuse] = actor.hand.splice(defuseIdx, 1);
      const discard = [usedDefuse, ...prev.discard];

      if (seatIndex === 0) {
        return {
          ...prev,
          players,
          deck: remainingDeck,
          discard,
          phase: 'DEFUSING',
          futureCards: null,
          lastLog: 'Bạn rút trúng Mèo Nổ! Đã dùng 1 lá Gỡ Bom — hãy chọn vị trí giấu lại bom.',
        };
      }

      // Bot inserts bomb at random position
      const insertAt = Math.floor(Math.random() * (remainingDeck.length + 1));
      const nextDeck = [...remainingDeck];
      nextDeck.splice(insertAt, 0, drawn);

      return advanceAfterDrawOrSkip(
        prev,
        players,
        nextDeck,
        discard,
        `${actor.name} rút trúng Mèo Nổ nhưng đã dùng Gỡ Bom và giấu lại vào bộ bài.`
      );
    }

    actor.hand.push(drawn);
    return advanceAfterDrawOrSkip(
      prev,
      players,
      remainingDeck,
      prev.discard,
      `${actor.name} rút 1 lá bài an toàn.`
    );
  };

  const playCardForSeat = (prev: MeoNoState, seatIndex: number, cardUid: string): MeoNoState => {
    const players = prev.players.map((p) => ({ ...p, hand: [...p.hand] }));
    const actor = players[seatIndex];
    const cardIdx = actor.hand.findIndex((c) => c.uid === cardUid);
    if (cardIdx === -1) return prev;

    const card = actor.hand[cardIdx];
    if (card.kind === 'defuse' || card.kind === 'bomb') return prev;

    if (card.kind === 'cat_melon' || card.kind === 'cat_taco') {
      const secondIdx = actor.hand.findIndex(
        (c, idx) => idx !== cardIdx && c.kind === card.kind
      );
      if (secondIdx === -1) return prev;

      const indices = [cardIdx, secondIdx].sort((a, b) => b - a);
      const removed: KittenCard[] = [];
      for (const i of indices) {
        removed.push(actor.hand.splice(i, 1)[0]);
      }

      const targets = players.filter((p) => p.id !== seatIndex && p.alive && p.hand.length > 0);
      let log = `${actor.name} đánh bộ đôi ${card.label}`;
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        const stealIdx = Math.floor(Math.random() * target.hand.length);
        const [stolen] = target.hand.splice(stealIdx, 1);
        actor.hand.push(stolen);
        log += ` và lấy được 1 lá từ ${target.name}!`;
      } else {
        log += ` nhưng đối thủ không còn bài.`;
      }

      return {
        ...prev,
        players,
        discard: [...removed, ...prev.discard],
        lastLog: log,
        futureCards: null,
      };
    }

    actor.hand.splice(cardIdx, 1);
    const discard = [card, ...prev.discard];

    if (card.kind === 'skip') {
      return advanceAfterDrawOrSkip(
        prev,
        players,
        prev.deck,
        discard,
        `${actor.name} dùng Bỏ Lượt để kết thúc lượt không cần rút bài.`
      );
    }

    if (card.kind === 'attack') {
      const nextTurns = prev.turnsRemaining > 1 ? prev.turnsRemaining + 2 : 2;
      return advanceAfterDrawOrSkip(
        prev,
        players,
        prev.deck,
        discard,
        `${actor.name} đánh Tấn Công! Người kế tiếp phải đi ${nextTurns} lượt liên tiếp.`,
        nextTurns
      );
    }

    if (card.kind === 'shuffle') {
      return {
        ...prev,
        players,
        deck: shuffleList(prev.deck),
        discard,
        lastLog: `${actor.name} đã xáo lại chồng bài rút.`,
        futureCards: null,
      };
    }

    if (card.kind === 'see_future') {
      return {
        ...prev,
        players,
        discard,
        lastLog: `${actor.name} dùng Xem Tương Lai để soi 3 lá trên cùng.`,
        futureCards: seatIndex === 0 ? prev.deck.slice(0, 3) : null,
      };
    }

    if (card.kind === 'favor') {
      const targets = players.filter((p) => p.id !== seatIndex && p.alive && p.hand.length > 0);
      let log = `${actor.name} dùng Cướp Bài`;
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        const stealIdx = Math.floor(Math.random() * target.hand.length);
        const [stolen] = target.hand.splice(stealIdx, 1);
        actor.hand.push(stolen);
        log += ` và lấy được 1 lá từ ${target.name}!`;
      } else {
        log += ` nhưng không ai có bài.`;
      }
      return {
        ...prev,
        players,
        discard,
        lastLog: log,
        futureCards: null,
      };
    }

    return prev;
  };

  // Bot turn automation
  useEffect(() => {
    if (game.phase !== 'PLAYING') return;
    const active = game.players[game.currentTurn];
    if (!active || !active.isBot || !active.alive) return;

    const timer = setTimeout(() => {
      setGame((prev) => {
        if (prev.phase !== 'PLAYING') return prev;
        const bot = prev.players[prev.currentTurn];
        if (!bot || !bot.isBot || !bot.alive) return prev;

        // Simple smart bot: if deck is small (< 8), prefer Skip or Attack
        const deckTight = prev.deck.length <= 8;
        if (deckTight) {
          const escapeCard = bot.hand.find((c) => c.kind === 'attack' || c.kind === 'skip');
          if (escapeCard) {
            return playCardForSeat(prev, bot.id, escapeCard.uid);
          }
        }

        // Occasionally play Favor or Cat pair or See Future
        if (Math.random() < 0.45) {
          const favor = bot.hand.find((c) => c.kind === 'favor');
          if (favor) return playCardForSeat(prev, bot.id, favor.uid);

          const melonCount = bot.hand.filter((c) => c.kind === 'cat_melon').length;
          if (melonCount >= 2) {
            const c = bot.hand.find((x) => x.kind === 'cat_melon')!;
            return playCardForSeat(prev, bot.id, c.uid);
          }
        }

        return drawFromDeckForSeat(prev, bot.id);
      });
    }, 700);

    return () => clearTimeout(timer);
  }, [game.phase, game.currentTurn, game.turnsRemaining, game.deck.length]);

  const handleInsertBomb = (position: 'top' | 'second' | 'random' | 'bottom') => {
    setGame((prev) => {
      if (prev.phase !== 'DEFUSING') return prev;
      const nextDeck = [...prev.deck];
      const bomb = makeCard('bomb', Date.now());
      let idx = 0;
      if (position === 'top') idx = 0;
      else if (position === 'second') idx = Math.min(1, nextDeck.length);
      else if (position === 'bottom') idx = nextDeck.length;
      else idx = Math.floor(Math.random() * (nextDeck.length + 1));

      nextDeck.splice(idx, 0, bomb);
      return advanceAfterDrawOrSkip(
        prev,
        prev.players,
        nextDeck,
        prev.discard,
        'Bạn đã gỡ bom thành công và giấu lại Mèo Nổ vào chồng bài!'
      );
    });
  };

  const human = game.players[0];
  const isMyTurn = game.phase === 'PLAYING' && game.currentTurn === 0 && human.alive;
  const melonCount = human.hand.filter((c) => c.kind === 'cat_melon').length;
  const tacoCount = human.hand.filter((c) => c.kind === 'cat_taco').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE0]/10 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onLeave}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#151D18] hover:bg-[#1E2B23] border border-[#F5EFE0]/15 text-xs sm:text-sm text-[#F5EFE0] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay Lại Kho Game
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5EFE0]">
              Mèo Nổ — Đấu Với AI
            </h1>
            <p className="text-xs text-[#ABA494]">
              Rút bài an toàn, giữ lá Gỡ Bom và sống sót sau cùng.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Chơi Ván Mới
        </button>
      </div>

      {/* Opponent Seats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {game.players.slice(1).map((bot) => {
          const isTurn = game.currentTurn === bot.id && game.phase === 'PLAYING';
          return (
            <div
              key={bot.id}
              className={`rounded-2xl p-4 border transition-colors ${
                !bot.alive
                  ? 'bg-[#121614] border-[#F5EFE0]/5 opacity-55'
                  : isTurn
                  ? 'bg-[#1B2720] border-[#E5A93B]'
                  : 'bg-[#151D18] border-[#F5EFE0]/12'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#F5EFE0]">{bot.name}</span>
                <span className="text-xs font-mono tabular-nums text-[#E5B85C]">
                  {bot.alive ? `${bot.hand.length} lá` : 'Đã nổ'}
                </span>
              </div>
              <div className="text-xs text-[#ABA494] mt-1">
                {!bot.alive
                  ? 'Bị loại bởi Mèo Nổ'
                  : isTurn
                  ? `Đang suy nghĩ... (${game.turnsRemaining} lượt)`
                  : 'Đang chờ lượt'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Center Table: Deck + Action Log + Future Peek */}
      <div className="bg-[#151D18] border border-[#F5EFE0]/12 rounded-2xl p-6 grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex items-center gap-5">
          <button
            type="button"
            disabled={!isMyTurn}
            onClick={() => setGame((prev) => drawFromDeckForSeat(prev, 0))}
            className={`w-36 aspect-[3/4] rounded-2xl border-2 flex flex-col items-center justify-center gap-2 p-4 text-center transition-transform ${
              isMyTurn
                ? 'bg-[#1D2B22] border-[#E5A93B] hover:-translate-y-1 cursor-pointer text-[#F5EFE0]'
                : 'bg-[#111813] border-[#F5EFE0]/15 opacity-60 cursor-not-allowed text-[#ABA494]'
            }`}
          >
            <Bomb className="w-8 h-8 text-[#E5A93B]" />
            <span className="font-display text-lg font-bold">Rút Bài</span>
            <span className="font-mono text-xs tabular-nums text-[#E5B85C]">
              Còn {game.deck.length} lá
            </span>
          </button>

          <div className="space-y-2 text-xs text-[#C7C0B0]">
            <div className="font-semibold text-[#F5EFE0] text-sm">
              {game.phase === 'GAME_OVER'
                ? 'Kết thúc ván đấu'
                : game.currentTurn === 0
                ? `Lượt của bạn (${game.turnsRemaining} lượt)`
                : `Lượt của ${game.players[game.currentTurn].name}`}
            </div>
            <p className="leading-relaxed">
              Đánh các lá chức năng tùy ý rồi bấm <strong>Rút Bài</strong> để kết thúc lượt.
            </p>
            {game.discard[0] && (
              <div className="text-[#ABA494]">
                Vừa đánh: <span className="text-[#E5B85C]">{game.discard[0].label}</span>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7 space-y-3">
          <div className="bg-[#0E1411] border border-[#F5EFE0]/10 rounded-xl p-4 text-sm text-[#F5EFE0] leading-relaxed">
            {game.lastLog}
          </div>

          {game.futureCards && (
            <div className="bg-[#1A1626] border border-[#A855F7]/40 rounded-xl p-4 space-y-2">
              <div className="text-xs font-semibold text-[#D8B4FE]">
                Xem Tương Lai — 3 lá trên cùng (từ trên xuống dưới):
              </div>
              <div className="flex flex-wrap gap-2">
                {game.futureCards.map((c, idx) => (
                  <div
                    key={c.uid}
                    className="px-3 py-1.5 rounded-lg bg-[#0E1411] border border-[#F5EFE0]/15 text-xs text-[#F5EFE0]"
                  >
                    #{idx + 1}: {c.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Defuse Position Picker */}
      {game.phase === 'DEFUSING' && (
        <div className="bg-[#1B271E] border border-[#22C55E]/50 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#F5EFE0]">
              Gỡ Bom Thành Công! Chọn Vị Trí Giấu Lại Mèo Nổ
            </h2>
            <p className="text-xs sm:text-sm text-[#C7C0B0]">
              Chọn nơi đặt lại lá Mèo Nổ vào chồng bài rút để gài bẫy người chơi tiếp theo.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleInsertBomb('top')}
              className="px-4 py-2 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Ngay trên đỉnh (người sau rút trúng)
            </button>
            <button
              type="button"
              onClick={() => handleInsertBomb('second')}
              className="px-4 py-2 rounded-xl bg-[#24352A] hover:bg-[#2E4235] border border-[#F5EFE0]/15 text-[#F5EFE0] text-xs sm:text-sm font-medium cursor-pointer"
            >
              Vị trí thứ 2
            </button>
            <button
              type="button"
              onClick={() => handleInsertBomb('random')}
              className="px-4 py-2 rounded-xl bg-[#24352A] hover:bg-[#2E4235] border border-[#F5EFE0]/15 text-[#F5EFE0] text-xs sm:text-sm font-medium cursor-pointer"
            >
              Ngẫu nhiên trong chồng bài
            </button>
            <button
              type="button"
              onClick={() => handleInsertBomb('bottom')}
              className="px-4 py-2 rounded-xl bg-[#24352A] hover:bg-[#2E4235] border border-[#F5EFE0]/15 text-[#F5EFE0] text-xs sm:text-sm font-medium cursor-pointer"
            >
              Dưới đáy chồng bài
            </button>
          </div>
        </div>
      )}

      {/* Game Over Banner */}
      {game.phase === 'GAME_OVER' && (
        <div className="bg-[#18231C] border border-[#E5A93B] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#E5B85C]">
              {game.winnerId === 0
                ? 'Chúc Mừng! Bạn Là Người Chiến Thắng!'
                : `${game.players[game.winnerId ?? 0].name} Đã Thắng Ván Này!`}
            </h2>
            <p className="text-sm text-[#C7C0B0]">{game.lastLog}</p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold cursor-pointer"
          >
            Chơi Lại Ngay
          </button>
        </div>
      )}

      {/* Player Hand */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#F5EFE0]">
            Bài Trên Tay Bạn ({human.hand.length} lá)
          </h2>
          {!human.alive && (
            <span className="text-xs font-semibold text-[#EF4444]">
              Bạn đã bị nổ ở ván này — bấm Chơi Ván Mới để thử lại
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {human.hand.map((card) => {
            const meta = CARD_META[card.kind];
            const isCatPair =
              (card.kind === 'cat_melon' && melonCount >= 2) ||
              (card.kind === 'cat_taco' && tacoCount >= 2);
            const isPlayable =
              isMyTurn &&
              card.kind !== 'defuse' &&
              card.kind !== 'bomb' &&
              (card.kind !== 'cat_melon' && card.kind !== 'cat_taco' ? true : isCatPair);

            return (
              <button
                key={card.uid}
                type="button"
                disabled={!isPlayable}
                onClick={() => setGame((prev) => playCardForSeat(prev, 0, card.uid))}
                className={`text-left rounded-2xl p-4 border flex flex-col justify-between gap-3 transition-transform ${
                  isPlayable
                    ? 'bg-[#18231C] border-[#F5EFE0]/20 hover:border-[#E5A93B] hover:-translate-y-1 cursor-pointer'
                    : 'bg-[#121915] border-[#F5EFE0]/10 opacity-65 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: meta.accent }}>{renderCardIcon(card.kind)}</span>
                  <span className="text-xs font-semibold text-[#E8E2D4]">
                    {card.kind === 'defuse'
                      ? 'Tự động dùng'
                      : isPlayable
                      ? isCatPair
                        ? 'Đánh 2 lá'
                        : 'Đánh lá'
                      : 'Cần 2 lá'}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="font-display text-lg font-bold text-[#F5EFE0]">{card.label}</div>
                  <p className="text-xs text-[#ABA494] leading-relaxed">{card.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
