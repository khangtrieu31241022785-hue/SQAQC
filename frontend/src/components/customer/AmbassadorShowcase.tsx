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

export const AmbassadorShowcase: React.FC<AmbassadorShowcaseProps> = ({
  ambassadors,
  products,
  selectedAmbassador,
  onSelectAmbassador,
  onGoToGiftServiceWithAmbassador,
}) => {
  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 p-6 text-white shadow-md sm:p-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-rose-200">
            <Sparkles className="h-3.5 w-3.5" />
            Mạng lưới Đại sứ Thương hiệu B2A2C (Business → Ambassador → Customer)
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Góc Tuyển Chọn từ Đại sứ Sinh viên, CLB UEH &amp; KOC Sống Xanh
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
            Mỗi Đại sứ trên LotusShop sở hữu gian hàng tuyển chọn riêng. Khi mua sắm qua mã Đại sứ,
            bạn được giảm trực tiếp <strong className="text-white">5% ưu đãi đối tác</strong> (tối đa
            50.000đ) và đóng góp hoa hồng minh bạch cho quỹ hoạt động của CLB / Đại sứ mà bạn tin yêu.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {ambassadors.map((amb) => {
          const isSelected = selectedAmbassador?.code === amb.code;
          const curatedProducts = amb.curatedProductIds
            .map((id) => productMap.get(id))
            .filter((p): p is Product => Boolean(p));

          return (
            <div
              key={amb.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition ${
                isSelected
                  ? 'border-rose-400 ring-2 ring-rose-400/30'
                  : 'border-stone-200 hover:border-emerald-300'
              }`}
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <img
                    src={amb.avatarUrl}
                    alt={amb.name}
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-emerald-100"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {amb.segment}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-slate-900">{amb.name}</h3>
                    <p className="mt-0.5 font-mono text-xs font-bold text-rose-600">{amb.code}</p>
                  </div>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-slate-600">{amb.bio}</p>

                <div className="mt-4 rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200/70">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Bộ sưu tập Sen Đại sứ khuyên dùng ({curatedProducts.length})
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {curatedProducts.slice(0, 3).map((prod) => (
                      <div key={prod.id} className="flex items-center gap-2.5">
                        <img
                          src={prod.imageUrl || FALLBACK_PRODUCT_IMAGE}
                          alt={prod.name}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {prod.name}
                          </p>
                          <p className="text-[11px] font-bold text-emerald-700">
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
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-emerald-900 text-white hover:bg-emerald-800'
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
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/40"
                >
                  <Gift className="h-3.5 w-3.5 text-rose-500" />
                  <span>Đặt Set Quà Sự kiện qua {amb.code}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-xs text-amber-900">
        <div className="flex items-center gap-2.5">
          <Award className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>Bạn là CLB Sinh viên UEH hoặc KOC yêu thiên nhiên?</strong> Chuyển sang tab{' '}
            <strong>Đại sứ (B2A)</strong> trên thanh điều hướng để trải nghiệm Dashboard theo dõi
            doanh số, đơn hàng giới thiệu và hoa hồng thời gian thực.
          </span>
        </div>
      </div>
    </div>
  );
};
