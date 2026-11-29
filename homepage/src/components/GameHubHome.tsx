import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Dices, Play, Search, Shuffle, Users } from 'lucide-react';
import {
  BOARD_GAMES,
  BoardGameItem,
  GameCategoryFilter,
  resolveGameUrl,
} from '../data/boardGames';
import heroTabletopImg from '../assets/images/hero_tabletop_overview_1795863525614.jpg';
import { GameArtwork } from './GameArtwork';
import { GameShowcaseModal } from './GameShowcaseModal';

interface GameHubHomeProps {
  onLaunchBuiltInGame: (gameId: BoardGameItem['id']) => void;
  onOpenFotrMultiplayer: () => void;
}

const FILTER_OPTIONS: { key: GameCategoryFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả (5)' },
  { key: 'two-player', label: '2 người' },
  { key: 'group', label: 'Nhóm 3+ người' },
  { key: 'coop', label: 'Hợp tác' },
  { key: 'ai', label: 'Đấu với AI' },
];

export const GameHubHome: React.FC<GameHubHomeProps> = ({
  onLaunchBuiltInGame,
  onOpenFotrMultiplayer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<GameCategoryFilter>('all');
  const [selectedGameForModal, setSelectedGameForModal] = useState<BoardGameItem | null>(null);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BOARD_GAMES.filter((game) => {
      const matchesFilter =
        activeFilter === 'all' || game.categories.includes(activeFilter);
      if (!matchesFilter) return false;
      if (!q) return true;
      const searchable = [
        game.name,
        game.tagline,
        game.description,
        game.metadataLine,
        game.winCondition,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [searchQuery, activeFilter]);

  const handlePickRandomGame = () => {
    const pool = filteredGames.length > 0 ? filteredGames : BOARD_GAMES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setSelectedGameForModal(picked);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDefaultUnfiltered = activeFilter === 'all' && searchQuery.trim() === '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
          <div className="space-y-5">
            <div className="text-xs sm:text-sm font-medium text-[#E5B85C]">
              Sảnh Board Game Trực Tuyến · 5 Tựa Game Chơi Trên Trình Duyệt
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-[#F5EFE0] leading-[1.12] text-balance">
              Sảnh Board Game Chơi Cùng Bạn Bè
            </h1>
            <p className="text-base text-[#C7C0B0] leading-relaxed max-w-xl">
              Chọn bàn cờ yêu thích, tạo phòng gửi link cho bạn bè hoặc luyện tập trước với AI thông minh. Mọi trò chơi đều có hình ảnh bàn cờ trực quan và hướng dẫn luật nhanh ngay tại sảnh.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('games-catalog')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                Khám Phá 5 Trò Chơi
              </button>
              <button
                type="button"
                onClick={handlePickRandomGame}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#18231C] hover:bg-[#213026] border border-[#F5EFE0]/15 text-[#F5EFE0] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-[#E5B85C]" />
                Chọn Ngẫu Nhiên 1 Game
              </button>
            </div>

            <div className="pt-2 border-t border-[#F5EFE0]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#ABA494]">
              <span>2–12 người chơi tùy game</span>
              <span aria-hidden="true">·</span>
              <span>Hỗ trợ đấu với AI</span>
              <span aria-hidden="true">·</span>
              <span>Tạo phòng riêng qua đường dẫn</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#F5EFE0]/15 bg-[#151D18]">
            <GameArtwork
              src={heroTabletopImg}
              alt="Bàn gỗ ấm cúng bày sẵn bàn cờ chiến thuật, quân cờ nhiều màu, quân số và xúc xắc"
              title="BoardGameAce"
              className="lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1411]/90 via-[#0E1411]/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#F5EFE0]">
              <span>Sequence · Rummikub · Hội Đồng Nhẫn · Tour Việt Nam · Mèo Nổ</span>
              <span className="font-mono text-[#E5B85C] whitespace-nowrap tabular-nums">
                5 Game Sẵn Sàng
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Tabletop Highlights Strip */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-[#F5EFE0]/10 py-8">
        <div className="space-y-1.5">
          <div className="font-display text-lg font-bold text-[#E5B85C]">
            01. Vào Chơi Tức Thì
          </div>
          <p className="text-xs sm:text-sm text-[#ABA494] leading-relaxed">
            Chơi trực tiếp trên trình duyệt điện thoại và máy tính, không cần cài đặt hay đăng ký rườm rà.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-display text-lg font-bold text-[#E5B85C]">
            02. Tạo Phòng Mời Bạn
          </div>
          <p className="text-xs sm:text-sm text-[#ABA494] leading-relaxed">
            Mỗi trò chơi đều hỗ trợ tạo bàn riêng, chia sẻ nhanh cho nhóm bạn từ 2 đến 12 người.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-display text-lg font-bold text-[#E5B85C]">
            03. Đủ Chế Độ Đấu Máy
          </div>
          <p className="text-xs sm:text-sm text-[#ABA494] leading-relaxed">
            Chưa đủ người hoặc muốn thử luật mới? Bắt đầu ván đấu cùng AI bất cứ lúc nào.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-display text-lg font-bold text-[#E5B85C]">
            04. Luật Nhanh Dễ Hiểu
          </div>
          <p className="text-xs sm:text-sm text-[#ABA494] leading-relaxed">
            Hình ảnh mô phỏng bàn cờ thật kèm tóm tắt luật 4 bước giúp người mới nắm cách chơi ngay.
          </p>
        </div>
      </section>

      {/* Main Games Catalog Section */}
      <section id="games-catalog" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#F5EFE0]">
              Kho Board Game Nổi Bật
            </h2>
            <p className="text-sm sm:text-base text-[#ABA494] max-w-2xl">
              Toàn bộ 5 trò chơi tại BoardGameAce với hình ảnh bàn chơi trực quan để bạn nhận ra ngay thể loại và cách thắng.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-[#ABA494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên game, lối chơi..."
                aria-label="Tìm kiếm board game"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#151D18] border border-[#F5EFE0]/15 focus:border-[#E5A93B] text-sm text-[#F5EFE0] placeholder:text-[#7A7567] outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#151D18] border border-[#F5EFE0]/10 rounded-xl w-fit max-w-full">
          {FILTER_OPTIONS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E5A93B] text-[#111713] font-semibold'
                    : 'text-[#C7C0B0] hover:text-[#F5EFE0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredGames.length === 0 ? (
          <div className="bg-[#151D18] border border-[#F5EFE0]/10 rounded-2xl p-10 text-center space-y-4">
            <p className="text-base text-[#D8D1C2]">
              Không tìm thấy trò chơi nào phù hợp với từ khóa "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-semibold transition-colors cursor-pointer"
            >
              Hiển thị lại tất cả 5 game
            </button>
          </div>
        ) : (
          <div
            className={
              isDefaultUnfiltered
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6'
                : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            }
          >
            {filteredGames.map((game, index) => {
              const spanClass = isDefaultUnfiltered
                ? index < 2
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2'
                : '';

              const gameUrl = resolveGameUrl(game);
              const isExternal = gameUrl.startsWith('http');

              return (
                <article
                  key={game.id}
                  className={`${spanClass} group bg-[#151D18] border border-[#F5EFE0]/12 hover:border-[#E5A93B]/45 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors`}
                >
                  <div>
                    {/* Visual 4:3 Showcase Image */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1411]">
                      <GameArtwork
                        src={game.image}
                        alt={game.imageAlt}
                        title={game.name}
                        accentColor={game.accentColor}
                        className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#151D18] via-transparent to-transparent opacity-80" />
                      <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 text-xs text-[#E8E2D4]">
                        <span>{game.playerRange}</span>
                        <span className="font-mono tabular-nums text-[#E5B85C]">{game.duration}</span>
                      </div>
                    </div>

                    {/* Content Body */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="text-xs font-medium text-[#C9A86A]">
                        {game.metadataLine}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#F5EFE0] leading-snug">
                        {game.name}
                      </h3>
                      <p className="text-sm text-[#C7C0B0] leading-relaxed">
                        {game.description}
                      </p>
                      <div className="pt-1 text-xs text-[#ABA494] leading-relaxed">
                        <strong className="text-[#E8E2D4] font-semibold">Cách thắng: </strong>
                        {game.winCondition}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#F5EFE0]/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {game.supportsBuiltInPlay ? (
                        <button
                          type="button"
                          onClick={() => onLaunchBuiltInGame(game.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Chơi Ngay
                        </button>
                      ) : (
                        <a
                          href={gameUrl}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                        >
                          Vào Chơi
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      )}

                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedGameForModal(game)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E5B85C] hover:text-[#F5EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Luật nhanh
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <GameShowcaseModal
        game={selectedGameForModal}
        onClose={() => setSelectedGameForModal(null)}
        onPlayBuiltInAI={onLaunchBuiltInGame}
        onPlayBuiltInFotrMultiplayer={onOpenFotrMultiplayer}
      />
    </div>
  );
};
