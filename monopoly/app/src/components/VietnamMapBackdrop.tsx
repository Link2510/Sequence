import React from 'react';

/**
 * Thay cho ảnh nền: hiển thị tên game như một watermark lớn giữa bàn cờ.
 * Chỉ trang trí, không chặn thao tác và đủ mờ để quân/bài trên bàn vẫn rõ.
 */
export const VietnamMapBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none flex items-center justify-center overflow-hidden"
    >
      <div className="text-center opacity-[0.14] px-4">
        <div className="font-display text-[clamp(2.2rem,6vw,4.6rem)] font-extrabold leading-[0.9] tracking-tight text-amber-100">
          <div className="whitespace-nowrap">TOUR</div>
          <div className="whitespace-nowrap">VIỆT NAM</div>
        </div>
        <div className="mt-3 font-mono text-[10px] sm:text-xs uppercase tracking-[0.45em] text-emerald-100">
          Kinh doanh · 32 tỉnh thành
        </div>
      </div>
    </div>
  );
};
