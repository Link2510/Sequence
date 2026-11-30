import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  RotateCw,
  RotateCcw,
  Volume2,
  VolumeX,
  BookOpen,
  LogOut,
  AlertTriangle,
  Sparkles,
  Trophy,
  BellRing,
  History,
  X,
} from 'lucide-react';
import type { ActionLogEntry, ActiveColor, GameState, Player, UnoCard as UnoCardType } from '../shared/unoTypes.ts';
import { COLOR_LABELS, TEAM_LABELS } from '../shared/unoTypes.ts';
import { isCardPlayable } from '../shared/unoEngine.ts';
import { UnoCard } from './UnoCard.tsx';
import { soundFx } from '../utils/soundFx.ts';

interface GameTableViewProps {
  state: GameState;
  localPlayerId: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onPlayCard: (cardId: string, chosenColor?: ActiveColor) => void;
  onDrawCard: () => void;
  onPassTurn: () => void;
  onCallUno: () => void;
  onCatchUno: (targetPlayerId: string) => void;
  onNewRound: () => void;
  onLeave: () => void;
  errorMsg: string | null;
}

const COLOR_BADGE_STYLE: Record<ActiveColor, { dot: string; border: string; text: string }> = {
  red: { dot: 'bg-[#DC2626]', border: 'border-red-400/50', text: 'text-red-200' },
  yellow: { dot: 'bg-[#EAB308]', border: 'border-yellow-400/50', text: 'text-yellow-200' },
  green: { dot: 'bg-[#16A34A]', border: 'border-emerald-400/50', text: 'text-emerald-200' },
  blue: { dot: 'bg-[#2563EB]', border: 'border-blue-400/50', text: 'text-blue-200' },
};

const LOG_KIND_STYLE: Record<ActionLogEntry['kind'], { label: string; cls: string }> = {
  play: { label: 'Đánh', cls: 'text-slate-100' },
  draw: { label: 'Rút', cls: 'text-slate-300' },
  pass: { label: 'Qua lượt', cls: 'text-slate-300' },
  uno: { label: 'UNO!', cls: 'text-amber-300 font-semibold' },
  penalty: { label: 'Phạt / Chặn', cls: 'text-red-300' },
  sequence: { label: 'Sequence', cls: 'text-emerald-300 font-semibold' },
  system: { label: 'Ván đấu', cls: 'text-sky-200' },
};

