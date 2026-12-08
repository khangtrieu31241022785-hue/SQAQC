import React from 'react';
import { ArrowDownRight, Award, Flower2, Gift, Leaf, Tag } from 'lucide-react';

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
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 px-6 py-12 text-white shadow-xl shadow-emerald-950/15 sm:px-10 sm:py-16 lg:px-14">
      {/* Lotus radial accent glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-rose-400/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
      />

      <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-300/30 bg-rose-400/15 px-3.5 py-1.5 text-xs font-semibold text-rose-100 backdrop-blur-sm">
            <Flower2 className="h-3.5 w-3.5 text-rose-300" />
            <span>Hệ sinh thái Sen &amp; Thiên nhiên • Mô hình Thương mại B2A2C</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.14]">
            Tinh hoa Sen Việt,{' '}
            <span className="bg-gradient-to-r from-rose-200 via-amber-100 to-emerald-200 bg-clip-text text-transparent">
              lan tỏa bởi cộng đồng Đại sứ Xanh.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Từ trà ướp bông sen thượng hạng, tinh dầu liên hoa thuần khiết đến dịch vụ thiết kế{' '}
            <strong className="font-semibold text-white">Set Quà Sen theo yêu cầu</strong> cho CLB,
            sự kiện &amp; doanh nghiệp — kết nối trực tiếp từ nền tảng sản xuất (Business) qua mạng
            lưới Đại sứ UEH &amp; KOC (Ambassador) đến tay khách hàng.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400 active:scale-[0.98]"
            >
              <span>Khám phá Sản phẩm Sen</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onGoToAmbassadors}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-800/60 px-5 py-3 text-sm font-semibold text-emerald-50 backdrop-blur-sm transition hover:border-emerald-300/50 hover:bg-emerald-800"
            >
              <Award className="h-4 w-4 text-rose-300" />
              <span>Góc Đại sứ Tuyển chọn</span>
            </button>

            <button
              type="button"
              onClick={onGoToGiftService}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              <Gift className="h-4 w-4 text-amber-200" />
              <span>Đặt Set Quà Thiết Kế Riêng</span>
            </button>
          </div>
        </div>

        {/* Highlight cards */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition hover:bg-white/15">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-400/20 text-rose-200">
                <Tag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">
                  Ưu đãi Cộng đồng &amp; Mã Đại sứ B2A2C
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Voucher <code className="rounded bg-white/15 px-1.5 py-0.5 text-rose-100">UEH10</code>
                  , <code className="rounded bg-white/15 px-1.5 py-0.5 text-emerald-100">FREESHIP</code>{' '}
                  hoặc Mã Đại sứ (-5%)
                </p>
                <p className="mt-0.5 text-xs text-emerald-100/80">
                  Mua qua Góc Đại sứ nhận ngay ưu đãi đối tác 5% hoặc áp dụng mã giảm giá sự kiện.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Leaf className="h-5 w-5 text-emerald-300" />
              <p className="mt-2.5 text-sm font-semibold text-white">100% Thiên nhiên</p>
              <p className="mt-0.5 text-xs text-emerald-100/80">Sen Đồng Tháp &amp; Tây Hồ tuyển chọn</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Gift className="h-5 w-5 text-amber-200" />
              <p className="mt-2.5 text-sm font-semibold text-white">Dịch vụ Quà B2A2C</p>
              <p className="mt-0.5 text-xs text-emerald-100/80">Khắc logo CLB, hội thảo &amp; doanh nghiệp</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
