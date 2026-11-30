import React, { useState } from 'react';
import { BookOpen, Users, Cpu, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import type { GameRules } from '../shared/unoTypes.ts';

interface LobbyViewProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  rules: GameRules;
  onRulesChange: (rules: GameRules) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onStartAI: (playerCount: 2 | 3 | 4) => void;
  onCreateOnlineRoom: () => void;
  onJoinOnlineRoom: (roomCode: string) => void;
  publicRooms: { code: string; hostName: string; players: number; ts: number }[];
  errorMsg: string | null;
  connecting: boolean;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  playerName,
  onPlayerNameChange,
  rules,
  onRulesChange,
  soundEnabled,
  onToggleSound,
  onOpenRules,
  onStartAI,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  publicRooms,
  errorMsg,
  connecting,
}) => {
  const [aiPlayerCount, setAiPlayerCount] = useState<2 | 3 | 4>(4);
  const [joinCode, setJoinCode] = useState('');

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length >= 4) {
      onJoinOnlineRoom(cleaned);
    }
  };

  return (
    <div className="min-h-screen uno-felt-table uno-wood-rim flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-8 border-b border-white/10">
        <span className="font-display text-2xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
          UNO Tabletop
        </span>

        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-200/85">
          <button
            type="button"
            onClick={onOpenRules}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Luật chơi &amp; Sequence
          </button>
          <span className="text-white/25" aria-hidden="true">/</span>
          <span className="text-slate-300/80 whitespace-nowrap shrink-0">Bộ bài 108 lá chuẩn</span>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRules}
            className="sm:hidden min-h-10 px-3 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Luật
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="min-h-10 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8 lg:py-12 flex flex-col justify-center gap-8">
        {/* Hero Headline + Name Input */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white [text-wrap:balance]">
              Đánh UNO chuẩn luật ngoài đời cùng AI hoặc bạn bè
            </h1>
            <p className="text-slate-200/85 text-sm sm:text-base max-w-xl">
              Đồng bộ ván đấu tức thời, thông báo khi đến lượt và ghi nhận ngay số Sequence của từng đội.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="player-name-input" className="block text-xs font-semibold text-slate-200 mb-1.5">
              Tên hiển thị trên bàn
            </label>
            <input
              id="player-name-input"
              type="text"
              maxLength={20}
              value={playerName}
              onChange={(e) => onPlayerNameChange(e.target.value)}
              placeholder="Nhập tên của bạn..."
              className="w-full min-h-11 px-4 py-2.5 rounded-xl bg-slate-950/75 border border-white/15 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-red-950/85 border border-red-400/40 text-red-100 text-sm font-medium"
          >
            {errorMsg}
          </div>
        )}

        {/* Rule Configuration Strip */}
        <section className="bg-slate-950/65 border border-white/12 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
            <h2 className="font-display text-lg font-bold text-white">Cấu hình luật bàn đấu</h2>
            <p className="text-xs text-slate-300/80">
              {rules.teamMode ? 'Đấu Đội 2v2 (4 người)' : 'Đấu Đơn tự do'}
              {' · '}
              {rules.sequenceRule ? 'Có đếm Sequence' : 'Tắt Sequence'}
              {' · '}
              {rules.stacking ? 'Cộng dồn +2/+4' : 'Không cộng dồn'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
            <button
              type="button"
              onClick={() => onRulesChange({ ...rules, teamMode: !rules.teamMode })}
              className={`min-h-14 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                rules.teamMode
                  ? 'bg-emerald-900/55 border-emerald-400/60 text-white'
                  : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">Đấu Đội 2v2</span>
                <span className="font-mono text-xs">{rules.teamMode ? 'BẬT' : 'TẮT'}</span>
              </div>
              <p className="text-xs text-slate-300/80 mt-1">Đội Đỏ vs Đội Xanh (ghế chéo)</p>
            </button>

            <button
              type="button"
              onClick={() => onRulesChange({ ...rules, sequenceRule: !rules.sequenceRule })}
              className={`min-h-14 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                rules.sequenceRule
                  ? 'bg-emerald-900/55 border-emerald-400/60 text-white'
                  : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">Luật Sequence</span>
                <span className="font-mono text-xs">{rules.sequenceRule ? 'BẬT' : 'TẮT'}</span>
              </div>
              <p className="text-xs text-slate-300/80 mt-1">Thông báo &amp; đếm Sequence đội</p>
            </button>

            <button
              type="button"
              onClick={() => onRulesChange({ ...rules, stacking: !rules.stacking })}
              className={`min-h-14 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                rules.stacking
                  ? 'bg-emerald-900/55 border-emerald-400/60 text-white'
                  : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">Cộng dồn +2 / +4</span>
                <span className="font-mono text-xs">{rules.stacking ? 'BẬT' : 'TẮT'}</span>
              </div>
              <p className="text-xs text-slate-300/80 mt-1">Chồng +2 lên +2, +4 lên +4</p>
            </button>

            <button
              type="button"
              onClick={() => onRulesChange({ ...rules, drawUntilPlayable: !rules.drawUntilPlayable })}
              className={`min-h-14 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                rules.drawUntilPlayable
                  ? 'bg-emerald-900/55 border-emerald-400/60 text-white'
                  : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">Rút tới khi đánh được</span>
                <span className="font-mono text-xs">{rules.drawUntilPlayable ? 'BẬT' : 'TẮT'}</span>
              </div>
              <p className="text-xs text-slate-300/80 mt-1">Mặc định rút 1 lá chuẩn UNO</p>
            </button>
          </div>
        </section>

        {/* Two Mode Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Play with AI */}
          <section className="bg-slate-950/75 border border-white/12 rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Chơi với AI</h2>
                  <p className="text-xs text-slate-300/80">Vào bàn ngay lập tức · AI thông minh biết nối Sequence &amp; bắt UNO</p>
                </div>
              </div>

              {!rules.teamMode ? (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-slate-300">Số người chơi trên bàn</span>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900/90 rounded-xl border border-white/10">
                    {([2, 3, 4] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setAiPlayerCount(count)}
                        className={`min-h-10 px-3 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          aiPlayerCount === count
                            ? 'bg-white text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {count} người
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-4 py-3 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-200">
                  Bàn 4 người tự động chia: <strong className="text-red-300">Đội Đỏ</strong> (Bạn + Bot Minh) đấu với{' '}
                  <strong className="text-blue-300">Đội Xanh</strong> (Bot Lan + Bot Hùng).
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStartAI(rules.teamMode ? 4 : aiPlayerCount)}
              className="w-full min-h-12 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Bắt đầu đấu với AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* Create or Join Multiplayer Room */}
          <section className="bg-slate-950/75 border border-white/12 rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Tạo phòng chơi với người</h2>
                  <p className="text-xs text-slate-300/80">Đồng bộ tức thời qua mã phòng 6 ký tự · Có thể thêm AI vào ghế trống</p>
                </div>
              </div>

              <form onSubmit={handleJoinSubmit} className="space-y-2">
                <label htmlFor="room-code-input" className="block text-xs font-semibold text-slate-300">
                  Đã có mã phòng? Nhập mã để vào ngay
                </label>
                <div className="flex gap-2">
                  <input
                    id="room-code-input"
                    type="text"
                    maxLength={6}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="VD: A7X9K2"
                    className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 font-mono uppercase tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                  <button
                    type="submit"
                    disabled={connecting || joinCode.trim().length < 4}
                    className="min-h-11 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-45 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Vào phòng
                  </button>
                </div>
              </form>

              <div>
                <p className="block text-xs font-semibold text-slate-300 mb-2">
                  Phòng đang mở ({publicRooms.length})
                </p>
                {publicRooms.length === 0 ? (
                  <p className="text-xs text-slate-400/80">Chưa có phòng nào. Tạo phòng để bạn bè thấy ở đây.</p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto thin-scroll pr-1">
                    {publicRooms.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        onClick={() => onJoinOnlineRoom(r.code)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-900/85 border border-white/10 hover:border-emerald-400/60 transition-colors cursor-pointer text-left"
                      >
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {r.hostName}
                          <span className="ml-2 text-slate-400 font-normal">{r.players}/4 người</span>
                        </span>
                        <span className="font-mono text-sm font-bold text-emerald-300 tracking-widest shrink-0">
                          {r.code}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={connecting}
              onClick={onCreateOnlineRoom}
              className="w-full min-h-12 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{connecting ? 'Đang kết nối...' : 'Tạo phòng mới'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </div>
      </main>
    </div>
  );
};
