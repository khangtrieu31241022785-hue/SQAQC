import React from 'react';
import { Award, Gift, ShoppingBag } from 'lucide-react';

interface HeroBannerProps {
  onExploreClick: () => void;
  onGoToAmbassadors: () => void;
  onGoToGiftService: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onExploreClick,
  onGoToAmbassadors,
  onGoToGiftService,
}) => {
  return (
    <section className="py-6 text-center">
      <h1 className="font-display text-[clamp(36px,5.4vw,68px)] font-light leading-[1.1] tracking-[-2.1px] text-[#14121a]">
        Lan Tỏa Tinh Hoa Sen Việt
        <br />
        Cùng Cộng Đồng Đại Sứ Xanh
      </h1>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
        <button type="button" onClick={onExploreClick} className="btn-violet">
          <ShoppingBag className="h-4 w-4" />
          <span>Khám phá Cửa hàng Sen</span>
        </button>
        <button type="button" onClick={onGoToGiftService} className="btn-outline-pill">
          <Gift className="h-4 w-4 text-[#5e27f7]" />
          <span>Đặt Set Quà Thiết Kế Riêng</span>
        </button>
        <button type="button" onClick={onGoToAmbassadors} className="btn-outline-pill">
          <Award className="h-4 w-4 text-[#ff559d]" />
          <span>Góc Đại sứ (-5%)</span>
        </button>
      </div>
    </section>
  );
};
