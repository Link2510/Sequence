import React, { useState } from 'react';
import { Dices } from 'lucide-react';

interface GameArtworkProps {
  src: string;
  alt: string;
  title: string;
  accentColor?: string;
  className?: string;
}

export const GameArtwork: React.FC<GameArtworkProps> = ({
  src,
  alt,
  title,
  accentColor = '#C6932B',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${accentColor}26, #131B16 75%)`,
        }}
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-[#F5EFE0]/15"
          style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
        >
          <Dices className="w-6 h-6" />
        </div>
        <span className="font-display text-lg font-bold text-[#F5EFE0]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
