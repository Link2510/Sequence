import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, Flame, RotateCcw, Shield, Shuffle, SkipForward, Zap } from 'lucide-react';

type CardType =
  | 'MEO_NO'
  | 'GO_BOM'
  | 'BO_LUOT'
  | 'TAN_CONG'
  | 'XAO_BAI'
  | 'TIEN_TRI'
  | 'CUOP_BAI'
  | 'MEO_THUONG';

interface GameCard {
  uid: string;
  type: CardType;
  label: string;
  hint: string;
  accent: string;
}

interface PlayerState {
  id: 'you' | 'bot1' | 'bot2';
  name: string;
  isBot: boolean;
  alive: boolean;
  hand: GameCard[];
}

type MatchPhase = 'TITLE_MENU' | 'PLAYING' | 'DEFUSE_PLACEMENT' | 'GAME_OVER';

const CARD_META: Record<CardType, { label: string; hint: string; accent: string }> = {
  MEO_NO: {
    label: 'Mèo Nổ!',
    hint: 'Phát nổ nếu không có Gỡ Bom',
    accent: '#EF4444',
  },
  GO_BOM: {
    label: 'Gỡ Bom',
    hint: 'Vô hiệu hóa Mèo Nổ và đặt lại vào bộ bài',
    accent: '#10B981',
  },
  BO_LUOT: {
    label: 'Bỏ Lượt',
    hint: 'Kết thúc lượt ngay không cần rút bài',
    accent: '#38BDF8',
  },
  TAN_CONG: {
    label: 'Tấn Công',
    hint: 'Không cần rút và ép người kế rút 2 lượt',
    accent: '#F59E0B',
  },
  XAO_BAI: {
    label: 'Xáo Bài',
    hint: 'Trộn ngẫu nhiên chồng bài rút',
    accent: '#A78BFA',
  },
  TIEN_TRI: {
    label: 'Tiên Tri',
    hint: 'Xem bí mật 3 lá trên cùng chồng bài',
    accent: '#E5A93B',
  },
  CUOP_BAI: {
    label: 'Cướp Bài',
    hint: 'Lấy ngẫu nhiên 1 lá từ đối thủ còn sống',
    accent: '#EC4899',
  },
  MEO_THUONG: {
    label: 'Mèo Dưa Hấu',
    hint: 'Giữ trên tay làm mồi nhử hoặc phòng thủ cướp bài',
    accent: '#94A3B8',
  },
};

