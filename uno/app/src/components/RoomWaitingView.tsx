import React, { useState } from 'react';
import { Copy, Check, Bot, Play, ArrowLeft, X } from 'lucide-react';
import type { GameRules, GameState } from '../shared/unoTypes.ts';
import { TEAM_LABELS } from '../shared/unoTypes.ts';

interface RoomWaitingViewProps {
  state: GameState;
  localPlayerId: string;
  onAddAI: () => void;
  onRemovePlayer: (playerId: string) => void;
  onUpdateRules: (rules: GameRules) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  errorMsg: string | null;
}

export const RoomWaitingView: React.FC<RoomWaitingViewProps> = ({
  state,
  localPlayerId,
  onAddAI,
  onRemovePlayer,
  onUpdateRules,
  onStartGame,
  onLeaveRoom,
  errorMsg,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const localPlayer = state.players.find((p) => p.id === localPlayerId);
  const isHost = Boolean(localPlayer?.isHost);
  const canStart = state.rules.teamMode ? state.players.length === 4 : state.players.length >= 2;

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(state.roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const copyInviteLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', state.roomCode);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="min-h-screen uno-felt-table uno-wood-rim flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-between gap-4 border-b border-white/10">
        <button
          type="button"
          onClick={onLeaveRoom}
          className="min-h-10 px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Rời phòng</span>
        </button>

        <span className="font-display text-lg font-bold text-white">Phòng chờ trực tuyến</span>

        <div className="font-mono text-sm text-amber-300 tabular-nums">
          Mã: {state.roomCode}
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Room Share Card */}
        <section className="bg-slate-950/75 border border-white/12 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-300">Mã phòng của bạn</span>
            <div className="font-mono text-3xl sm:text-4xl font-bold tracking-[0.18em] text-amber-300 tabular-nums">
              {state.roomCode}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyRoomCode}
              className="min-h-11 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? 'Đã sao chép mã' : 'Sao chép mã'}</span>
            </button>
            <button
              type="button"
              onClick={copyInviteLink}
              className="min-h-11 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Đã sao chép link' : 'Sao chép link mời'}</span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div role="alert" className="px-4 py-3 rounded-xl bg-red-950/85 border border-red-400/40 text-red-100 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seats List */}
          <section className="lg:col-span-2 bg-slate-950/75 border border-white/12 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-white">
                Người chơi trên bàn ({state.players.length}/4)
              </h2>
              {isHost && state.players.length < 4 && (
                <button
                  type="button"
                  onClick={onAddAI}
                  className="min-h-10 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Bot className="w-4 h-4" />
                  <span>Thêm AI</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((slotIdx) => {
                const p = state.players[slotIdx];
                const slotTeam = state.rules.teamMode ? (slotIdx % 2 === 0 ? 'A' : 'B') : undefined;
                if (!p) {
                  return (
                    <div
                      key={slotIdx}
                      className="min-h-20 px-4 py-3 rounded-xl border border-dashed border-white/15 bg-slate-900/35 flex flex-col justify-center"
                    >
                      <span className="text-sm text-slate-400">Ghế {slotIdx + 1} · Đang chờ người chơi</span>
                      {slotTeam && (
                        <span className={`text-xs mt-0.5 ${slotTeam === 'A' ? 'text-red-300/75' : 'text-blue-300/75'}`}>
                          {TEAM_LABELS[slotTeam]}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <div
                    key={p.id}
                    className="min-h-20 px-4 py-3 rounded-xl border border-white/12 bg-slate-900/75 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        {p.name}
                        {p.id === localPlayerId ? ' (Bạn)' : ''}
                      </div>
                      <div className="text-xs text-slate-300/85 mt-0.5 flex items-center gap-1.5">
                        <span>{p.isAI ? 'Máy AI' : p.isHost ? 'Chủ phòng' : 'Người chơi'}</span>
                        {p.team && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className={p.team === 'A' ? 'text-red-300 font-medium' : 'text-blue-300 font-medium'}>
                              {TEAM_LABELS[p.team]}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {isHost && p.id !== localPlayerId && (
                      <button
                        type="button"
                        onClick={() => onRemovePlayer(p.id)}
                        className="min-w-9 min-h-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer"
                        aria-label={`Xóa ${p.name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Rules Summary / Host Controls */}
          <section className="bg-slate-950/75 border border-white/12 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-white">Luật bàn đấu</h2>
              <div className="space-y-2 text-sm">
                {[
                  { key: 'teamMode' as const, label: 'Đấu Đội 2v2 (4 người)' },
                  { key: 'sequenceRule' as const, label: 'Luật Sequence & Thông báo đội' },
                  { key: 'stacking' as const, label: 'Cộng dồn +2 / +4' },
                  { key: 'drawUntilPlayable' as const, label: 'Rút tới khi đánh được' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    disabled={!isHost}
                    onClick={() => onUpdateRules({ ...state.rules, [item.key]: !state.rules[item.key] })}
                    className={`w-full min-h-10 px-3 py-2 rounded-lg border flex items-center justify-between text-left transition-colors ${
                      isHost ? 'cursor-pointer hover:border-white/25' : 'cursor-default opacity-85'
                    } ${
                      state.rules[item.key]
                        ? 'bg-emerald-900/45 border-emerald-400/50 text-white'
                        : 'bg-slate-900/60 border-white/10 text-slate-300'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-medium">{item.label}</span>
                    <span className="font-mono text-xs">{state.rules[item.key] ? 'BẬT' : 'TẮT'}</span>
                  </button>
                ))}
              </div>
            </div>

            {isHost ? (
              <div className="space-y-2">
                {!canStart && (
                  <p className="text-xs text-amber-300">
                    {state.rules.teamMode
                      ? 'Chế độ Đấu Đội 2v2 cần đủ 4 người (hoặc bấm Thêm AI).'
                      : 'Cần ít nhất 2 người chơi để bắt đầu.'}
                  </p>
                )}
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={onStartGame}
                  className="w-full min-h-12 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-slate-950 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Chia bài &amp; Bắt đầu</span>
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-300 text-center py-2">
                Đang chờ chủ phòng bắt đầu ván đấu...
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
