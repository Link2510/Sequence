import React from 'react';
import type { ActiveColor, CardValue, UnoCard as UnoCardType } from '../shared/unoTypes.ts';
import { formatCardLabel } from '../shared/unoTypes.ts';

interface UnoCardProps {
  card?: UnoCardType;
  faceDown?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  playable?: boolean;
  dimmed?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
  className?: string;
}

const COLOR_STYLES: Record<ActiveColor | 'wild', { bg: string; text: string; accent: string }> = {
  red: { bg: 'bg-[#DC2626]', text: 'text-[#DC2626]', accent: 'border-red-300/40' },
  yellow: { bg: 'bg-[#EAB308]', text: 'text-[#B45309]', accent: 'border-yellow-200/50' },
  green: { bg: 'bg-[#16A34A]', text: 'text-[#15803D]', accent: 'border-emerald-300/40' },
  blue: { bg: 'bg-[#2563EB]', text: 'text-[#1D4ED8]', accent: 'border-blue-300/40' },
  wild: { bg: 'bg-[#0F172A]', text: 'text-slate-900', accent: 'border-slate-500/40' },
};

const SIZE_CLASSES = {
  xs: 'w-9 h-13 rounded-md p-[2px]',
  sm: 'w-14 h-20 rounded-lg p-[3px]',
  md: 'w-[74px] h-[110px] sm:w-[84px] sm:h-[124px] rounded-xl p-1',
  lg: 'w-24 h-36 sm:w-28 sm:h-42 rounded-2xl p-1.5',
};

function renderCornerSymbol(value: CardValue): string {
  switch (value) {
    case 'skip':
      return '⊘';
    case 'reverse':
      return '⇄';
    case 'draw2':
      return '+2';
    case 'wild':
      return 'W';
    case 'wild4':
      return '+4';
    default:
      return value;
  }
}

function CenterSymbol({ value, color }: { value: CardValue; color: ActiveColor | 'wild' }) {
  const needsUnderline = value === '6' || value === '9';

  if (value === 'skip') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 sm:w-9 sm:h-9" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="13" stroke="currentColor" strokeWidth="4.2" />
        <line x1="10.5" y1="29.5" x2="29.5" y2="10.5" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (value === 'reverse') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 sm:w-9 sm:h-9" fill="none" aria-hidden="true">
        <path d="M11 15H28L23 10" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29 25H12L17 30" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (value === 'draw2') {
    return (
      <div className="relative flex items-center justify-center w-9 h-9">
        <div className="w-4 h-6 rounded-[3px] border-2 border-current bg-white/90 -rotate-12 -translate-x-1.5 translate-y-0.5" />
        <div className="w-4 h-6 rounded-[3px] border-2 border-current bg-white/95 rotate-6 translate-x-1 -translate-y-0.5" />
      </div>
    );
  }

  if (value === 'wild') {
    return (
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden grid grid-cols-2 grid-rows-2 border-2 border-white shadow-inner -rotate-12">
        <div className="bg-[#DC2626]" />
        <div className="bg-[#2563EB]" />
        <div className="bg-[#EAB308]" />
        <div className="bg-[#16A34A]" />
      </div>
    );
  }

  if (value === 'wild4') {
    return (
      <div className="relative flex items-center justify-center w-11 h-10">
        <div className="w-3.5 h-5 rounded-[2px] bg-[#DC2626] border border-white -rotate-12 -translate-x-2.5 translate-y-1 shadow-sm" />
        <div className="w-3.5 h-5 rounded-[2px] bg-[#2563EB] border border-white -rotate-6 -translate-x-0.5 -translate-y-1 shadow-sm" />
        <div className="w-3.5 h-5 rounded-[2px] bg-[#EAB308] border border-white rotate-6 translate-x-1 translate-y-1 shadow-sm" />
        <div className="w-3.5 h-5 rounded-[2px] bg-[#16A34A] border border-white rotate-12 translate-x-2.5 -translate-y-0.5 shadow-sm" />
      </div>
    );
  }

  return (
    <span
      className={`font-display font-extrabold text-2xl sm:text-3xl leading-none tracking-tight ${
        color === 'yellow' ? 'text-[#B45309]' : ''
      } ${needsUnderline ? 'underline decoration-2 underline-offset-2' : ''}`}
    >
      {value}
    </span>
  );
}

export const UnoCard: React.FC<UnoCardProps> = ({
  card,
  faceDown = false,
  size = 'md',
  playable = false,
  dimmed = false,
  highlighted = false,
  onClick,
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (faceDown || !card) {
    const Wrapper = onClick ? 'button' : 'div';
    return (
      <Wrapper
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        aria-label={onClick ? 'Rút bài từ bộ bài' : 'Lá bài úp'}
        className={`relative select-none bg-white shadow-[0_6px_16px_rgba(0,0,0,0.45)] transition-transform duration-150 ${sizeClass} ${
          onClick ? 'cursor-pointer hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400' : ''
        } ${highlighted ? 'ring-3 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.45)]' : ''} ${className}`}
      >
        <div className="w-full h-full rounded-[inherit] bg-slate-900 border border-slate-700 flex items-center justify-center overflow-hidden relative">
          <div className="w-[82%] h-[58%] rounded-full bg-[#DC2626] -rotate-20 flex items-center justify-center shadow-inner border border-white/25">
            {size !== 'xs' && (
              <span className="font-display font-extrabold text-amber-300 tracking-tighter text-xs sm:text-sm drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                UNO
              </span>
            )}
          </div>
        </div>
      </Wrapper>
    );
  }

  const style = COLOR_STYLES[card.color];
  const cornerText = renderCornerSymbol(card.value);
  const InteractiveTag = onClick ? 'button' : 'div';

  return (
    <InteractiveTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      disabled={onClick ? dimmed : undefined}
      aria-label={formatCardLabel(card)}
      title={formatCardLabel(card)}
      className={`relative select-none bg-white shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${sizeClass} ${
        playable && onClick
          ? 'cursor-pointer hover:-translate-y-4 hover:shadow-[0_16px_28px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-amber-300'
          : ''
      } ${dimmed ? 'opacity-45 saturate-75 cursor-not-allowed' : ''} ${
        highlighted ? 'ring-3 ring-amber-300 -translate-y-2 shadow-[0_12px_26px_rgba(251,191,36,0.4)]' : ''
      } ${className}`}
    >
      <div
        className={`w-full h-full rounded-[inherit] ${style.bg} relative flex items-center justify-center overflow-hidden border ${style.accent}`}
      >
        {/* Top-left corner index */}
        <span className="absolute top-1 left-1.5 font-display font-extrabold text-white text-[11px] sm:text-xs leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
          {cornerText}
        </span>

        {/* Center angled white oval */}
        <div
          className={`w-[74%] h-[62%] rounded-[50%] bg-white/95 -rotate-18 flex items-center justify-center shadow-inner ${style.text}`}
        >
          <div className="rotate-18 flex items-center justify-center">
            <CenterSymbol value={card.value} color={card.color} />
          </div>
        </div>

        {/* Bottom-right corner index */}
        <span className="absolute bottom-1 right-1.5 font-display font-extrabold text-white text-[11px] sm:text-xs leading-none rotate-180 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
          {cornerText}
        </span>
      </div>
    </InteractiveTag>
  );
};
