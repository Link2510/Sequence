import React, { useState } from 'react';
import { ExplodingKittensGame } from './ExplodingKittensGame';
import { GameHubHome } from './GameHubHome';
import { BoardGameItem } from './boardGames';

/**
 * Entry point độc lập cho Trang Chủ BoardGameAce (không phụ thuộc vào code game Fellowship).
 * Có thể dùng trực tiếp file này làm App gốc khi tách sang project/repo mới cho boardgameace.web.app.
 */
export default function BoardGameAceApp() {
  const [activeGame, setActiveGame] = useState<'HOME' | 'MEO_NO'>('HOME');

  const navigateHomeAndScroll = (sectionId?: string) => {
    setActiveGame('HOME');
    requestAnimationFrame(() => {
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    });
  };

  const handleLaunchBuiltInGame = (gameId: BoardGameItem['id']) => {
    if (gameId === 'meono') {
      setActiveGame('MEO_NO');
      return;
    }
    window.open('https://boardgameace.web.app/fotr/', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1411] text-[#F5EFE0]">
      <header className="sticky top-0 z-40 bg-[#0E1411]/95 backdrop-blur-md border-b border-[#F5EFE0]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigateHomeAndScroll()}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5EFE0] hover:text-[#E5B85C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            BoardGameAce
          </button>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#C7C0B0]">
            <button
              type="button"
              onClick={() => navigateHomeAndScroll()}
              className={`hover:text-[#F5EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeGame === 'HOME' ? 'text-[#E5B85C] underline underline-offset-8' : ''
              }`}
            >
              Trang Chủ
            </button>
            <button
              type="button"
              onClick={() => navigateHomeAndScroll('games-catalog')}
              className="hover:text-[#F5EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kho Game
            </button>
          </nav>

          <div className="shrink-0">
            <a
              href="https://boardgameace.web.app/fotr/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Phòng Bạn Bè
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeGame === 'HOME' && (
          <GameHubHome
            onLaunchBuiltInGame={handleLaunchBuiltInGame}
            onOpenFotrMultiplayer={() =>
              window.open('https://boardgameace.web.app/fotr/', '_blank', 'noopener,noreferrer')
            }
          />
        )}

        {activeGame === 'MEO_NO' && (
          <ExplodingKittensGame onLeave={() => setActiveGame('HOME')} />
        )}
      </main>

      <footer className="border-t border-[#F5EFE0]/10 py-6 px-4 sm:px-6 text-xs text-[#8E8774]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>BoardGameAce — Sảnh tổng hợp board game chơi cùng bạn bè trên trình duyệt</span>
          <a
            href="https://boardgameace.web.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#F5EFE0] transition-colors"
          >
            boardgameace.web.app
          </a>
        </div>
      </footer>
    </div>
  );
}