function createCard(type: CardType, index: number): GameCard {
  const meta = CARD_META[type];
  return {
    uid: `${type}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    ...meta,
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildInitialGame() {
  const basePool: CardType[] = [
    'BO_LUOT', 'BO_LUOT', 'BO_LUOT', 'BO_LUOT',
    'TAN_CONG', 'TAN_CONG', 'TAN_CONG',
    'XAO_BAI', 'XAO_BAI', 'XAO_BAI',
    'TIEN_TRI', 'TIEN_TRI', 'TIEN_TRI', 'TIEN_TRI',
    'CUOP_BAI', 'CUOP_BAI', 'CUOP_BAI',
    'MEO_THUONG', 'MEO_THUONG', 'MEO_THUONG', 'MEO_THUONG', 'MEO_THUONG',
    'GO_BOM', 'GO_BOM',
  ];

  const shuffledBase = shuffleArray(basePool.map((type, idx) => createCard(type, idx)));

  const dealHand = (start: number): GameCard[] => [
    createCard('GO_BOM', 100 + start),
    ...shuffledBase.slice(start * 4, start * 4 + 4),
  ];

  const players: PlayerState[] = [
    { id: 'you', name: 'Bạn', isBot: false, alive: true, hand: dealHand(0) },
    { id: 'bot1', name: 'Bot Bông', isBot: true, alive: true, hand: dealHand(1) },
    { id: 'bot2', name: 'Bot Mướp', isBot: true, alive: true, hand: dealHand(2) },
  ];

  const remaining = shuffledBase.slice(12);
  const deck = shuffleArray([
    ...remaining,
    createCard('MEO_NO', 901),
    createCard('MEO_NO', 902),
  ]);

  return { players, deck };
}

interface ExplodingKittensGameProps {
  onLeave: () => void;
}

export const ExplodingKittensGame: React.FC<ExplodingKittensGameProps> = ({ onLeave }) => {
  const [phase, setPhase] = useState<MatchPhase>('TITLE_MENU');
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [deck, setDeck] = useState<GameCard[]>([]);
  const [discardPile, setDiscardPile] = useState<GameCard[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [drawsRemaining, setDrawsRemaining] = useState(1);
  const [peekCards, setPeekCards] = useState<GameCard[] | null>(null);
  const [pendingKitten, setPendingKitten] = useState<GameCard | null>(null);
  const [actionLog, setActionLog] = useState<string>('Nhấn Bắt đầu để chia bài cho bàn 3 người.');
  const botTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
      }
    };
  }, []);

  const startMatch = () => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
    }
    const init = buildInitialGame();
    setPlayers(init.players);
    setDeck(init.deck);
    setDiscardPile([]);
    setTurnIndex(0);
    setDrawsRemaining(1);
    setPeekCards(null);
    setPendingKitten(null);
    setActionLog('Ván đấu bắt đầu! Mỗi người có 1 lá Gỡ Bom và 4 lá hành động. Lượt của Bạn.');
    setPhase('PLAYING');
  };

  const getNextAliveIndex = (currentIdx: number, roster: PlayerState[]) => {
    for (let step = 1; step <= roster.length; step++) {
      const candidate = (currentIdx + step) % roster.length;
      if (roster[candidate]?.alive) return candidate;
    }
    return currentIdx;
  };

  const checkWinner = (roster: PlayerState[]) => {
    const alive = roster.filter((p) => p.alive);
    if (alive.length <= 1) {
      setPhase('GAME_OVER');
      if (alive[0]?.id === 'you') {
        setActionLog('Chúc mừng! Bạn là người sống sót cuối cùng trên bàn Mèo Nổ.');
      } else {
        setActionLog(`${alive[0]?.name ?? 'Đối thủ'} đã trụ lại cuối cùng và thắng ván đấu.`);
      }
      return true;
    }
    return false;
  };

  const advanceTurn = (
    roster: PlayerState[],
    currentIdx: number,
    nextDraws = 1,
  ) => {
    if (checkWinner(roster)) return;
    const nextIdx = getNextAliveIndex(currentIdx, roster);
    setTurnIndex(nextIdx);
    setDrawsRemaining(nextDraws);
  };

  const handleDrawCard = (actorIndex: number, currentPlayers = players, currentDeck = deck) => {
    if (currentDeck.length === 0) {
      setPhase('GAME_OVER');
      setActionLog('Chồng bài đã hết — ván đấu kết thúc hòa.');
      return;
    }

    const drawn = currentDeck[0];
    const nextDeck = currentDeck.slice(1);
    const actor = currentPlayers[actorIndex];

    if (drawn.type === 'MEO_NO') {
      const defuseIdx = actor.hand.findIndex((c) => c.type === 'GO_BOM');
      if (defuseIdx >= 0) {
        const defuseCard = actor.hand[defuseIdx];
        const nextHand = actor.hand.filter((_, i) => i !== defuseIdx);
        const updatedPlayers = currentPlayers.map((p, i) =>
          i === actorIndex ? { ...p, hand: nextHand } : p,
        );
        setPlayers(updatedPlayers);
        setDiscardPile((prev) => [defuseCard, ...prev]);
        setDeck(nextDeck);

        if (!actor.isBot) {
          setPendingKitten(drawn);
          setPhase('DEFUSE_PLACEMENT');
          setActionLog('Bạn rút trúng Mèo Nổ nhưng đã dùng Gỡ Bom! Hãy chọn vị trí nhét lại Mèo Nổ.');
          return;
        }

        const insertAt = Math.floor(Math.random() * (nextDeck.length + 1));
        const deckWithKitten = [...nextDeck];
        deckWithKitten.splice(insertAt, 0, drawn);
        setDeck(deckWithKitten);
        setActionLog(`${actor.name} rút trúng Mèo Nổ, dùng Gỡ Bom và giấu lại vào chồng bài!`);
        if (drawsRemaining > 1) {
          setDrawsRemaining((d) => d - 1);
        } else {
          advanceTurn(updatedPlayers, actorIndex, 1);
        }
        return;
      }

      const updatedPlayers = currentPlayers.map((p, i) =>
        i === actorIndex ? { ...p, alive: false } : p,
      );
      setPlayers(updatedPlayers);
      setDeck(nextDeck);
      setDiscardPile((prev) => [drawn, ...prev]);
      setActionLog(`${actor.name} không có Gỡ Bom và đã phát nổ!`);
      advanceTurn(updatedPlayers, actorIndex, 1);
      return;
    }

    const updatedPlayers = currentPlayers.map((p, i) =>
      i === actorIndex ? { ...p, hand: [...p.hand, drawn] } : p,
    );
    setPlayers(updatedPlayers);
    setDeck(nextDeck);
    setActionLog(
      actor.isBot
        ? `${actor.name} rút 1 lá an toàn.`
        : `Bạn rút được lá "${drawn.label}" an toàn.`,
    );

    if (drawsRemaining > 1) {
      setDrawsRemaining((d) => d - 1);
    } else {
      advanceTurn(updatedPlayers, actorIndex, 1);
    }
  };

  const handlePlaceKitten = (position: 'top' | 'middle' | 'bottom') => {
    if (!pendingKitten) return;
    const nextDeck = [...deck];
    if (position === 'top') {
      nextDeck.unshift(pendingKitten);
    } else if (position === 'bottom') {
      nextDeck.push(pendingKitten);
    } else {
      const mid = Math.floor(nextDeck.length / 2);
      nextDeck.splice(mid, 0, pendingKitten);
    }
    setDeck(nextDeck);
    setPendingKitten(null);
    setPhase('PLAYING');
    setActionLog('Bạn đã giấu lại Mèo Nổ vào chồng bài.');
    if (drawsRemaining > 1) {
      setDrawsRemaining((d) => d - 1);
    } else {
      advanceTurn(players, 0, 1);
    }
  };

  const handlePlayCard = (card: GameCard) => {
    if (phase !== 'PLAYING' || turnIndex !== 0) return;
    const you = players[0];
    if (!you || !you.alive) return;
    if (card.type === 'GO_BOM' || card.type === 'MEO_THUONG') return;

    setPeekCards(null);
    const nextHand = you.hand.filter((c) => c.uid !== card.uid);
    let updatedPlayers = players.map((p, i) => (i === 0 ? { ...p, hand: nextHand } : p));
    setDiscardPile((prev) => [card, ...prev]);

    if (card.type === 'TIEN_TRI') {
      setPlayers(updatedPlayers);
      setPeekCards(deck.slice(0, 3));
      setActionLog('Bạn dùng Tiên Tri để soi 3 lá trên cùng chồng bài.');
      return;
    }

    if (card.type === 'XAO_BAI') {
      setPlayers(updatedPlayers);
      setDeck((prev) => shuffleArray(prev));
      setActionLog('Bạn đã Xáo Bài trộn ngẫu nhiên chồng bài rút.');
      return;
    }

    if (card.type === 'CUOP_BAI') {
      const targets = updatedPlayers.filter((p, idx) => idx !== 0 && p.alive && p.hand.length > 0);
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        const stolenIdx = Math.floor(Math.random() * target.hand.length);
        const stolen = target.hand[stolenIdx];
        updatedPlayers = updatedPlayers.map((p) => {
          if (p.id === target.id) {
            return { ...p, hand: p.hand.filter((_, i) => i !== stolenIdx) };
          }
          if (p.id === 'you') {
            return { ...p, hand: [...p.hand, stolen] };
          }
          return p;
        });
        setActionLog(`Bạn dùng Cướp Bài lấy được "${stolen.label}" từ ${target.name}.`);
      } else {
        setActionLog('Không có đối thủ nào còn bài để cướp.');
      }
      setPlayers(updatedPlayers);
      return;
    }

    if (card.type === 'BO_LUOT') {
      setPlayers(updatedPlayers);
      setActionLog('Bạn đánh Bỏ Lượt, thoát khỏi 1 lần rút bài.');
      if (drawsRemaining > 1) {
        setDrawsRemaining((d) => d - 1);
      } else {
        advanceTurn(updatedPlayers, 0, 1);
      }
      return;
    }

    if (card.type === 'TAN_CONG') {
      setPlayers(updatedPlayers);
      const nextDraws = drawsRemaining > 1 ? drawsRemaining + 2 : 2;
      setActionLog(`Bạn đánh Tấn Công! Người kế tiếp phải rút ${nextDraws} lượt.`);
      advanceTurn(updatedPlayers, 0, nextDraws);
    }
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const activePlayer = players[turnIndex];
    if (!activePlayer || !activePlayer.isBot || !activePlayer.alive) return;

    botTimerRef.current = window.setTimeout(() => {
      const skipIdx = activePlayer.hand.findIndex(
        (c) => c.type === 'BO_LUOT' || c.type === 'TAN_CONG',
      );
      if (skipIdx >= 0 && deck.length <= 8 && Math.random() < 0.5) {
        const played = activePlayer.hand[skipIdx];
        const nextHand = activePlayer.hand.filter((_, i) => i !== skipIdx);
        const updatedPlayers = players.map((p, i) =>
          i === turnIndex ? { ...p, hand: nextHand } : p,
        );
        setPlayers(updatedPlayers);
        setDiscardPile((prev) => [played, ...prev]);

        if (played.type === 'TAN_CONG') {
          const nextDraws = drawsRemaining > 1 ? drawsRemaining + 2 : 2;
          setActionLog(`${activePlayer.name} đánh Tấn Công! Người kế tiếp rút ${nextDraws} lượt.`);
          advanceTurn(updatedPlayers, turnIndex, nextDraws);
          return;
        }
        setActionLog(`${activePlayer.name} đánh Bỏ Lượt.`);
        if (drawsRemaining > 1) {
          setDrawsRemaining((d) => d - 1);
        } else {
          advanceTurn(updatedPlayers, turnIndex, 1);
        }
        return;
      }

      handleDrawCard(turnIndex);
    }, 700);

    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
      }
    };
  });

  if (phase === 'TITLE_MENU') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#E5B85C] hover:text-[#F5EFE0] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Sảnh BoardGameAce
        </button>

        <div className="mt-6 rounded-2xl border border-[#F5EFE0]/15 bg-[#151D18] p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-medium text-[#E5B85C]">
              Bàn Chơi Nhanh · 1 Người vs 2 Bot AI
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F5EFE0]">
              Mèo Nổ — Đấu Trí Né Bom
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#C7C0B0] leading-relaxed">
              Rút bài cuối lượt để đi tiếp, sử dụng Tiên Tri để soi 3 lá trên cùng, Xáo Bài khi
              nghi ngờ có Mèo Nổ hoặc tung Tấn Công đẩy lượt sang Bot Bông và Bot Mướp.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 border-y border-[#F5EFE0]/10 py-5 text-xs text-[#C7C0B0]">
            <div>
              <div className="font-semibold text-[#F5EFE0]">Gỡ Bom (Defuse)</div>
              <p className="mt-1">Cứu mạng 1 lần khi rút trúng Mèo Nổ và chọn vị trí giấu lại.</p>
            </div>
            <div>
              <div className="font-semibold text-[#F5EFE0]">Tấn Công &amp; Bỏ Lượt</div>
              <p className="mt-1">Thoát rút bài cuối lượt, Tấn Công ép người sau rút 2 lá.</p>
            </div>
            <div>
              <div className="font-semibold text-[#F5EFE0]">Tiên Tri &amp; Cướp Bài</div>
              <p className="mt-1">Xem trước 3 lá trên cùng hoặc rút trộm 1 lá từ đối thủ.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={startMatch}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors cursor-pointer"
          >
            <Flame className="w-4 h-4" />
            Bắt Đầu Ván Đấu Ngay
          </button>
        </div>
      </div>
    );
  }

  const you = players[0];
  const bots = players.slice(1);
  const isYourTurn = phase === 'PLAYING' && turnIndex === 0 && you?.alive;
  const topDiscard = discardPile[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5EFE0]/10 pb-4">
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#E5B85C] hover:text-[#F5EFE0] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Về Sảnh Chính
        </button>

        <div className="flex items-center gap-4 text-xs sm:text-sm">
          <span className="font-mono text-[#E5B85C] tabular-nums">
            Chồng bài: {deck.length} lá
          </span>
          <span aria-hidden="true" className="text-[#F5EFE0]/20">
            ·
          </span>
          <span className="font-semibold text-[#F5EFE0]">
            {phase === 'GAME_OVER'
              ? 'Kết thúc ván'
              : `Lượt: ${players[turnIndex]?.name ?? ''} (Rút ${drawsRemaining})`}
          </span>
        </div>

        <button
          type="button"
          onClick={startMatch}
          className="inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#F5EFE0]/15 bg-[#151D18] hover:border-[#E5A93B]/60 text-xs font-semibold text-[#F5EFE0] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Chơi Lại
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {bots.map((bot, idx) => {
          const botRealIdx = idx + 1;
          const isTurn = phase === 'PLAYING' && turnIndex === botRealIdx && bot.alive;
          return (
            <div
              key={bot.id}
              className={`rounded-xl border p-4 transition-colors ${
                !bot.alive
                  ? 'border-[#EF4444]/30 bg-[#1B1212] opacity-70'
                  : isTurn
                    ? 'border-[#E5A93B] bg-[#1A251E]'
                    : 'border-[#F5EFE0]/10 bg-[#151D18]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#F5EFE0]">{bot.name}</span>
                <span className="text-xs font-medium text-[#E5B85C]">
                  {!bot.alive ? 'Đã nổ' : isTurn ? 'Đang suy nghĩ...' : 'Đang chờ'}
                </span>
              </div>
              <div className="mt-2 font-mono text-xs text-[#ABA494] tabular-nums">
                {bot.alive ? `Còn ${bot.hand.length} lá trên tay` : 'Bị loại khỏi bàn'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#F5EFE0]/12 bg-[#131C17] p-6 space-y-5">
        <div className="text-center text-sm font-medium text-[#E5B85C]" role="status">
          {actionLog}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <button
            type="button"
            disabled={!isYourTurn}
            onClick={() => handleDrawCard(0)}
            className={`w-40 h-52 rounded-xl border-2 p-4 flex flex-col items-center justify-between text-center transition-transform ${
              isYourTurn
                ? 'border-[#E5A93B] bg-[#1C2A22] hover:-translate-y-1 cursor-pointer'
                : 'border-[#F5EFE0]/15 bg-[#151D18] opacity-60 cursor-not-allowed'
            }`}
          >
            <span className="text-xs font-semibold text-[#E5B85C]">CHỒNG BÀI RÚT</span>
            <div className="font-mono text-3xl font-bold text-[#F5EFE0] tabular-nums">
              {deck.length}
            </div>
            <span className="text-xs font-semibold text-[#F5EFE0]">
              {isYourTurn ? `Nhấn để rút (${drawsRemaining})` : 'Đợi lượt'}
            </span>
          </button>

          <div className="w-40 h-52 rounded-xl border border-[#F5EFE0]/15 bg-[#151D18] p-4 flex flex-col items-center justify-between text-center">
            <span className="text-xs font-medium text-[#ABA494]">BÀI ĐÃ ĐÁNH</span>
            {topDiscard ? (
              <>
                <span className="text-base font-bold" style={{ color: topDiscard.accent }}>
                  {topDiscard.label}
                </span>
                <span className="text-xs text-[#C7C0B0] leading-snug">{topDiscard.hint}</span>
              </>
            ) : (
              <span className="my-auto text-xs text-[#7A7567]">Chưa có lá nào</span>
            )}
          </div>
        </div>

        {peekCards && (
          <div className="rounded-xl border border-[#E5A93B]/40 bg-[#19231D] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E5B85C]">
                <Eye className="w-4 h-4" />
                <span>3 lá trên cùng chồng bài (từ trên xuống dưới)</span>
              </div>
              <button
                type="button"
                onClick={() => setPeekCards(null)}
                className="text-xs text-[#C7C0B0] hover:text-[#F5EFE0] cursor-pointer"
              >
                Ẩn
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {peekCards.map((c, i) => (
                <div
                  key={c.uid}
                  className="rounded-lg border border-[#F5EFE0]/15 bg-[#111713] p-3 text-center"
                >
                  <div className="font-mono text-[11px] text-[#ABA494]">Lá #{i + 1}</div>
                  <div className="mt-1 text-xs font-bold" style={{ color: c.accent }}>
                    {c.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === 'DEFUSE_PLACEMENT' && (
          <div className="rounded-xl border border-[#10B981]/50 bg-[#12261D] p-4 text-center space-y-3">
            <p className="text-sm font-semibold text-[#F5EFE0]">
              Chọn vị trí giấu lại lá Mèo Nổ vào chồng bài:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => handlePlaceKitten('top')}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#E5A93B] text-[#111713] text-xs font-bold cursor-pointer"
              >
                Đặt ngay trên cùng (bẫy người kế)
              </button>
              <button
                type="button"
                onClick={() => handlePlaceKitten('middle')}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#1E2B23] border border-[#F5EFE0]/20 text-[#F5EFE0] text-xs font-semibold cursor-pointer"
              >
                Giữa chồng bài
              </button>
              <button
                type="button"
                onClick={() => handlePlaceKitten('bottom')}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#1E2B23] border border-[#F5EFE0]/20 text-[#F5EFE0] text-xs font-semibold cursor-pointer"
              >
                Dưới đáy chồng bài
              </button>
            </div>
          </div>
        )}

        {phase === 'GAME_OVER' && (
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startMatch}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold cursor-pointer"
            >
              Chơi Lại Ván Mới
            </button>
            <button
              type="button"
              onClick={onLeave}
              className="min-h-[42px] px-5 py-2.5 rounded-xl border border-[#F5EFE0]/20 text-[#F5EFE0] text-sm font-semibold cursor-pointer"
            >
              Quay Lại Sảnh Chính
            </button>
          </div>
        )}
      </div>

      {you && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#ABA494]">
            <span className="font-semibold text-[#F5EFE0]">
              Bài trên tay Bạn ({you.hand.length} lá)
            </span>
            <span>
              {isYourTurn
                ? 'Chọn lá hành động để đánh hoặc nhấn Chồng Bài Rút để kết thúc lượt'
                : 'Đang chờ lượt đối thủ'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {you.hand.map((card) => {
              const playable =
                isYourTurn && card.type !== 'GO_BOM' && card.type !== 'MEO_THUONG';
              return (
                <button
                  key={card.uid}
                  type="button"
                  disabled={!playable}
                  onClick={() => handlePlayCard(card)}
                  className={`rounded-xl border p-3.5 text-left flex flex-col justify-between min-h-[120px] transition-transform ${
                    playable
                      ? 'border-[#F5EFE0]/20 bg-[#151D18] hover:border-[#E5A93B] hover:-translate-y-0.5 cursor-pointer'
                      : 'border-[#F5EFE0]/10 bg-[#121814] opacity-75 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: card.accent }}>
                      {card.label}
                    </span>
                    {card.type === 'GO_BOM' && (
                      <Shield className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
                    )}
                    {card.type === 'TAN_CONG' && (
                      <Zap className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                    )}
                    {card.type === 'BO_LUOT' && (
                      <SkipForward className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                    )}
                    {card.type === 'XAO_BAI' && (
                      <Shuffle className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" aria-hidden="true" />
                    )}
                    {card.type === 'TIEN_TRI' && (
                      <Eye className="w-3.5 h-3.5 text-[#E5A93B] shrink-0" aria-hidden="true" />
                    )}
                  </div>

                  <p className="mt-2 text-[11px] text-[#C7C0B0] leading-snug">{card.hint}</p>

                  <span className="mt-3 text-[11px] font-semibold text-[#E5B85C]">
                    {card.type === 'GO_BOM'
                      ? 'Tự động kích hoạt'
                      : card.type === 'MEO_THUONG'
                        ? 'Bài giữ tay'
                        : playable
                          ? 'Nhấn để đánh'
                          : 'Chờ lượt'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
