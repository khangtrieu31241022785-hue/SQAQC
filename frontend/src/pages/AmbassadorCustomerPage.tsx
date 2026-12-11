import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  Gift,
  HeartHandshake,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { ProductDetailModal } from '../components/products/ProductDetailModal';
import {
  AMBASSADOR_CUSTOMER_JOURNEY,
  COMMUNITY_TESTIMONIALS,
  CommunityTestimonial,
  resolveAmbassadorAvatar,
} from '../data/b2aPagesContent';
import { Ambassador, CartItem, CustomerTab, Product, Voucher } from '../types';

interface AmbassadorCustomerPageProps {
  ambassadors: Ambassador[];
  products: Product[];
  vouchers: Voucher[];
  cart: CartItem[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (ambassador: Ambassador, openStore?: boolean) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onNavigateTab: (tab: CustomerTab) => void;
  onOpenAmbassadorPortal: () => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => void;
}

const ACCENT_CARD_HEADERS = [
  {
    gradient: 'linear-gradient(135deg, #5e27f7 0%, #7d52ff 100%)',
    borderActive: 'border-[#5e27f7] ring-4 ring-[#5e27f7]/15',
    badgeBg: 'bg-[#5e27f7]/10 text-[#5e27f7] border-[#5e27f7]/30',
  },
  {
    gradient: 'linear-gradient(135deg, #fa7921 0%, #ffce2b 100%)',
    borderActive: 'border-[#fa7921] ring-4 ring-[#fa7921]/15',
    badgeBg: 'bg-[#fa7921]/10 text-[#d95b0a] border-[#fa7921]/30',
  },
  {
    gradient: 'linear-gradient(135deg, #ff559d 0%, #ff6bab 100%)',
    borderActive: 'border-[#ff559d] ring-4 ring-[#ff559d]/15',
    badgeBg: 'bg-[#ff559d]/10 text-[#d6337c] border-[#ff559d]/30',
  },
];

const TESTIMONIAL_ACCENT: Record<
  CommunityTestimonial['accentTone'],
  { topBar: string; pill: string; metric: string }
> = {
  violet: {
    topBar: 'bg-gradient-to-r from-[#5e27f7] to-[#6976f0]',
    pill: 'bg-[#5e27f7]/10 text-[#5e27f7] border-[#5e27f7]/25',
    metric: 'text-[#5e27f7]',
  },
  pink: {
    topBar: 'bg-gradient-to-r from-[#ff559d] to-[#ff6bab]',
    pill: 'bg-[#ff559d]/10 text-[#d6337c] border-[#ff559d]/25',
    metric: 'text-[#d6337c]',
  },
  orange: {
    topBar: 'bg-gradient-to-r from-[#fa7921] to-[#ffce2b]',
    pill: 'bg-[#fa7921]/10 text-[#d95b0a] border-[#fa7921]/25',
    metric: 'text-[#d95b0a]',
  },
  dark: {
    topBar: 'bg-gradient-to-r from-[#14121a] to-[#3d12c6]',
    pill: 'bg-[#14121a]/10 text-[#14121a] border-[#14121a]/25',
    metric: 'text-[#14121a]',
  },
};

export const AmbassadorCustomerPage: React.FC<AmbassadorCustomerPageProps> = ({
  ambassadors,
  products,
  vouchers,
  cart,
  selectedAmbassador,
  onSelectAmbassador,
  onAddToCart,
  onNavigateTab,
  onOpenAmbassadorPortal,
  notify,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [storyFilter, setStoryFilter] = useState<'all' | 'ambassador' | 'customer' | 'ueh-org'>('all');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const activeAmb = useMemo(
    () => selectedAmbassador ?? ambassadors[0] ?? null,
    [selectedAmbassador, ambassadors]
  );

  const curatedProducts = useMemo(() => {
    if (!activeAmb) return products.slice(0, 4);
    const matched = products.filter((p) => activeAmb.curatedProductIds?.includes(p.id));
    return matched.length > 0 ? matched : products.slice(0, 4);
  }, [activeAmb, products]);

  const filteredTestimonials = useMemo(() => {
    if (storyFilter === 'all') return COMMUNITY_TESTIMONIALS;
    return COMMUNITY_TESTIMONIALS.filter((t) => t.filterGroup === storyFilter);
  }, [storyFilter]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      notify('success', 'Đã sao chép mã Đại sứ', `Mã đối tác ${code} (-5%) đã được lưu vào bộ nhớ tạm.`);
      window.setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      notify('info', 'Mã ưu đãi đối tác', `Hãy dùng mã ${code} để nhận ưu đãi -5% tại giỏ hàng.`);
    }
  };

  return (
    <div className="space-y-12 pb-6">
      {/* SECTION 1: HERO & AMBASSADOR SHOWCASE CARDS */}
      <section className="space-y-6">
        <div className="rounded-[26px] border-2 border-slate-300 bg-[#f7f7f9] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-slate-300 text-xs font-extrabold text-[#14121a] shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#5e27f7]" />
                <span>Mạng lưới Đại sứ &amp; Khách hàng Lotus Shop</span>
              </div>
              <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#14121a] leading-[1.12] tracking-tight">
                Kết Nối Đúng Góc Đại Sứ,{' '}
                <span className="text-[#5e27f7]">Nhận Ưu Đãi -5%</span> &amp; Lan Tỏa Quỹ Xanh
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Chọn CLB Sinh viên UEH hoặc KOC sống xanh bạn tin tưởng để mở ngay bộ sưu tập Sen
                tuyển chọn, áp dụng chiết khấu đối tác tự động tại giỏ hàng và đóng góp hoa hồng
                minh bạch cho cộng đồng.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateTab('gift-service')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#ffce2b] hover:bg-[#f5c218] text-[#14121a] text-sm font-extrabold border-2 border-[#14121a]/15 shadow-sm transition-colors"
              >
                <Gift className="w-4 h-4" />
                Đặt Set Quà Doanh Nghiệp
              </button>
              <button
                type="button"
                onClick={onOpenAmbassadorPortal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#14121a] hover:bg-[#2a2735] text-white text-sm font-bold shadow-sm transition-colors"
              >
                <Award className="w-4 h-4 text-[#ffce2b]" />
                Vào Portal Đại Sứ
              </button>
            </div>
          </div>
        </div>

        {/* 3 Ambassador Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ambassadors.map((amb, idx) => {
            const theme = ACCENT_CARD_HEADERS[idx % ACCENT_CARD_HEADERS.length];
            const isSelected = activeAmb?.code === amb.code;
            const curatedCount =
              amb.curatedProductIds?.length ||
              products.filter((p) => amb.curatedProductIds?.includes(p.id)).length;

            return (
              <div
                key={amb.id}
                className={`rounded-[26px] border-2 bg-white overflow-hidden transition-all shadow-sm hover:shadow-md flex flex-col ${
                  isSelected ? theme.borderActive : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                {/* Top Outcrowd Header Strip */}
                <div
                  className="px-5 py-4 text-white flex items-center justify-between"
                  style={{ background: theme.gradient }}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    <Sparkles className="w-3.5 h-3.5" />
                    {amb.segment}
                  </span>
                  {isSelected && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ffce2b] text-[#14121a] text-[11px] font-extrabold">
                      Đang chọn
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={resolveAmbassadorAvatar(amb)}
                        alt={amb.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-300 shadow-sm shrink-0 bg-slate-100"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-[#14121a] leading-snug">
                          {amb.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
                          Đối tác chính thức Lotus B2A2C
                        </p>
                      </div>
                    </div>

                    {/* Promo Code Box */}
                    <div className="rounded-2xl border-2 border-slate-300 bg-[#f7f7f9] px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Mã ưu đãi đối tác
                        </p>
                        <p className="font-mono text-sm font-extrabold text-[#5e27f7]">
                          {amb.code}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(amb.code)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-slate-300 hover:border-[#5e27f7] text-xs font-bold text-[#14121a] transition-colors"
                      >
                        {copiedCode === amb.code ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-500" />
                            Chép mã
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{amb.bio}</p>

                    {/* Metrics Badges */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-[#ff559d]/30 bg-[#ff559d]/10 px-3 py-2 text-center">
                        <p className="font-display text-base font-extrabold text-[#d6337c]">
                          -{amb.partnerDiscountRate}%
                        </p>
                        <p className="text-[11px] font-semibold text-slate-700">Ưu đãi cho Khách</p>
                      </div>
                      <div className="rounded-xl border border-[#5e27f7]/30 bg-[#5e27f7]/10 px-3 py-2 text-center">
                        <p className="font-display text-base font-extrabold text-[#5e27f7]">
                          {curatedCount} tuyệt phẩm
                        </p>
                        <p className="text-[11px] font-semibold text-slate-700">
                          Quỹ hoa hồng {amb.commissionRate}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => onSelectAmbassador(amb, false)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                        isSelected
                          ? 'bg-[#5e27f7] text-white shadow-sm'
                          : 'bg-[#14121a] hover:bg-[#5e27f7] text-white'
                      }`}
                    >
                      <Store className="w-4 h-4" />
                      {isSelected ? `Đang mở Góc ${amb.code}` : `Kích hoạt Mã ${amb.code} (-5%)`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAmbassador(amb, false);
                        onNavigateTab('gift-service');
                      }}
                      className="w-full py-2 px-4 rounded-xl border-2 border-slate-300 hover:border-[#fa7921] bg-white text-xs font-bold text-[#14121a] inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Gift className="w-3.5 h-3.5 text-[#fa7921]" />
                      Đặt Set Quà Sự Kiện qua {amb.code}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: LIVE CURATED STOREFRONT OF SELECTED AMBASSADOR */}
      {activeAmb && (
        <section className="rounded-[26px] border-2 border-slate-300 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <img
                src={resolveAmbassadorAvatar(activeAmb)}
                alt={activeAmb.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-[#5e27f7] shadow-sm"
              />
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#5e27f7]/10 text-[#5e27f7] text-[11px] font-extrabold">
                  GÓC TUYỂN CHỌN ĐẠI SỨ • {activeAmb.code}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#14121a] mt-1">
                  Bộ Sưu Tập Sen Được {activeAmb.name} Đề Xuất
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectAmbassador(activeAmb, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5e27f7] hover:bg-[#4918d4] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors self-start md:self-auto"
            >
              Mở toàn bộ tại Cửa hàng Sen
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {curatedProducts.map((product) => {
              const discountedPrice = Math.round(
                product.price * (1 - activeAmb.partnerDiscountRate / 100)
              );
              return (
                <div
                  key={product.id}
                  className="group rounded-2xl border-2 border-slate-300 bg-[#f7f7f9] hover:bg-white hover:border-[#5e27f7] overflow-hidden transition-all flex flex-col"
                >
                  <div
                    onClick={() => setDetailProduct(product)}
                    className="relative aspect-[4/3] bg-white overflow-hidden cursor-pointer border-b border-slate-200"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#14121a]/85 text-white text-[10px] font-bold">
                      {product.category}
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2 py-1 rounded-full bg-[#ffce2b] text-[#14121a] text-[10px] font-extrabold">
                      -{activeAmb.partnerDiscountRate}%
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3
                        onClick={() => setDetailProduct(product)}
                        className="font-display text-sm font-bold text-[#14121a] line-clamp-2 cursor-pointer hover:text-[#5e27f7]"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-200">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-display text-base font-extrabold text-[#5e27f7]">
                            {discountedPrice.toLocaleString('vi-VN')}đ
                          </span>
                          <span className="ml-1.5 text-[11px] text-slate-400 line-through">
                            {product.price.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          Còn {product.stock}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(product, 1)}
                          className="flex-1 py-2 px-3 rounded-xl bg-[#14121a] hover:bg-[#5e27f7] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Thêm giỏ hàng
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailProduct(product)}
                          className="py-2 px-3 rounded-xl border-2 border-slate-300 bg-white hover:border-[#14121a] text-xs font-bold text-[#14121a]"
                        >
                          Chi tiết
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: COMMUNITY TESTIMONIALS (FILTERABLE MASONRY) */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff559d]/10 border border-[#ff559d]/25 text-xs font-extrabold text-[#d6337c]">
              <HeartHandshake className="w-3.5 h-3.5" />
              Tiếng nói từ Cộng đồng B2A2C
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14121a]">
              Câu Chuyện Thực Tế Từ Đại Sứ, CLB UEH &amp; Doanh Nghiệp
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#f7f7f9] border-2 border-slate-300">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'ambassador', label: 'Đại sứ B2A' },
              { id: 'ueh-org', label: 'Đoàn / Hội UEH' },
              { id: 'customer', label: 'Khách hàng & DN' },
            ].map((tab) => {
              const active = storyFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStoryFilter(tab.id as typeof storyFilter)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#14121a] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#14121a] hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTestimonials.map((story) => {
            const tone = TESTIMONIAL_ACCENT[story.accentTone];
            const relatedAmb = ambassadors.find((a) => a.code === story.relatedAmbassadorCode);
            return (
              <div
                key={story.id}
                className="rounded-[24px] border-2 border-slate-300 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`h-2 w-full ${tone.topBar}`} />
                  <div className="p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${tone.pill}`}
                      >
                        {story.highlightMetric}
                      </span>
                      <Quote className="w-5 h-5 text-slate-300 shrink-0" />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">“{story.quote}”</p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#f7f7f9] border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#14121a] truncate">
                      {story.author}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{story.roleLabel}</p>
                  </div>
                  {relatedAmb && (
                    <button
                      type="button"
                      onClick={() => onSelectAmbassador(relatedAmb, false)}
                      className={`shrink-0 text-xs font-extrabold ${tone.metric} hover:underline inline-flex items-center gap-1`}
                    >
                      Góc {relatedAmb.code}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: 3-STEP ONBOARDING JOURNEY */}
      <section className="rounded-[26px] border-2 border-slate-300 bg-[#f7f7f9] p-6 sm:p-8 space-y-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-extrabold text-[#14121a]">
            <Users className="w-3.5 h-3.5 text-[#5e27f7]" />
            Quy trình kết nối 3 chiều B2A2C
          </div>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14121a]">
            Đồng Hành Dễ Dàng Cho Cả Khách Mua Lẫn Đại Sứ Mới
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {AMBASSADOR_CUSTOMER_JOURNEY.map((step, idx) => {
            const stepColors = ['bg-[#5e27f7]', 'bg-[#ff559d]', 'bg-[#fa7921]'];
            return (
              <div
                key={step.step}
                className="rounded-2xl border-2 border-slate-300 bg-white p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#f7f7f9] border border-slate-300 text-[11px] font-bold text-slate-700">
                      {step.forWho}
                    </span>
                    <span
                      className={`w-9 h-9 rounded-xl ${
                        stepColors[idx % stepColors.length]
                      } text-white font-display text-sm font-extrabold flex items-center justify-center shadow-sm`}
                    >
                      {step.step}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#14121a] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{step.perkTag}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: OUTCROWD CTA BANNER */}
      <section
        className="rounded-[26px] p-6 sm:p-10 text-white border-2 border-[#14121a]/15 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        style={{
          background:
            'linear-gradient(125deg, #14121a 0%, #3d12c6 45%, #5e27f7 75%, #ff559d 100%)',
        }}
      >
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#ffce2b] text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            Sẵn sàng hợp tác cùng Lotus Shop
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
            Khởi Tạo Góc Tuyển Chọn Hoặc Đặt Set Quà Mang Dấu Ấn Riêng Ngay Hôm Nay
          </h2>
          <p className="text-sm text-white/85">
            Hỗ trợ CLB Sinh viên UEH, KOC sống xanh và Doanh nghiệp đồng hành lan tỏa giá trị sản
            phẩm Sen Việt thuần tự nhiên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('gift-service')}
            className="px-5 py-3 rounded-full bg-[#ffce2b] hover:bg-[#f5c218] text-[#14121a] text-sm font-extrabold shadow-sm transition-colors"
          >
            Thiết kế Set Quà ngay
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('b2a-impact')}
            className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-bold border border-white/30 transition-colors"
          >
            Xem Hiệu quả B2A
          </button>
        </div>
      </section>

      <ProductDetailModal
        product={detailProduct}
        relatedProducts={products
          .filter((p) => p.id !== detailProduct?.id && p.category === detailProduct?.category)
          .slice(0, 3)}
        vouchers={vouchers}
        selectedAmbassador={activeAmb}
        cartQuantity={cart.find((item) => item.productId === detailProduct?.id)?.quantity ?? 0}
        onClose={() => setDetailProduct(null)}
        onSelectProduct={(product) => setDetailProduct(product)}
        onAddToCart={(product, qty = 1) => onAddToCart(product, qty)}
      />
    </div>
  );
};
