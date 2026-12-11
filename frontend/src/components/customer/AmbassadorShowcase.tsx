import React from 'react';
import { Award, CheckCircle2, Gift, Sparkles, Store } from 'lucide-react';
import { Ambassador, Product } from '../../types';
import { FALLBACK_PRODUCT_IMAGE, formatVND } from '../../utils/format';

interface AmbassadorShowcaseProps {
  ambassadors: Ambassador[];
  products: Product[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (amb: Ambassador, openCuratedCatalog?: boolean) => void;
  onGoToGiftServiceWithAmbassador: (amb: Ambassador) => void;
}

const ACCENT_HEADERS = [
  'linear-gradient(145deg, #fb842b, #f26a12)',
  'linear-gradient(145deg, #ff76b3, #f9579f)',
  'linear-gradient(145deg, #6733fb, #4d19e3)',
];

export const AmbassadorShowcase: React.FC<AmbassadorShowcaseProps> = ({
  ambassadors,
  products,
  selectedAmbassador,
  onSelectAmbassador,
  onGoToGiftServiceWithAmbassador,
}) => {
  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="space-y-10 py-2">
      {/* Header Banner */}
      <div
        className="rounded-[30px] p-7 text-white shadow-[0_24px_60px_rgba(45,12,152,0.18)] sm:p-10"
        style={{
          background: 'radial-gradient(circle at 20% 20%, #5e27f7 0%, #4315cc 55%, #2d0b9b 100%)',
        }}
      >
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-[#ffce2b] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Mạng lưới Đại sứ Thương hiệu B2A2C (Business → Ambassador → Customer)
          </span>
          <h1 className="mt-3.5 font-display text-[clamp(28px,4vw,48px)] font-light leading-[1.13] tracking-[-1.5px]">
            Góc Tuyển Chọn Từ Đại Sứ Sinh Viên,
            <br />
            CLB UEH &amp; KOC Sống Xanh
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85">
            Mỗi Đại sứ trên Lotus Shop sở hữu gian hàng tuyển chọn riêng. Khi mua sắm qua mã Đại sứ,
            bạn được giảm trực tiếp <strong className="text-[#ffce2b]">5% ưu đãi đối tác</strong>{' '}
            (tối đa 50.000đ) và đóng góp hoa hồng minh bạch cho quỹ hoạt động của CLB / Đại sứ mà
            bạn đồng hành.
          </p>
        </div>
      </div>

      {/* 3-Column Bento Ambassador Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {ambassadors.map((amb, idx) => {
          const isSelected = selectedAmbassador?.code === amb.code;
          const curatedProducts = amb.curatedProductIds
            .map((id) => productMap.get(id))
            .filter((p): p is Product => Boolean(p));

          return (
            <div
              key={amb.id}
              className={`flex flex-col justify-between rounded-[28px] bg-[#f7f7f9] p-5 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(20,18,26,0.08)] ${
                isSelected ? 'ring-2 ring-[#ff6bab]' : ''
              }`}
            >
              <div>
                {/* Top Colored Accent Card */}
                <div
                  style={{ background: ACCENT_HEADERS[idx % ACCENT_HEADERS.length] }}
                  className="rounded-[22px] p-5 text-white"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={amb.avatarUrl}
                      alt={amb.name}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-white/80"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm">
                        {amb.segment}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-medium leading-snug">
                        {amb.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#ffce2b]">
                        {amb.code}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3 text-xs">
                    <span>Ưu đãi khách mua: -{amb.partnerDiscountRate}%</span>
                    <span className="font-medium">Hoa hồng B2A: {amb.commissionRate}%</span>
                  </div>
                </div>

                <p className="mt-4 px-1 text-xs leading-relaxed text-[#3a3745]">{amb.bio}</p>

                {/* Curated Products from DB */}
                <div className="mt-4 rounded-[20px] bg-white p-3.5 ring-1 ring-[#ecebf0]">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#6f6d78]">
                    Bộ sưu tập khuyên dùng ({curatedProducts.length})
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {curatedProducts.slice(0, 3).map((prod) => (
                      <div key={prod.id} className="flex items-center gap-2.5">
                        <img
                          src={prod.imageUrl || FALLBACK_PRODUCT_IMAGE}
                          alt={prod.name}
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                            }
                          }}
                          className="h-9 w-9 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-[#14121a]">{prod.name}</p>
                          <p className="text-[11px] font-medium text-[#ff559d]">
                            {formatVND(prod.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectAmbassador(amb, true)}
                  className={`flex w-full items-center justify-center gap-2 rounded-[13px] px-4 py-2.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-[#ff6bab] text-white shadow-sm'
                      : 'bg-[#0d0b14] text-white hover:bg-[#5e27f7]'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Đang chọn • Xem Góc Tuyển Chọn</span>
                    </>
                  ) : (
                    <>
                      <Store className="h-4 w-4" />
                      <span>Mua qua Gian hàng Đại sứ (-{amb.partnerDiscountRate}%)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onGoToGiftServiceWithAmbassador(amb)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-[13px] bg-white px-3 py-2.5 text-xs font-medium text-[#14121a] ring-1 ring-[#e2e1e8] transition hover:ring-[#5e27f7] hover:text-[#5e27f7]"
                >
                  <Gift className="h-3.5 w-3.5 text-[#ff559d]" />
                  <span>Đặt Set Quà Sự kiện qua {amb.code}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[#fff8db] px-5 py-4 text-xs text-[#694a00] ring-1 ring-[#f3dc84]">
        <div className="flex items-center gap-2.5">
          <Award className="h-5 w-5 shrink-0 text-[#d99200]" />
          <span>
            <strong>Bạn là CLB Sinh viên UEH hoặc KOC yêu thiên nhiên?</strong> Chuyển sang phân hệ{' '}
            <strong>Đại sứ</strong> trên thanh điều hướng để trải nghiệm Dashboard theo dõi doanh số,
            đơn hàng giới thiệu và đối soát quỹ hoa hồng thời gian thực.
          </span>
        </div>
      </div>
    </div>
  );
};
