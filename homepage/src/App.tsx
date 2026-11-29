import React, { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { ExplodingKittensGame } from './boardgameace/ExplodingKittensGame';
import { GameHubHome } from './boardgameace/GameHubHome';
import { GameTable } from './components/GameTable';
import { MultiplayerView } from './components/MultiplayerView';
import { TutorialView } from './components/TutorialView';
import { CHAPTERS, CHARACTERS } from './game/chapters';
import { dealChapter } from './game/engine';
import { GameState } from './game/types';
import { getLocalPlayerIdentity } from './services/roomService';

type AppView = 'HOME' | 'AI_SELECT' | 'PLAYING_AI' | 'PLAYING_MEO_NO' | 'MULTIPLAYER' | 'TUTORIAL';

export default function App() {
  const [view, setView] = useState<AppView>('HOME');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [soloGame, setSoloGame] = useState<GameState | null>(null);
  const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(null);

  // Detect ?room=CODE invite link on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam && roomParam.trim()) {
      setInviteRoomCode(roomParam.trim().toUpperCase());
      setView('MULTIPLAYER');
    }
  }, []);

  const launchSoloChapter = (chapterId: number) => {
    const { playerName } = getLocalPlayerIdentity();
    const state = dealChapter(chapterId, [
      { name: playerName || 'Bạn', isBot: false },
      { name: 'Đồng Đội Bắc', isBot: true },
      { name: 'Đồng Đội Đông', isBot: true },
      { name: 'Đồng Đội Tây', isBot: true },
    ]);
    setSelectedChapterId(chapterId);
    setSoloGame(state);
    setView('PLAYING_AI');
  };

  const navigateHomeAndScroll = (sectionId?: string) => {
    setView('HOME');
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

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1411] text-[#F5EFE0]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#0E1411]/95 backdrop-blur-md border-b border-[#F5EFE0]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => navigateHomeAndScroll()}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5EFE0] hover:text-[#E5B85C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            BoardGameAce
          </button>

          {/* Zone 2: Clean Single-Line Nav Links (Trang Chủ & Kho Game) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#C7C0B0]">
            <button
              type="button"
              onClick={() => navigateHomeAndScroll()}
              className={`hover:text-[#F5EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'HOME' ? 'text-[#E5B85C] underline underline-offset-8' : ''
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

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setView('MULTIPLAYER')}
              className="px-4 py-2 rounded-lg bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Phòng Bạn Bè
            </button>
          </div>
        </div>

        {/* Compact Mobile Nav Row (keeps total sticky height <= 15%) */}
        <div className="md:hidden flex items-center justify-around border-t border-[#F5EFE0]/10 px-2 py-1.5 text-xs text-[#C7C0B0]">
          <button
            type="button"
            onClick={() => navigateHomeAndScroll()}
            className="px-3 py-1 whitespace-nowrap"
          >
            Trang Chủ
          </button>
          <button
            type="button"
            onClick={() => navigateHomeAndScroll('games-catalog')}
            className="px-3 py-1 whitespace-nowrap"
          >
            Kho Game
          </button>
        </div>
      </header>

      <main className="flex-1">
        {view === 'HOME' && (
          <GameHubHome
            onLaunchBuiltInGame={(gameId) => {
              if (gameId === 'meono') {
                setView('PLAYING_MEO_NO');
              } else {
                setView('AI_SELECT');
              }
            }}
            onOpenFotrMultiplayer={() => setView('MULTIPLAYER')}
          />
        )}

        {view === 'PLAYING_MEO_NO' && (
          <ExplodingKittensGame onLeave={() => setView('HOME')} />
        )}

        {view === 'AI_SELECT' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-[#E5B85C] mb-1">
                  The Fellowship of the Ring · Chế Độ Luyện Tập Đơn 18 Chương
                </div>
                <h1 className="text-3xl font-bold text-[#F5EFE0]">Chọn Chương Đấu Với AI</h1>
                <p className="text-sm text-[#C7C0B0] mt-1">
                  Rèn luyện kỹ năng đọc bài và phối hợp mục tiêu cùng 3 AI đồng đội trước khi lập phòng cùng bạn bè.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 bg-[#151D18] border border-[#F5EFE0]/12 rounded-xl">
                {[
                  { key: 'ALL', label: 'Tất cả (18)' },
                  { key: 'Dễ (Khởi đầu)', label: 'Dễ' },
                  { key: 'Trung bình', label: 'Trung bình' },
                  { key: 'Thử thách', label: 'Thử thách' },
                  { key: 'Cao cấp', label: 'Cao cấp' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDifficultyFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      difficultyFilter === tab.key
                        ? 'bg-[#E5A93B] text-[#111713] font-semibold'
                        : 'text-[#C7C0B0] hover:text-[#F5EFE0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {CHAPTERS.filter(
                (c) => difficultyFilter === 'ALL' || c.difficulty === difficultyFilter
              ).map((chap) => (
                <div
                  key={chap.id}
                  className="bg-[#151D18] border border-[#F5EFE0]/12 rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#E5B85C]">
                      <span>{chap.subtitle}</span>
                      <span>{chap.difficulty}</span>
                    </div>
                    <h2 className="text-xl font-bold text-[#F5EFE0]">{chap.title}</h2>
                    <p className="text-sm text-[#C7C0B0] leading-relaxed">{chap.storyIntro}</p>
                    {chap.specialRuleText && (
                      <div className="text-xs text-[#E5B85C] bg-[#0E1411] border border-[#F5EFE0]/10 rounded-xl p-3">
                        Luật đặc biệt: {chap.specialRuleText}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {chap.characters.map((c) => (
                        <div key={c.characterId} className="text-xs text-[#E8E2D4]">
                          <strong className="text-[#F5EFE0]">{CHARACTERS[c.characterId].name}:</strong>{' '}
                          {c.goalLabel}
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => launchSoloChapter(chap.id)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5A93B] hover:bg-[#F0B84D] text-[#111713] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    Bắt Đầu {chap.title.split(':')[0]}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'PLAYING_AI' && soloGame && (
          <GameTable
            gameState={soloGame}
            mySeatIndex={0}
            isHost={true}
            isMultiplayer={false}
            onUpdateGameState={setSoloGame}
            onRestartChapter={() => launchSoloChapter(soloGame.chapterId)}
            onNextChapter={() =>
              launchSoloChapter(Math.min(CHAPTERS.length, soloGame.chapterId + 1))
            }
            onLeaveTable={() => setView('AI_SELECT')}
          />
        )}

        {view === 'MULTIPLAYER' && (
          <MultiplayerView
            initialRoomCode={inviteRoomCode}
            onExitToHome={() => {
              setInviteRoomCode(null);
              setView('HOME');
            }}
          />
        )}

        {view === 'TUTORIAL' && (
          <TutorialView
            onStartPractice={() => launchSoloChapter(1)}
            onCreateRoom={() => setView('MULTIPLAYER')}
          />
        )}
      </main>

      <footer className="border-t border-[#F5EFE0]/10 py-6 px-4 sm:px-6 text-xs text-[#8E8774]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>BoardGameAce — Sảnh tổng hợp board game chơi cùng bạn bè trên trình duyệt</span>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://boardgameace.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5EFE0] transition-colors"
            >
              boardgameace.web.app
            </a>
            <button
              type="button"
              onClick={() => setView('TUTORIAL')}
              className="hover:text-[#F5EFE0] cursor-pointer"
            >
              Hướng Dẫn Hội Đồng Nhẫn
            </button>
            <button
              type="button"
              onClick={() => setView('MULTIPLAYER')}
              className="hover:text-[#F5EFE0] cursor-pointer"
            >
              Phòng Bạn Bè
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
