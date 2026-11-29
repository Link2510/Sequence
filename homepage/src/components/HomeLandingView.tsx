import React, { useState } from 'react';
import { Dices, Shuffle } from 'lucide-react';
import { BOARD_GAMES, BoardGameItem } from '../data/boardGames';
import heroTabletopImg from '../assets/images/hero_tabletop_overview_1795863525614.jpg';
import { GameArtwork } from './GameArtwork';
import { GameShowcaseModal } from './GameShowcaseModal';

interface HomeLandingViewProps {
  onOpenCatalog: () => void;
  onLaunchBuiltInGame: (gameId: BoardGameItem['id']) => void;
  onOpenFotrMultiplayer: () => void;
}

export const HomeLandingView: React.FC<HomeLandingViewProps> = ({
  onOpenCatalog,
  onLaunchBuiltInGame,
  onOpenFotrMultiplayer,
}) => {
  const [randomPickedGame, setRandomPickedGame] = useState<BoardGameItem | null>(null);

  const handlePickRandomGame = () => {
    const picked = BOARD_GAMES[Math.floor(Math.random() * BOARD_GAMES.length)];
    setRandomPickedGame(picked);
  };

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
                onClick={onOpenCatalog}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                Mở Kho Game (5 Trò Chơi)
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

      <GameShowcaseModal
        game={randomPickedGame}
        onClose={() => setRandomPickedGame(null)}
        onPlayBuiltInAI={onLaunchBuiltInGame}
        onPlayBuiltInFotrMultiplayer={onOpenFotrMultiplayer}
      />
    </div>
  );
};
