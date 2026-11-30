import React, { useEffect } from 'react';
import { ArrowUpRight, Play, Users, X } from 'lucide-react';
import { BoardGameItem, resolveGameUrl } from './boardGames';
import { GameArtwork } from './GameArtwork';

interface GameShowcaseModalProps {
  game: BoardGameItem | null;
  onClose: () => void;
  onPlayBuiltInAI?: (gameId: BoardGameItem['id']) => void;
  onPlayBuiltInFotrMultiplayer?: () => void;
}

export const GameShowcaseModal: React.FC<GameShowcaseModalProps> = ({
  game,
  onClose,
  onPlayBuiltInAI,
}) => {
  useEffect(() => {
    if (!game) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [game, onClose]);

  if (!game) return null;

  const gameUrl = resolveGameUrl(game);
  const isExternal = gameUrl.startsWith('http');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#151D18] border border-[#F5EFE0]/15 rounded-2xl shadow-2xl text-[#F5EFE0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0E1411]">
          <GameArtwork
            src={game.image}
            alt={game.imageAlt}
            title={game.name}
            accentColor={game.accentColor}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151D18] via-[#151D18]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#0E1411]/80 hover:bg-[#0E1411] border border-[#F5EFE0]/20 text-[#F5EFE0] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93B]"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <div className="text-xs font-medium text-[#E5B85C] mb-1">
              {game.playerRange} · {game.duration} · {game.difficultyLabel}
            </div>
            <h2
              id="game-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#F5EFE0]"
            >
              {game.name}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <p className="text-sm sm:text-base text-[#D8D1C2] leading-relaxed">
              {game.description}
            </p>
            <p className="text-sm text-[#E5B85C] pt-1">
              <strong className="font-semibold text-[#F5EFE0]">Cách thắng: </strong>
              {game.winCondition}
            </p>
          </div>

          <div className="border-t border-[#F5EFE0]/10 pt-5 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#F5EFE0]">
              Tóm Tắt Luật Chơi Nhanh
            </h3>
            <ol className="space-y-2.5 text-sm text-[#C7C0B0] leading-relaxed">
              {game.quickRules.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-[#E5B85C] pt-0.5 tabular-nums shrink-0">
                    0{index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-[#F5EFE0]/10 pt-5 flex flex-wrap items-center gap-3">
            {game.id === 'meono' && onPlayBuiltInAI ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayBuiltInAI(game.id);
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Đấu Với AI Ngay
                </button>
                <a
                  href={gameUrl}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#F5EFE0]/15 hover:border-[#E5A93B]/60 text-[#D8D1C2] hover:text-[#F5EFE0] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Mở Đường Link Gốc
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </>
            ) : game.id === 'fotr' ? (
              <>
                <a
                  href={gameUrl}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4" />
                  Đấu Với AI Ngay
                </a>
                <a
                  href={gameUrl}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E2B23] hover:bg-[#27382E] border border-[#F5EFE0]/15 text-[#F5EFE0] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Users className="w-4 h-4 text-[#E5B85C]" />
                  Tạo Phòng Bạn Bè
                </a>
              </>
            ) : (
              <a
                href={gameUrl}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                Vào Chơi {game.name}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
