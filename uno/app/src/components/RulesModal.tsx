import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-900 border border-white/12 rounded-2xl shadow-2xl text-slate-100">
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <h2 id="rules-modal-title" className="font-display text-xl font-bold tracking-tight">
            Luật chơi UNO & Luật Sequence Đội
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Đóng hướng dẫn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm sm:text-base leading-relaxed text-slate-300">
          <section className="space-y-2">
            <h3 className="font-display text-base font-bold text-white">1. Bộ bài 108 lá chuẩn ngoài đời</h3>
            <p>
              Mỗi người được chia <strong className="text-white">7 lá bài</strong>. Mỗi màu (Đỏ, Vàng, Xanh lá, Xanh dương) gồm
              một lá 0, hai bộ 1–9, hai lá Cấm lượt (Skip), hai lá Đổi chiều (Reverse), hai lá +2, cùng 4 lá Đổi màu (Wild) và 4 lá Đổi màu +4.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-white/10">
            <h3 className="font-display text-base font-bold text-white">2. Cách đánh & Rút bài</h3>
            <ul className="space-y-1.5 list-disc pl-5">
              <li>Đánh lá trùng <strong className="text-white">Màu</strong>, trùng <strong className="text-white">Số / Ký hiệu</strong> với lá trên bàn, hoặc dùng lá Đổi màu.</li>
              <li>Nếu không đánh được, bấm vào bộ bài úp để <strong className="text-white">Rút 1 lá</strong>. Nếu lá vừa rút đánh được ngay, bạn có thể đánh luôn hoặc bấm <strong className="text-white">Qua lượt</strong>.</li>
              <li><strong className="text-white">Bàn 2 người:</strong> Theo luật UNO chuẩn, lá <strong className="text-white">Đổi chiều (Reverse)</strong> hoạt động như <strong className="text-white">Cấm lượt</strong>, giúp bạn được đánh tiếp ngay lập tức.</li>
            </ul>
          </section>

          <section className="space-y-2 pt-4 border-t border-white/10">
            <h3 className="font-display text-base font-bold text-white">3. Hô UNO & Bắt lỗi quên hô</h3>
            <p>
              Khi bài trên tay còn <strong className="text-white">2 lá</strong> chuẩn bị đánh xuống 1 lá (hoặc ngay khi vừa còn 1 lá trước lượt kế tiếp), hãy bấm nút <strong className="text-amber-300">Hô UNO!</strong>. Nếu quên hô, đối thủ có thể bấm <strong className="text-red-400">Bắt UNO!</strong> khiến bạn bị phạt rút thêm 2 lá.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-white/10">
            <h3 className="font-display text-base font-bold text-white">4. Luật Sequence Đội & Thông báo Sequence</h3>
            <p>Khi bật <strong className="text-white">Luật Sequence</strong>, hệ thống tự động theo dõi và thông báo ngay số Sequence mà mỗi đội đạt được:</p>
            <ul className="space-y-1.5 list-disc pl-5">
              <li><strong className="text-white">Chuỗi số liên tiếp cùng màu:</strong> Đánh lá số liền kề với lá cùng màu trên bàn (ví dụ Đỏ 4 → Đỏ 5 hoặc Xanh 8 → Xanh 7) tính <strong className="text-emerald-300">+1 Sequence</strong>.</li>
              <li><strong className="text-white">Chuỗi phối hợp đồng đội (2v2):</strong> Trong chế độ Đấu Đội (Đội Đỏ ghế 1 &amp; 3 vs Đội Xanh ghế 2 &amp; 4), khi một đội đánh đủ 3 lượt liên hoàn mà không bị phạt rút bài sẽ ghi thêm <strong className="text-emerald-300">+1 Sequence</strong>.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