function HistoryFeed({ entries }: { entries: ActionLogEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-xs text-slate-400 py-6 text-center">
        Chưa có nước đi nào trong ván này.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-white/8">
      {entries.map((entry, idx) => {
        const meta = LOG_KIND_STYLE[entry.kind];
        return (
          <li
            key={entry.id}
            className={`py-2.5 px-1 text-xs leading-relaxed ${idx === 0 ? 'bg-white/[0.04] rounded-lg px-2' : ''}`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-0.5">
              <span className="font-medium text-slate-300/85">
                {meta.label}
                {entry.team && (
                  <span className={entry.team === 'A' ? 'text-red-300 ml-1' : 'text-blue-300 ml-1'}>
                    · {TEAM_LABELS[entry.team]}
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums">
                V{entry.roundNumber}·L{entry.turnNumber}
              </span>
            </div>
            <p className={meta.cls}>{entry.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

function OpponentSeat({
  player,
  isCurrentTurn,
  isCatchable,
  onCatchUno,
  compact = false,
}: {
  player: Player;
  isCurrentTurn: boolean;
  isCatchable: boolean;
  onCatchUno: () => void;
  compact?: boolean;
}) {
  const fanCount = Math.min(player.cardCount, 5);

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${
        isCurrentTurn
          ? 'bg-slate-950/90 border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.22)]'
          : 'bg-slate-950/65 border-white/12'
      } ${compact ? 'px-3 py-2.5 min-w-[140px]' : 'px-4 py-3 min-w-[180px] max-w-[230px]'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-sm text-white truncate">{player.name}</div>
          <div className="text-xs text-slate-300/80 flex items-center gap-1.5 mt-0.5">
            {player.team && (
              <>
                <span className={player.team === 'A' ? 'text-red-300 font-medium' : 'text-blue-300 font-medium'}>
                  {TEAM_LABELS[player.team]}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono tabular-nums">{player.cardCount} lá</span>
            {!player.connected && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">Mất kết nối</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center -space-x-6 shrink-0 pt-0.5" aria-hidden="true">
          {Array.from({ length: fanCount }).map((_, i) => (
            <UnoCard key={i} faceDown size="xs" />
          ))}
        </div>
      </div>

      {isCurrentTurn && (
        <div className="mt-2 text-xs font-semibold text-amber-300">
          Đang tới lượt...
        </div>
      )}

      {player.calledUno && player.cardCount === 1 && (
        <div className="mt-2 text-xs font-display font-extrabold text-emerald-300 tracking-wide">
          ĐÃ HÔ UNO!
        </div>
      )}

      {isCatchable && (
        <button
          type="button"
          onClick={onCatchUno}
          className="mt-2.5 w-full min-h-9 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Bắt UNO! (+2 lá)</span>
        </button>
      )}
    </div>
  );
}

export const GameTableView: React.FC<GameTableViewProps> = ({
  state,
  localPlayerId,
  soundEnabled,
  onToggleSound,
  onOpenRules,
  onPlayCard,
  onDrawCard,
  onPassTurn,
  onCallUno,
  onCatchUno,
  onNewRound,
  onLeave,
  errorMsg,
}) => {
  const [pendingWildCard, setPendingWildCard] = useState<UnoCardType | null>(null);
  const [activeSequenceBanner, setActiveSequenceBanner] = useState<GameState['lastSequenceEvent']>(null);
  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState<boolean>(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState<boolean>(false);

  const prevTurnRef = useRef<boolean>(false);
  const prevRoundRef = useRef<number>(state.roundNumber);
  const prevSequenceIdRef = useRef<string | null>(null);
  const prevPhaseRef = useRef<GameState['phase']>(state.phase);

  const localIdx = Math.max(
    0,
    state.players.findIndex((p) => p.id === localPlayerId)
  );
  const localPlayer = state.players[localIdx];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isMyTurn = state.phase === 'PLAYING' && currentPlayer?.id === localPlayerId;
  const localHand = localPlayer?.hand ?? [];

  // Order opponents clockwise relative to local player at bottom
  const totalPlayers = state.players.length;
  const opponents: Player[] = [];
  for (let offset = 1; offset < totalPlayers; offset++) {
    opponents.push(state.players[(localIdx + offset) % totalPlayers]);
  }

  let leftOpponent: Player | undefined;
  let topOpponent: Player | undefined;
  let rightOpponent: Player | undefined;

  if (opponents.length === 1) {
    topOpponent = opponents[0];
  } else if (opponents.length === 2) {
    leftOpponent = opponents[0];
    rightOpponent = opponents[1];
  } else if (opponents.length >= 3) {
    leftOpponent = opponents[0];
    topOpponent = opponents[1];
    rightOpponent = opponents[2];
  }

  // Turn Notification Audio + Browser Tab Title
  useEffect(() => {
    if (isMyTurn && (!prevTurnRef.current || prevRoundRef.current !== state.roundNumber)) {
      soundFx.playTurnChime();
    }
    prevTurnRef.current = isMyTurn;
    prevRoundRef.current = state.roundNumber;

    if (isMyTurn) {
      document.title = 'ĐẾN LƯỢT BẠN! — UNO Tabletop';
    } else {
      document.title = 'UNO Tabletop — Chơi UNO Chuẩn Luật Ngoài Đời';
    }

    return () => {
      document.title = 'UNO Tabletop — Chơi UNO Chuẩn Luật Ngoài Đời';
    };
  }, [isMyTurn, state.roundNumber]);

  // Sequence Notification Banner + Sound
  useEffect(() => {
    const seq = state.lastSequenceEvent;
    if (!seq) {
      setActiveSequenceBanner(null);
      return;
    }
    if (seq.id !== prevSequenceIdRef.current) {
      prevSequenceIdRef.current = seq.id;
      setActiveSequenceBanner(seq);
      soundFx.playSequenceFanfare();
      const t = setTimeout(() => {
        setActiveSequenceBanner((curr) => (curr?.id === seq.id ? null : curr));
      }, 4500);
      return () => clearTimeout(t);
    }
  }, [state.lastSequenceEvent]);

  // Victory sound
  useEffect(() => {
    if (state.phase === 'ROUND_OVER' && prevPhaseRef.current !== 'ROUND_OVER') {
      soundFx.playVictoryFanfare();
    }
    prevPhaseRef.current = state.phase;
  }, [state.phase]);

  const handleCardClick = (card: UnoCardType) => {
    if (!isMyTurn) return;
    const playable = isCardPlayable(
      card,
      state.topCard,
      state.activeColor,
      state.pendingDrawCount,
      state.rules,
      state.drawnPlayableCardId
    );
    if (!playable) return;

    if (card.color === 'wild') {
      setPendingWildCard(card);
    } else {
      soundFx.playCardSnap();
      onPlayCard(card.id);
    }
  };

  const handleDrawClick = () => {
    if (!isMyTurn || state.drawnPlayableCardId) return;
    soundFx.playDrawSound();
    onDrawCard();
  };

  const handleUnoClick = () => {
    soundFx.playUnoShout();
    onCallUno();
  };

  const activeColorStyle = COLOR_BADGE_STYLE[state.activeColor];
  const canCallUno =
    state.phase === 'PLAYING' &&
    localPlayer &&
    localHand.length <= 2 &&
    !localPlayer.calledUno;

  const canPassAfterDraw = Boolean(isMyTurn && state.drawnPlayableCardId);
  const canDraw = Boolean(isMyTurn && !state.drawnPlayableCardId);

  const turnHintText = (() => {
    if (!isMyTurn) return `Đang chờ lượt của ${currentPlayer?.name ?? '...'}`;
    if (state.pendingDrawCount > 0) {
      return state.rules.stacking
        ? `Đang có phạt +${state.pendingDrawCount}! Hãy chồng bài hoặc bấm rút ${state.pendingDrawCount} lá.`
        : `Hãy bấm vào bộ bài để rút ${state.pendingDrawCount} lá.`;
    }
    if (state.drawnPlayableCardId) {
      return 'Bạn vừa rút được lá hợp lệ! Bấm lá đó để đánh hoặc bấm Qua lượt.';
    }
    return 'Chọn 1 lá bài hợp lệ để đánh, hoặc bấm bộ bài úp để rút 1 lá.';
  })();

  const winnerPlayer = state.winnerId ? state.players.find((p) => p.id === state.winnerId) : null;

  return (
    <div className="min-h-screen uno-felt-table uno-wood-rim flex flex-col justify-between relative overflow-hidden">
      {/* Compact Top HUD */}
      <header className="w-full px-4 sm:px-6 py-3 bg-slate-950/65 backdrop-blur-sm border-b border-white/10 flex flex-wrap items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-extrabold text-lg text-white whitespace-nowrap">UNO</span>
          <span className="text-white/25" aria-hidden="true">|</span>
          <div className="text-xs sm:text-sm text-slate-200 truncate">
            <span>{state.mode === 'online' ? `Phòng ${state.roomCode}` : 'Đấu với AI'}</span>
            <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Ván {state.roundNumber}</span>
            {state.rules.teamMode && (
              <>
                <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                <span className="text-slate-300">Đấu đội 2v2</span>
              </>
            )}
          </div>
        </div>

        {/* Live Team Sequence Scoreboard */}
        {state.rules.sequenceRule && (
          <div className="flex items-center gap-3 text-xs sm:text-sm font-medium bg-slate-900/80 border border-white/12 px-3.5 py-1.5 rounded-xl">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            {state.rules.teamMode ? (
              <div className="flex items-center gap-3 tabular-nums">
                <span className="text-red-300 font-semibold">
                  Đội Đỏ: <strong className="font-mono text-white">{state.teamSequences.A}</strong> Sequence
                </span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <span className="text-blue-300 font-semibold">
                  Đội Xanh: <strong className="font-mono text-white">{state.teamSequences.B}</strong> Sequence
                </span>
              </div>
            ) : (
              <span className="text-slate-200 tabular-nums">
                Sequence bàn: <strong className="font-mono text-amber-300">{state.soloSequenceCount}</strong>
              </span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth >= 1024) {
                setDesktopHistoryOpen((v) => !v);
              } else {
                setMobileHistoryOpen(true);
              }
            }}
            className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Lịch sử ({state.actionHistory.length})</span>
          </button>
          <button
            type="button"
            onClick={onOpenRules}
            className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Luật</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-200 hover:text-white hover:bg-red-500/25 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Thoát</span>
          </button>
        </div>
      </header>

      {/* Floating Notifications Layer (Turn Alert & Team Sequence Alert) */}
      <div className="pointer-events-none fixed top-16 inset-x-0 z-30 flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {isMyTurn && state.phase === 'PLAYING' && (
            <motion.div
              key="turn-alert"
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="status"
              aria-live="polite"
              className="bg-amber-400 text-slate-950 px-5 py-2 rounded-xl shadow-[0_10px_30px_rgba(251,191,36,0.4)] border border-amber-200 flex items-center gap-2.5"
            >
              <BellRing className="w-4 h-4 shrink-0" />
              <span className="font-display font-extrabold text-sm sm:text-base tracking-tight">
                ĐẾN LƯỢT BẠN!
              </span>
              <span className="hidden md:inline text-xs font-semibold text-slate-900/80">
                · {turnHintText}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeSequenceBanner && (
            <motion.div
              key={activeSequenceBanner.id}
              initial={{ opacity: 0, y: -14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className="bg-slate-950/95 text-white px-5 py-2.5 rounded-xl shadow-2xl border border-emerald-400/60 flex items-center gap-3 max-w-xl"
            >
              <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-xs sm:text-sm">
                <strong className="font-display text-emerald-300">
                  SEQUENCE! {activeSequenceBanner.teamLabel} đã được {activeSequenceBanner.count} Sequence
                </strong>
                <span className="text-slate-300 ml-1.5">· {activeSequenceBanner.reason}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {errorMsg && (
          <div className="bg-red-950/95 border border-red-400/50 text-red-100 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium shadow-xl">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Main Tabletop Area + Desktop History Rail */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex items-stretch gap-5 min-h-0">
        <main className="flex-1 min-w-0 flex flex-col justify-between gap-4">
        {/* Mobile Opponents Row */}
        <div className="flex lg:hidden items-stretch justify-center gap-2.5 overflow-x-auto pb-1 pt-8">
          {opponents.map((opp) => (
            <OpponentSeat
              key={opp.id}
              player={opp}
              compact
              isCurrentTurn={state.phase === 'PLAYING' && currentPlayer?.id === opp.id}
              isCatchable={state.unoCatchablePlayerId === opp.id}
              onCatchUno={() => onCatchUno(opp.id)}
            />
          ))}
        </div>

        {/* Desktop Top Opponent */}
        <div className="hidden lg:flex justify-center pt-6 min-h-[96px]">
          {topOpponent && (
            <OpponentSeat
              player={topOpponent}
              isCurrentTurn={state.phase === 'PLAYING' && currentPlayer?.id === topOpponent.id}
              isCatchable={state.unoCatchablePlayerId === topOpponent.id}
              onCatchUno={() => onCatchUno(topOpponent.id)}
            />
          )}
        </div>

        {/* Middle Row: Left Opponent — Center Piles — Right Opponent */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[230px_1fr_230px] items-center gap-4 my-auto">
          {/* Desktop Left Opponent */}
          <div className="hidden lg:flex justify-start">
            {leftOpponent && (
              <OpponentSeat
                player={leftOpponent}
                isCurrentTurn={state.phase === 'PLAYING' && currentPlayer?.id === leftOpponent.id}
                isCatchable={state.unoCatchablePlayerId === leftOpponent.id}
                onCatchUno={() => onCatchUno(leftOpponent.id)}
              />
            )}
          </div>

          {/* Center Battle Zone */}
          <div className="flex flex-col items-center justify-center gap-4 py-2">
            {/* Active Color + Direction Status Strip */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm bg-slate-950/60 border border-white/12 px-4 py-2 rounded-xl">
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full ${activeColorStyle.dot} ring-2 ring-white/40`} aria-hidden="true" />
                <span className={`font-semibold ${activeColorStyle.text}`}>
                  Màu hiện tại: {COLOR_LABELS[state.activeColor]}
                </span>
              </div>
              <span className="text-white/25" aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5 text-slate-200">
                {state.direction === 1 ? (
                  <RotateCw className="w-4 h-4 text-amber-300" />
                ) : (
                  <RotateCcw className="w-4 h-4 text-amber-300" />
                )}
                <span>{state.direction === 1 ? 'Thuận chiều' : 'Ngược chiều'}</span>
              </div>
              {state.pendingDrawCount > 0 && (
                <>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="font-mono font-bold text-red-300">
                    Phạt chồng: +{state.pendingDrawCount} lá
                  </span>
                </>
              )}
            </div>

            {/* Draw Pile + Discard Pile */}
            <div className="flex items-center justify-center gap-6 sm:gap-10">
              {/* Draw Pile */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <UnoCard
                    faceDown
                    size="lg"
                    highlighted={canDraw}
                    onClick={canDraw ? handleDrawClick : undefined}
                  />
                  {state.pendingDrawCount > 0 && canDraw && (
                    <span className="pointer-events-none absolute -top-2 -right-2 px-2 py-0.5 rounded-lg bg-red-600 text-white font-mono text-xs font-bold shadow-lg border border-white/30">
                      +{state.pendingDrawCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-slate-200/85 font-mono tabular-nums">
                  {canDraw
                    ? state.pendingDrawCount > 0
                      ? `Bấm rút +${state.pendingDrawCount}`
                      : `Rút bài (${state.drawPileCount})`
                    : `Bộ bài (${state.drawPileCount})`}
                </span>
              </div>

              {/* Discard Pile */}
              <div className="flex flex-col items-center gap-2">
                <motion.div
                  key={state.topCard?.id ?? 'empty'}
                  initial={{ scale: 0.92, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="-rotate-3"
                >
                  {state.topCard && <UnoCard card={state.topCard} size="lg" />}
                </motion.div>
                <span className="text-xs font-medium text-slate-200/85">Lá trên bàn</span>
              </div>
            </div>

            {/* Latest Action + Quick Mobile History Trigger */}
            <div className="flex flex-col items-center gap-2 max-w-md w-full">
              <p className="text-xs sm:text-sm text-center text-slate-100/90 bg-slate-950/55 border border-white/12 px-4 py-2 rounded-xl w-full">
                {state.lastActionText}
              </p>

              {state.actionHistory.length > 1 && (
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(true)}
                  className="lg:hidden w-full text-left bg-slate-950/45 hover:bg-slate-950/65 border border-white/10 px-3.5 py-2 rounded-xl text-[11px] text-slate-300 space-y-1 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-slate-400 font-medium">
                    <span>Diễn biến gần nhất</span>
                    <span className="text-amber-300">Xem tất cả ({state.actionHistory.length})</span>
                  </div>
                  {state.actionHistory.slice(1, 3).map((item) => (
                    <div key={item.id} className="truncate">
                      <span className="font-mono text-slate-500 mr-1.5">L{item.turnNumber}</span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </button>
              )}
            </div>
          </div>

          {/* Desktop Right Opponent */}
          <div className="hidden lg:flex justify-end">
            {rightOpponent && (
              <OpponentSeat
                player={rightOpponent}
                isCurrentTurn={state.phase === 'PLAYING' && currentPlayer?.id === rightOpponent.id}
                isCatchable={state.unoCatchablePlayerId === rightOpponent.id}
                onCatchUno={() => onCatchUno(rightOpponent.id)}
              />
            )}
          </div>
        </div>

        {/* Bottom Player Area */}
        <section
          className={`rounded-2xl border p-4 sm:p-5 transition-all duration-200 ${
            isMyTurn
              ? 'bg-slate-950/85 border-amber-400/75 shadow-[0_0_32px_rgba(251,191,36,0.2)]'
              : 'bg-slate-950/65 border-white/12'
          }`}
        >
          {/* Player Controls Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display font-bold text-base sm:text-lg text-white">
                {localPlayer?.name ?? 'Bạn'}
              </span>
              {localPlayer?.team && (
                <>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span
                    className={`text-xs sm:text-sm font-semibold ${
                      localPlayer.team === 'A' ? 'text-red-300' : 'text-blue-300'
                    }`}
                  >
                    {TEAM_LABELS[localPlayer.team]}
                  </span>
                </>
              )}
              <span className="text-white/25" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-300">
                {localHand.length} lá · {localPlayer?.score ?? 0} điểm
              </span>
              {localPlayer?.calledUno && localHand.length <= 2 && (
                <>
                  <span className="text-white/25" aria-hidden="true">·</span>
                  <span className="text-xs font-display font-extrabold text-emerald-300">ĐÃ HÔ UNO!</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {canPassAfterDraw && (
                <button
                  type="button"
                  onClick={onPassTurn}
                  className="min-h-10 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Qua lượt (Giữ bài)
                </button>
              )}

              <button
                type="button"
                disabled={!canCallUno}
                onClick={handleUnoClick}
                className={`min-h-10 px-4 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm tracking-wide transition-all whitespace-nowrap ${
                  canCallUno
                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.55)] cursor-pointer ring-2 ring-amber-300'
                    : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                }`}
              >
                HÔ UNO!
              </button>
            </div>
          </div>

          {/* Turn Hint on Mobile */}
          <p className="text-xs text-slate-300 mb-3 md:hidden">{turnHintText}</p>

          {/* Hand Tray */}
          <div className="flex items-center justify-start sm:justify-center overflow-x-auto pt-4 pb-2 px-1">
            <div className="flex items-center -space-x-3 sm:-space-x-2 hover:space-x-0.5 transition-all duration-150">
              {localHand.map((card) => {
                const playable =
                  isMyTurn &&
                  isCardPlayable(
                    card,
                    state.topCard,
                    state.activeColor,
                    state.pendingDrawCount,
                    state.rules,
                    state.drawnPlayableCardId
                  );
                const dimmed = isMyTurn && !playable;
                const isDrawnPlayable = isMyTurn && state.drawnPlayableCardId === card.id;

                return (
                  <div key={card.id} className="shrink-0">
                    <UnoCard
                      card={card}
                      size="md"
                      playable={playable}
                      dimmed={dimmed}
                      highlighted={isDrawnPlayable}
                      onClick={() => handleCardClick(card)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Desktop Right-Hand Move History Rail */}
      {desktopHistoryOpen && (
        <aside
          aria-label="Lịch sử nước đi"
          className="hidden lg:flex flex-col w-72 xl:w-80 shrink-0 bg-slate-950/70 border border-white/12 rounded-2xl overflow-hidden max-h-[370px]"
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-amber-300" />
              <h2 className="font-display text-sm font-bold text-white">Lịch sử nước đi</h2>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {state.actionHistory.length} lượt
            </span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2 thin-scroll">
            <HistoryFeed entries={state.actionHistory} />
          </div>
        </aside>
      )}
      </div>

      {/* Mobile / Tablet Move History Modal */}
      {mobileHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-history-title"
        >
          <div className="w-full sm:max-w-md max-h-[78vh] flex flex-col bg-slate-900 border border-white/15 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-amber-300" />
                <h2 id="mobile-history-title" className="font-display text-base font-bold text-white">
                  Lịch sử nước đi ({state.actionHistory.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Đóng lịch sử"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2 thin-scroll">
              <HistoryFeed entries={state.actionHistory} />
            </div>
          </div>
        </div>
      )}

      {/* Wild Color Picker Modal */}
      {pendingWildCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wild-color-title"
        >
          <div className="w-full max-w-sm bg-slate-900 border border-white/15 rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="text-center space-y-1">
              <h2 id="wild-color-title" className="font-display text-xl font-bold text-white">
                Chọn màu muốn đổi
              </h2>
              <p className="text-xs text-slate-300">
                {pendingWildCard.value === 'wild4'
                  ? 'Đổi màu +4: người kế tiếp phải rút 4 lá'
                  : 'Lá Đổi màu: chọn màu tiếp theo cho bàn đấu'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { color: 'red', label: 'Đỏ', cls: 'bg-[#DC2626] hover:bg-red-500 text-white' },
                  { color: 'yellow', label: 'Vàng', cls: 'bg-[#EAB308] hover:bg-yellow-400 text-slate-950' },
                  { color: 'green', label: 'Xanh lá', cls: 'bg-[#16A34A] hover:bg-green-500 text-white' },
                  { color: 'blue', label: 'Xanh dương', cls: 'bg-[#2563EB] hover:bg-blue-500 text-white' },
                ] as const
              ).map((item) => (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => {
                    const cardId = pendingWildCard.id;
                    setPendingWildCard(null);
                    soundFx.playCardSnap();
                    onPlayCard(cardId, item.color);
                  }}
                  className={`min-h-14 rounded-xl font-display font-bold text-base shadow-md transition-transform hover:scale-[1.02] cursor-pointer ${item.cls}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPendingWildCard(null)}
              className="w-full min-h-10 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Round Over / Victory Modal */}
      {state.phase === 'ROUND_OVER' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="round-over-title"
        >
          <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-2xl p-6 shadow-2xl space-y-5 text-white">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 text-amber-300 mx-auto flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
              <h2 id="round-over-title" className="font-display text-2xl font-extrabold">
                {winnerPlayer?.id === localPlayerId
                  ? 'Bạn đã chiến thắng!'
                  : `${winnerPlayer?.name ?? 'Người chơi'} thắng Ván ${state.roundNumber}!`}
              </h2>
              {state.rules.teamMode && state.winnerTeam && (
                <p className="text-sm font-semibold text-emerald-300">
                  {TEAM_LABELS[state.winnerTeam]} giành chiến thắng ván này
                </p>
              )}
            </div>

            {state.rules.sequenceRule && (
              <div className="px-4 py-3 rounded-xl bg-slate-950/70 border border-white/10 text-sm flex items-center justify-around tabular-nums">
                {state.rules.teamMode ? (
                  <>
                    <div className="text-center">
                      <div className="text-xs text-red-300">Đội Đỏ</div>
                      <div className="font-mono font-bold text-lg">{state.teamSequences.A} Sequence</div>
                    </div>
                    <div className="h-8 w-px bg-white/10" aria-hidden="true" />
                    <div className="text-center">
                      <div className="text-xs text-blue-300">Đội Xanh</div>
                      <div className="font-mono font-bold text-lg">{state.teamSequences.B} Sequence</div>
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <div className="text-xs text-slate-300">Tổng Sequence bàn</div>
                    <div className="font-mono font-bold text-lg text-amber-300">{state.soloSequenceCount} Sequence</div>
                  </div>
                )}
              </div>
            )}

            <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-slate-950/50">
              {state.players.map((p) => (
                <div key={p.id} className="px-4 py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-white">{p.name}</span>
                    {p.team && (
                      <span className={`ml-2 text-xs ${p.team === 'A' ? 'text-red-300' : 'text-blue-300'}`}>
                        · {TEAM_LABELS[p.team]}
                      </span>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-slate-200">
                    {p.cardCount} lá còn · <strong className="text-amber-300">{p.score}đ</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              {(state.mode === 'ai' || localPlayer?.isHost) ? (
                <button
                  type="button"
                  onClick={onNewRound}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  Chơi ván mới
                </button>
              ) : (
                <div className="flex-1 text-center text-xs text-slate-300 py-3">
                  Đang chờ chủ phòng bắt đầu ván mới...
                </div>
              )}
              <button
                type="button"
                onClick={onLeave}
                className="min-h-11 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Về sảnh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
