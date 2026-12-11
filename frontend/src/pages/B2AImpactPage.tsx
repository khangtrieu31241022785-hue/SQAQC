import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Calculator,
  CheckCircle2,
  Coins,
  Flame,
  Gift,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  B2A_DEMAND_SEGMENTS,
  B2A_IMPACT_METRICS,
  B2A_PERFORMANCE_PRESETS,
  B2A_RESPONSE_SERIES,
  B2A_TRENDING_TAGS,
  B2AImpactMetricRow,
} from '../data/b2aPagesContent';
import { Ambassador, CustomerTab, Product, Voucher } from '../types';
import { formatVND } from '../utils/format';

interface B2AImpactPageProps {
  products: Product[];
  ambassadors: Ambassador[];
  vouchers: Voucher[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (amb: Ambassador, openProducts?: boolean) => void;
  onJumpToCategory: (category: string) => void;
  onNavigateTab: (tab: CustomerTab) => void;
  onOpenAmbassadorPortal: () => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const PARTNER_DISCOUNT_CAP = 50000;
const GIFT_SERVICE_COMMISSION_RATE = 8;

interface SvgPoint {
  x: number;
  y: number;
}

function buildSmoothPath(pts: SvgPoint[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const c = pts[i];
    const n = pts[i + 1];
    const mx = ((c.x + n.x) / 2).toFixed(1);
    d += ` C ${mx} ${c.y.toFixed(1)}, ${mx} ${n.y.toFixed(1)}, ${n.x.toFixed(1)} ${n.y.toFixed(1)}`;
  }
  return d;
}

function renderImpactArtwork(variant: B2AImpactMetricRow['artVariant']) {
  if (variant === 'lotus-carrier') {
    return (
      <svg viewBox="0 0 200 200" fill="none" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="200" fill="#3c11c4" />
        <circle cx="160" cy="60" r="24" fill="#8fa2f2" />
        <path d="M20 160 C78 128, 136 105, 198 96 L200 200 L0 200 Z" fill="#1c086e" />
        <path d="M55 96 C88 74, 132 54, 165 24 C156 66, 132 95, 98 108 Z" fill="#5b2ef0" />
        <circle cx="56" cy="96" r="14" fill="#4718d8" />
        <polygon points="42,96 26,100 42,105" fill="#fa7921" />
        <g transform="translate(88, 108) rotate(-18)">
          <rect x="0" y="8" width="54" height="48" rx="10" fill="#fa7921" />
          <path d="M16 8 C16 -4, 38 -4, 38 8" stroke="#ffce2b" strokeWidth="4" fill="none" />
          <path
            d="M27 24 C21 16, 12 20, 13 29 C14 37, 25 43, 27 45 C29 43, 40 37, 41 29 C42 20, 33 16, 27 24Z"
            fill="#fff6d6"
          />
        </g>
      </svg>
    );
  }
  if (variant === 'growth-tablet') {
    return (
      <svg viewBox="0 0 200 200" fill="none" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="200" fill="#6b78f2" />
        <g transform="translate(36, 26) rotate(-26 64 74)">
          <rect x="14" y="16" width="96" height="126" rx="16" fill="#fef9c3" transform="translate(8, 8)" />
          <rect x="14" y="16" width="96" height="126" rx="16" fill="#3a52d4" />
          <polygon points="56,46 82,60 56,74" fill="#fa7921" />
          <rect x="46" y="88" width="22" height="22" rx="4" fill="#ffce2b" />
        </g>
        <path
          d="M18 68 C58 18, 140 120, 178 75"
          stroke="#5e27f7"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M24 134 C68 92, 132 182, 184 128"
          stroke="#ff6bab"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" fill="none" className="h-full w-full" aria-hidden="true">
      <rect width="200" height="200" fill="#2d0c9c" />
      <circle cx="138" cy="116" r="54" fill="#5e6ad8" />
      <circle cx="38" cy="66" r="28" stroke="#7c5cff" strokeWidth="10" fill="#1b0763" />
      <polygon points="65,24 125,24 142,74 82,74" fill="#ffedd5" />
      <circle cx="104" cy="48" r="14" fill="#fa7921" />
      <rect x="48" y="96" width="54" height="38" rx="10" fill="#ff76b5" />
      <path
        d="M66 115 L73 122 L87 108"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const B2AImpactPage: React.FC<B2AImpactPageProps> = ({
  products,
  ambassadors,
  vouchers,
  selectedAmbassador,
  onSelectAmbassador,
  onJumpToCategory,
  onNavigateTab,
  onOpenAmbassadorPortal,
  notify,
}) => {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [responseSeriesId, setResponseSeriesId] = useState<'ambassador' | 'gift-set'>('gift-set');
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(6);

  const [perfPresetId, setPerfPresetId] = useState<string>('all');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue');
  const [activeWeekIdx, setActiveWeekIdx] = useState<number>(7);

  const [simMode, setSimMode] = useState<'retail' | 'gift-set'>('retail');
  const [simAmbassadorCode, setSimAmbassadorCode] = useState<string>(
    selectedAmbassador?.code ?? ambassadors[0]?.code ?? 'AMB-UEHGREEN'
  );
  const [simDiscountChoice, setSimDiscountChoice] = useState<'PARTNER' | string>('PARTNER');
  const [simRetailSubtotal, setSimRetailSubtotal] = useState<number>(1250000);
  const [simGiftQty, setSimGiftQty] = useState<number>(30);
  const [simGiftBudget, setSimGiftBudget] = useState<number>(650000);

  useEffect(() => {
    if (selectedAmbassador) {
      setSimAmbassadorCode(selectedAmbassador.code);
    } else if (ambassadors.length > 0 && !ambassadors.some((a) => a.code === simAmbassadorCode)) {
      setSimAmbassadorCode(ambassadors[0].code);
    }
  }, [ambassadors, selectedAmbassador, simAmbassadorCode]);

  useEffect(() => {
    if (!autoRotate) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [autoRotate]);

  const activeResponseSeries = useMemo(
    () => B2A_RESPONSE_SERIES.find((s) => s.id === responseSeriesId) ?? B2A_RESPONSE_SERIES[0],
    [responseSeriesId]
  );

  const responseGeometry = useMemo(() => {
    const padL = 38;
    const padR = 16;
    const padT = 18;
    const padB = 26;
    const w = 340 - padL - padR;
    const h = 155 - padT - padB;
    const maxY = activeResponseSeries.yAxisMax;
    const pts = activeResponseSeries.points.map((pt, idx) => {
      const x = padL + (idx / Math.max(1, activeResponseSeries.points.length - 1)) * w;
      const y = padT + h - (pt.value / maxY) * h;
      return { ...pt, x, y };
    });
    const linePath = buildSmoothPath(pts);
    const areaPath =
      pts.length > 0
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + h).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + h).toFixed(1)} Z`
        : '';
    const yTicks = [0, 0.5, 1].map((ratio) => ({
      val: Math.round(maxY * ratio),
      y: padT + h - ratio * h,
    }));
    return { pts, linePath, areaPath, yTicks, baseY: padT + h };
  }, [activeResponseSeries]);

  const activePerfPreset = useMemo(
    () => B2A_PERFORMANCE_PRESETS.find((p) => p.id === perfPresetId) ?? B2A_PERFORMANCE_PRESETS[0],
    [perfPresetId]
  );

  const perfGeometry = useMemo(() => {
    const padL = 48;
    const padR = 22;
    const padT = 22;
    const padB = 34;
    const w = 540 - padL - padR;
    const h = 235 - padT - padB;
    const maxY =
      chartMetric === 'revenue'
        ? activePerfPreset.yAxisMaxRevenue
        : activePerfPreset.yAxisMaxOrders;

    const pts = activePerfPreset.weeklyData.map((item, idx) => {
      const val = chartMetric === 'revenue' ? item.revenueMillions : item.ordersCount;
      const x = padL + (idx / Math.max(1, activePerfPreset.weeklyData.length - 1)) * w;
      const y = padT + h - (val / maxY) * h;
      return { ...item, val, x, y };
    });

    const linePath = buildSmoothPath(pts);
    const areaPath =
      pts.length > 0
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + h).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + h).toFixed(1)} Z`
        : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const num = Math.round(maxY * ratio);
      return {
        label: chartMetric === 'revenue' ? `${num}tr` : `${num}`,
        y: padT + h - ratio * h,
      };
    });

    return { pts, linePath, areaPath, yTicks, padL, padR, padT, baseY: padT + h };
  }, [activePerfPreset, chartMetric]);

  const activeWeekPoint =
    perfGeometry.pts[activeWeekIdx] ?? perfGeometry.pts[perfGeometry.pts.length - 1];
  const prevWeekPoint = activeWeekIdx > 0 ? perfGeometry.pts[activeWeekIdx - 1] : null;
  const weekDeltaPercent =
    prevWeekPoint && prevWeekPoint.val > 0
      ? Math.round(((activeWeekPoint.val - prevWeekPoint.val) / prevWeekPoint.val) * 100)
      : null;

  const commissionRangeLabel = useMemo(() => {
    if (ambassadors.length === 0) return '10%–15%';
    const rates = ambassadors.map((a) => a.commissionRate);
    const minRate = Math.min(...rates);
    const maxRate = Math.max(...rates);
    return minRate === maxRate ? `${minRate}%` : `${minRate}%–${maxRate}%`;
  }, [ambassadors]);

  const simAmbassador = useMemo(
    () => ambassadors.find((a) => a.code === simAmbassadorCode) ?? ambassadors[0] ?? null,
    [ambassadors, simAmbassadorCode]
  );

  const activeVouchers = useMemo(() => vouchers.filter((v) => v.active), [vouchers]);

  const simulationResult = useMemo(() => {
    const partnerRate = simAmbassador?.partnerDiscountRate ?? 5;
    const retailCommissionRate = simAmbassador?.commissionRate ?? 12;

    if (simMode === 'gift-set') {
      const safeQty = Math.max(5, simGiftQty);
      const safeBudget = Math.max(150000, simGiftBudget);
      const estimatedTotal = safeQty * safeBudget;
      const ambassadorCommission = Math.round((estimatedTotal * GIFT_SERVICE_COMMISSION_RATE) / 100);
      return {
        grossAmount: estimatedTotal,
        customerDiscount: 0,
        discountRuleNote: 'Báo giá trọn gói bao gồm chế tác hộp quà & khắc biểu trưng theo yêu cầu',
        finalNetTotal: estimatedTotal,
        ambassadorCommission,
        commissionRateUsed: GIFT_SERVICE_COMMISSION_RATE,
        formulaNote: `${GIFT_SERVICE_COMMISSION_RATE}% × ${formatVND(estimatedTotal)} (Dự án Set Quà từ 5 hộp trở lên)`,
      };
    }

    let customerDiscount = 0;
    let discountRuleNote = `Ưu đãi đối tác -${partnerRate}% (tối đa ${formatVND(PARTNER_DISCOUNT_CAP)})`;

    if (simDiscountChoice === 'PARTNER') {
      customerDiscount = Math.min(
        simRetailSubtotal,
        Math.min(PARTNER_DISCOUNT_CAP, Math.round((simRetailSubtotal * partnerRate) / 100))
      );
    } else {
      const chosenVoucher = activeVouchers.find((v) => v.code === simDiscountChoice);
      if (chosenVoucher) {
        if (simRetailSubtotal < chosenVoucher.minOrderAmount) {
          customerDiscount = 0;
          discountRuleNote = `Chưa đủ đơn tối thiểu ${formatVND(chosenVoucher.minOrderAmount)} của mã ${chosenVoucher.code}`;
        } else if (chosenVoucher.discountType === 'PERCENT') {
          const raw = Math.round((simRetailSubtotal * chosenVoucher.discountValue) / 100);
          customerDiscount = Math.min(simRetailSubtotal, Math.min(raw, chosenVoucher.maxDiscount));
          discountRuleNote = `Voucher ${chosenVoucher.code}: Giảm ${chosenVoucher.discountValue}%, tối đa ${formatVND(chosenVoucher.maxDiscount)}`;
        } else {
          customerDiscount = Math.min(simRetailSubtotal, chosenVoucher.discountValue);
          discountRuleNote = `Voucher ${chosenVoucher.code}: Giảm trực tiếp ${formatVND(chosenVoucher.discountValue)}`;
        }
      }
    }

    const finalNetTotal = Math.max(0, simRetailSubtotal - customerDiscount);
    const ambassadorCommission = Math.round((finalNetTotal * retailCommissionRate) / 100);

    return {
      grossAmount: simRetailSubtotal,
      customerDiscount,
      discountRuleNote,
      finalNetTotal,
      ambassadorCommission,
      commissionRateUsed: retailCommissionRate,
      formulaNote: `${retailCommissionRate}% × ${formatVND(finalNetTotal)} (Tính trực tiếp trên giá trị đơn hoàn tất)`,
    };
  }, [
    activeVouchers,
    simAmbassador,
    simDiscountChoice,
    simGiftBudget,
    simGiftQty,
    simMode,
    simRetailSubtotal,
  ]);

  const scrollToSimulator = () => {
    const el = document.getElementById('b2a-commission-simulator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getTagToneClasses = (tone: 'violet' | 'pink' | 'yellow' | 'orange' | 'dark') => {
    switch (tone) {
      case 'violet':
        return 'bg-[#5e27f7] text-white border-[#3d12c6] hover:bg-[#4c1ae1]';
      case 'pink':
        return 'bg-[#ff559d] text-white border-[#d42672] hover:bg-[#ff6bab]';
      case 'yellow':
        return 'bg-[#ffce2b] text-[#14121a] border-[#e5b309] hover:bg-[#ffe066]';
      case 'orange':
        return 'bg-[#fa7921] text-white border-[#d95d0b] hover:bg-[#fb8d42]';
      default:
        return 'bg-[#14121a] text-white border-black hover:bg-[#3a3745]';
    }
  };

  const activeResponsePoint =
    responseGeometry.pts[activeMonthIdx] ?? responseGeometry.pts[responseGeometry.pts.length - 1];

  return (
    <div className="space-y-12 py-2">
      {/* 1. Outcrowd Indigo Hero + Inline 3D Manifesto */}
      <section
        className="relative overflow-hidden rounded-[30px] border-2 border-[#3d12c6]/40 p-7 text-white shadow-[0_28px_65px_rgba(45,12,152,0.24)] sm:p-11"
        style={{
          background: 'radial-gradient(circle at 20% 20%, #5e27f7 0%, #4315cc 55%, #2d0b9b 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#ff6bab]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#ffce2b]/20 blur-3xl"
        />

        <div className="relative z-10 space-y-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#ffce2b] backdrop-blur-sm">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Đo Lường Hiệu Quả B2A2C &amp; Đối Soát Minh Bạch</span>
              </span>

              <h1 className="mt-4 font-display text-[clamp(28px,4vw,46px)] font-light leading-[1.15] tracking-[-1.4px] text-white">
                <span>Nền Tảng B2A2C Thông Minh </span>
                <span className="mx-1 inline-flex h-9 w-9 translate-y-1.5 items-center justify-center rounded-2xl bg-white/15 p-1 ring-1 ring-white/25">
                  <svg viewBox="0 0 64 64" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path
                      d="M32 18 C22 4, 4 10, 6 28 C8 44, 28 56, 36 60 C46 52, 62 36, 58 20 C55 8, 40 6, 32 18Z"
                      fill="#fa7921"
                      transform="translate(-2, 2)"
                    />
                    <path
                      d="M34 18 C24 4, 6 10, 8 28 C10 44, 30 56, 38 60 C48 52, 64 36, 60 20 C57 8, 42 6, 34 18Z"
                      fill="#ff6bab"
                    />
                  </svg>
                </span>
                <span className="font-semibold text-[#ffce2b]">Minh Bạch Hóa Hoa Hồng Đại Sứ</span>{' '}
                <span>Và Quà Tặng </span>
                <span className="mx-1 inline-flex h-9 w-9 translate-y-1.5 items-center justify-center rounded-2xl bg-white/15 p-1 ring-1 ring-white/25">
                  <svg viewBox="0 0 64 64" fill="none" className="h-6 w-6" aria-hidden="true">
                    <defs>
                      <radialGradient id="b2aDribbbleOrb" cx="30%" cy="25%" r="70%">
                        <stop offset="0%" stopColor="#fff3b0" />
                        <stop offset="52%" stopColor="#ff6bab" />
                        <stop offset="100%" stopColor="#3d12c6" />
                      </radialGradient>
                    </defs>
                    <circle cx="32" cy="32" r="25" fill="url(#b2aDribbbleOrb)" />
                  </svg>
                </span>{' '}
                <span>Xanh Bền Vững</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                Mỗi giao dịch qua mạng lưới Đại sứ CLB Sinh viên UEH và KOC đều được ghi nhận tức
                thì: khách hàng hưởng chiết khấu đối tác trực tiếp, còn Đại sứ được đối soát hoa
                hồng chuẩn xác trên doanh thu thực thu đã hoàn thành.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-72 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/25 bg-white/15 px-3.5 py-3 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-[#ffce2b]">
                  {commissionRangeLabel}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-white/85">Hoa hồng bán lẻ</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-3.5 py-3 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-[#fcd5e6]">-5%</p>
                <p className="mt-0.5 text-[11px] font-medium text-white/85">Ưu đãi khách mua</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-3.5 py-3 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-white">8%</p>
                <p className="mt-0.5 text-[11px] font-medium text-white/85">Thưởng Set Quà B2B</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-3.5 py-3 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-white">{ambassadors.length}</p>
                <p className="mt-0.5 text-[11px] font-medium text-white/85">Đại sứ đang mở</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-white/10 px-5 py-4 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-xs text-white/90 sm:text-sm">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#ffce2b]" />
              <span>
                Dữ liệu đơn hàng và quỹ hoa hồng được <strong>cập nhật tự động</strong> và bảo mật
                riêng tư cho từng tài khoản Đại sứ.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={scrollToSimulator}
                className="inline-flex items-center gap-2 rounded-full bg-[#ffce2b] px-5 py-2.5 text-xs font-bold text-[#14121a] shadow-md transition hover:bg-[#ffe066] sm:text-sm"
              >
                <Calculator className="h-4 w-4" />
                <span>Ước tính Hoa hồng &amp; Ưu đãi</span>
              </button>

              <button
                type="button"
                onClick={onOpenAmbassadorPortal}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/25 sm:text-sm"
              >
                <Award className="h-4 w-4 text-[#ff6bab]" />
                <span>Mở Portal Đại sứ</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dual-Panel Interactive B2A Analytics & Reporting Bento */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5e27f7]/30 bg-[#5e27f7]/10 px-3.5 py-1 text-xs font-bold text-[#4c1ae1]">
              <BarChart3 className="h-3.5 w-3.5" />
              Phân tích dữ liệu Sen &amp; Báo cáo B2A2C
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-[#14121a] sm:text-4xl">
              Bức Tranh Tăng Trưởng Mạng Lưới Đại Sứ
            </h2>
          </div>
          <p className="text-xs font-medium text-[#6f6d78] sm:text-sm">
            Di chuột hoặc nhấn vào từng mốc trên biểu đồ để xem chi tiết doanh thu &amp; số đơn
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Panel: 3-Slide Interactive Deck */}
          <div
            className="flex flex-col justify-between rounded-[28px] border-2 border-slate-300 bg-white p-6 shadow-md sm:p-7 lg:col-span-5"
            onMouseEnter={() => setAutoRotate(false)}
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#ecebf0] pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffeef5] text-[#d42672] ring-1 ring-[#f8a7cb]">
                    <Flame className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#3a3745]">
                    Góc nhìn {activeSlide + 1}/3
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-[#f7f7f9] px-3 py-1 text-[11px] font-bold text-[#3a3745] transition hover:bg-slate-200"
                >
                  {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{autoRotate ? 'Đang tự chuyển' : 'Đang tạm dừng'}</span>
                </button>
              </div>

              {/* Slide 0: Crisp 2-Column Hashtag Grid */}
              {activeSlide === 0 && (
                <div className="mt-4 space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#14121a]">
                      Từ Khóa Sen Thịnh Hành Qua Đại Sứ
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6f6d78]">
                      Nhấn vào bất kỳ chủ đề nào để mở ngay danh mục sản phẩm Sen tương ứng
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 rounded-2xl border-2 border-slate-300 bg-[#f7f7f9] p-4">
                    {B2A_TRENDING_TAGS.map((item) => (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => {
                          onJumpToCategory(item.category);
                          notify(
                            'info',
                            `Khám phá chủ đề ${item.tag}`,
                            item.category === 'Tất cả'
                              ? 'Đang hiển thị toàn bộ danh mục sản phẩm Sen.'
                              : `Đã lọc theo nhóm "${item.category}".`
                          );
                        }}
                        className={`flex flex-col items-start justify-between rounded-xl border px-3.5 py-2.5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${getTagToneClasses(
                          item.tone
                        )}`}
                      >
                        <span className="text-xs font-extrabold">{item.tag}</span>
                        <span className="mt-1 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] font-bold">
                          {item.heatLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 1: Customer Segment Breakdown */}
              {activeSlide === 1 && (
                <div className="mt-4 space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#14121a]">
                      Cơ Cấu Nhu Cầu Đặt Hàng Qua Đại Sứ
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6f6d78]">
                      Tỷ trọng đóng góp theo từng phân khúc khách hàng &amp; đối tác tổ chức
                    </p>
                  </div>

                  <div className="space-y-3 rounded-2xl border-2 border-slate-300 bg-[#f7f7f9] p-4">
                    {B2A_DEMAND_SEGMENTS.map((seg) => (
                      <div key={seg.label} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold text-[#14121a]">{seg.label}</span>
                          <span className="font-display text-sm font-extrabold text-[#5e27f7]">
                            {seg.sharePercent}%
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${seg.barClass} transition-all duration-500`}
                            style={{ width: `${seg.sharePercent}%` }}
                          />
                        </div>
                        <p className="text-[11px] font-medium text-[#6f6d78]">{seg.highlight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 2: Interactive Speed Line Chart */}
              {activeSlide === 2 && (
                <div className="mt-4 space-y-3.5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#14121a]">
                      Tốc Độ Báo Giá &amp; Xử Lý Đơn B2A
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#6f6d78]">
                      {activeResponseSeries.summaryNote}
                    </p>
                  </div>

                  <div className="rounded-2xl border-2 border-[#2d0b9b] bg-[#0d0b14] p-4 text-white shadow-inner">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-xl bg-white/10 p-1">
                        {B2A_RESPONSE_SERIES.map((series) => {
                          const active = series.id === responseSeriesId;
                          return (
                            <button
                              key={series.id}
                              type="button"
                              onClick={() => setResponseSeriesId(series.id)}
                              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                active
                                  ? 'bg-[#ffce2b] text-[#14121a] shadow-sm'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {series.label}
                            </button>
                          );
                        })}
                      </div>

                      <span className="rounded-lg bg-[#ffce2b]/20 px-2.5 py-1 text-xs font-extrabold text-[#ffce2b] ring-1 ring-[#ffce2b]/40">
                        {activeResponsePoint.month}: {activeResponsePoint.displayValue}
                      </span>
                    </div>

                    <p className="mt-2.5 text-[11px] font-medium text-slate-400">
                      {activeResponseSeries.unitLabel}
                    </p>

                    <svg viewBox="0 0 340 155" className="mt-1 w-full overflow-visible">
                      <defs>
                        <linearGradient id="respAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ffce2b" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#ffce2b" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {responseGeometry.yTicks.map((tick) => (
                        <g key={tick.val}>
                          <line
                            x1={38}
                            y1={tick.y}
                            x2={324}
                            y2={tick.y}
                            stroke="rgba(255,255,255,0.14)"
                            strokeDasharray="3 4"
                          />
                          <text
                            x={30}
                            y={tick.y + 4}
                            textAnchor="end"
                            fill="#94a3b8"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {tick.val}
                            {activeResponseSeries.yUnit}
                          </text>
                        </g>
                      ))}

                      <path d={responseGeometry.areaPath} fill="url(#respAreaGrad)" />
                      <path
                        d={responseGeometry.linePath}
                        fill="none"
                        stroke="#ffce2b"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      <line
                        x1={activeResponsePoint.x}
                        y1={14}
                        x2={activeResponsePoint.x}
                        y2={responseGeometry.baseY}
                        stroke="#ffce2b"
                        strokeOpacity="0.5"
                        strokeDasharray="3 3"
                      />

                      {responseGeometry.pts.map((pt, idx) => {
                        const isSelected = idx === activeMonthIdx;
                        return (
                          <g
                            key={pt.month}
                            className="cursor-pointer"
                            onMouseEnter={() => setActiveMonthIdx(idx)}
                            onClick={() => setActiveMonthIdx(idx)}
                          >
                            <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
                            {isSelected && (
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={8}
                                fill="#ffce2b"
                                fillOpacity="0.28"
                              />
                            )}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isSelected ? 5 : 3.5}
                              fill={isSelected ? '#ffce2b' : '#0d0b14'}
                              stroke="#ffce2b"
                              strokeWidth="2.5"
                            />
                            <text
                              x={pt.x}
                              y={148}
                              textAnchor="middle"
                              fill={isSelected ? '#ffce2b' : '#94a3b8'}
                              fontSize="10.5"
                              fontWeight={isSelected ? '800' : '600'}
                            >
                              {pt.month}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              )}
            </div>

            {/* 3 Outcrowd Colored Progress Tabs (Violet, Pink, Yellow) */}
            <div className="mt-6 border-t-2 border-[#ecebf0] pt-4">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { idx: 0, label: '01. Từ khóa', activeBar: 'bg-[#5e27f7]', bgBar: 'bg-[#e1d8fc]' },
                  { idx: 1, label: '02. Cơ cấu KH', activeBar: 'bg-[#ff6bab]', bgBar: 'bg-[#fad3e4]' },
                  { idx: 2, label: '03. Tốc độ', activeBar: 'bg-[#ffce2b]', bgBar: 'bg-[#f6edc0]' },
                ].map((seg) => {
                  const isCurrent = activeSlide === seg.idx;
                  return (
                    <button
                      key={seg.idx}
                      type="button"
                      onClick={() => {
                        setActiveSlide(seg.idx);
                        setAutoRotate(false);
                      }}
                      className="group text-left"
                    >
                      <div className={`h-2.5 w-full overflow-hidden rounded-full ${seg.bgBar}`}>
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${seg.activeBar} ${
                            isCurrent ? 'w-full' : 'w-1/4 opacity-55 group-hover:w-1/2'
                          }`}
                        />
                      </div>
                      <p
                        className={`mt-1.5 text-xs font-bold ${
                          isCurrent ? 'text-[#14121a]' : 'text-[#6f6d78] group-hover:text-[#14121a]'
                        }`}
                      >
                        {seg.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Weekly Revenue & Orders Performance Chart */}
          <div className="flex flex-col justify-between rounded-[28px] border-2 border-slate-300 bg-white p-6 shadow-md sm:p-7 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 border-b-2 border-[#ecebf0] pb-4 sm:flex-row sm:items-start">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f8a7cb] bg-[#ffeef5] px-3 py-1 text-xs font-bold text-[#d42672]">
                    <Zap className="h-3.5 w-3.5" />
                    {activePerfPreset.ambassadorCodeHint}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#14121a]">
                    Biểu Đồ Hiệu Suất Đại Sứ &amp; Doanh Thu Theo Tuần
                  </h3>
                </div>

                <div className="flex flex-wrap gap-1.5 rounded-2xl border-2 border-slate-200 bg-[#f7f7f9] p-1.5">
                  {B2A_PERFORMANCE_PRESETS.map((preset) => {
                    const active = preset.id === perfPresetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPerfPresetId(preset.id);
                          setActiveWeekIdx(7);
                        }}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-[#5e27f7] text-white shadow-sm'
                            : 'text-[#3a3745] hover:bg-white hover:text-[#14121a]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border-2 border-[#f8a7cb] bg-[#ffeef5]/70 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#d42672]">
                    Tương tác Góc Tuyển Chọn
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-[#ff559d]">
                    {activePerfPreset.engagementGrowth}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#5e27f7]/35 bg-[#5e27f7]/5 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#3d12c6]">
                    Tỷ trọng Đơn qua Đại sứ
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-[#5e27f7]">
                    {activePerfPreset.referralShareGrowth}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#0d0b14] bg-[#0d0b14] px-4 py-3 text-white">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#ffce2b]">
                    <span>Đang xem: Tuần {activeWeekPoint.week}</span>
                    {weekDeltaPercent !== null && (
                      <span className="rounded-md bg-[#5e27f7]/40 px-1.5 py-0.5 text-[10px] text-[#fcd5e6]">
                        +{weekDeltaPercent}%
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-white">
                    {chartMetric === 'revenue'
                      ? `${activeWeekPoint.revenueMillions.toFixed(1)} triệu đ`
                      : `${activeWeekPoint.ordersCount} đơn hàng`}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {chartMetric === 'revenue'
                      ? `${activeWeekPoint.ordersCount} đơn • Chuyển đổi ${activeWeekPoint.conversionRate}%`
                      : `Doanh thu ${activeWeekPoint.revenueMillions.toFixed(1)}tr • Chuyển đổi ${activeWeekPoint.conversionRate}%`}
                  </p>
                </div>
              </div>

              {/* Interactive SVG Combo Bar + Smooth Area Line Chart */}
              <div className="rounded-2xl border-2 border-slate-300 bg-[#f7f7f9] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#3a3745]">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${
                        chartMetric === 'revenue' ? 'bg-[#ff559d]' : 'bg-[#5e27f7]'
                      }`}
                    />
                    <span>
                      {chartMetric === 'revenue'
                        ? 'Doanh thu qua Đại sứ (Triệu VNĐ / tuần)'
                        : 'Số lượng đơn hàng hoàn tất qua Đại sứ (Đơn / tuần)'}
                    </span>
                  </div>

                  <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setChartMetric('revenue')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        chartMetric === 'revenue'
                          ? 'bg-[#ff559d] text-white'
                          : 'text-[#6f6d78] hover:text-[#14121a]'
                      }`}
                    >
                      Doanh thu (tr đ)
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMetric('orders')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        chartMetric === 'orders'
                          ? 'bg-[#5e27f7] text-white'
                          : 'text-[#6f6d78] hover:text-[#14121a]'
                      }`}
                    >
                      Số đơn hàng
                    </button>
                  </div>
                </div>

                <svg viewBox="0 0 540 235" className="w-full overflow-visible">
                  <defs>
                    <linearGradient id="perfAreaPink" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff559d" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#ff559d" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="perfAreaViolet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5e27f7" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#5e27f7" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {perfGeometry.yTicks.map((tick) => (
                    <g key={tick.label}>
                      <line
                        x1={perfGeometry.padL}
                        y1={tick.y}
                        x2={540 - perfGeometry.padR}
                        y2={tick.y}
                        stroke="#cbd5e1"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={perfGeometry.padL - 10}
                        y={tick.y + 4}
                        textAnchor="end"
                        fill="#3a3745"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {tick.label}
                      </text>
                    </g>
                  ))}

                  {perfGeometry.pts.map((pt, idx) => {
                    const isSelected = idx === activeWeekIdx;
                    const barHeight = Math.max(4, perfGeometry.baseY - pt.y);
                    return (
                      <rect
                        key={`bar-${pt.week}`}
                        x={pt.x - 13}
                        y={pt.y}
                        width={26}
                        height={barHeight}
                        rx={6}
                        fill={
                          isSelected
                            ? chartMetric === 'revenue'
                              ? '#fcd5e6'
                              : '#ddd6fe'
                            : '#e2e8f0'
                        }
                        fillOpacity={isSelected ? 0.85 : 0.55}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setActiveWeekIdx(idx)}
                        onClick={() => setActiveWeekIdx(idx)}
                      />
                    );
                  })}

                  <path
                    d={perfGeometry.areaPath}
                    fill={chartMetric === 'revenue' ? 'url(#perfAreaPink)' : 'url(#perfAreaViolet)'}
                  />
                  <path
                    d={perfGeometry.linePath}
                    fill="none"
                    stroke={chartMetric === 'revenue' ? '#ff559d' : '#5e27f7'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <line
                    x1={activeWeekPoint.x}
                    y1={perfGeometry.padT}
                    x2={activeWeekPoint.x}
                    y2={perfGeometry.baseY}
                    stroke={chartMetric === 'revenue' ? '#ff559d' : '#5e27f7'}
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />

                  {perfGeometry.pts.map((pt, idx) => {
                    const isSelected = idx === activeWeekIdx;
                    const accent = chartMetric === 'revenue' ? '#ff559d' : '#5e27f7';
                    return (
                      <g
                        key={pt.week}
                        className="cursor-pointer"
                        onMouseEnter={() => setActiveWeekIdx(idx)}
                        onClick={() => setActiveWeekIdx(idx)}
                      >
                        <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                        {isSelected && (
                          <>
                            <circle cx={pt.x} cy={pt.y} r={10} fill={accent} fillOpacity="0.2" />
                            <rect
                              x={Math.min(Math.max(pt.x - 32, perfGeometry.padL), 454)}
                              y={Math.max(2, pt.y - 30)}
                              width={64}
                              height={20}
                              rx={6}
                              fill="#0d0b14"
                            />
                            <text
                              x={Math.min(Math.max(pt.x, perfGeometry.padL + 32), 486)}
                              y={Math.max(15, pt.y - 16)}
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="10.5"
                              fontWeight="800"
                            >
                              {chartMetric === 'revenue'
                                ? `${pt.revenueMillions.toFixed(1)}tr`
                                : `${pt.ordersCount} đơn`}
                            </text>
                          </>
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 5.5 : 4}
                          fill="#ffffff"
                          stroke={accent}
                          strokeWidth={isSelected ? '3' : '2.5'}
                        />
                        <text
                          x={pt.x}
                          y={224}
                          textAnchor="middle"
                          fill={isSelected ? accent : '#3a3745'}
                          fontSize="11.5"
                          fontWeight={isSelected ? '800' : '600'}
                        >
                          {pt.week}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-[#f7f7f9] px-4 py-3 text-xs font-medium text-[#3a3745]">
              <span>{activePerfPreset.conversionNote}</span>
              <button
                type="button"
                onClick={() => onNavigateTab('ambassadors')}
                className="inline-flex items-center gap-1 font-extrabold text-[#5e27f7] hover:text-[#ff559d]"
              >
                <span>Xem các Đại sứ tiêu biểu</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Impact Metrics (+270K / 8X / +40h) */}
      <section className="rounded-[28px] border-2 border-slate-300 bg-white p-6 shadow-md sm:p-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b309] bg-[#f6e79c] px-3.5 py-1 text-xs font-bold text-[#14121a]">
            <Sparkles className="h-3.5 w-3.5 text-[#fa7921]" />
            Chỉ số tác động thực tế
          </span>
          <h2 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-[#14121a] sm:text-4xl">
            Giá Trị Định Lượng Cho Doanh Nghiệp, Đại Sứ &amp; Khách Hàng
          </h2>
        </div>

        <div className="mt-8 space-y-5">
          {B2A_IMPACT_METRICS.map((row) => {
            const pillColor =
              row.tagTone === 'orange'
                ? 'bg-[#fa7921] text-white border-[#d95d0b]'
                : row.tagTone === 'pink'
                ? 'bg-[#ff6bab] text-white border-[#d42672]'
                : 'bg-[#5e27f7] text-white border-[#3d12c6]';

            return (
              <article
                key={row.id}
                className="grid items-center gap-6 rounded-3xl border-2 border-slate-300 bg-[#f7f7f9] p-5 shadow-sm transition hover:border-[#5e27f7] hover:bg-white hover:shadow-md sm:p-6 md:grid-cols-12"
              >
                <div className="flex items-center gap-5 md:col-span-5">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-md sm:h-28 sm:w-28">
                    {renderImpactArtwork(row.artVariant)}
                  </div>

                  <div>
                    <span
                      style={{ transform: `rotate(${row.tagTilt})` }}
                      className={`inline-block rounded-full border px-3 py-1 text-[11px] font-extrabold shadow-sm ${pillColor}`}
                    >
                      {row.tagLabel}
                    </span>
                    <p className="mt-1.5 font-display text-5xl font-extrabold tracking-tight text-[#14121a] sm:text-6xl">
                      {row.metricDisplay}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 md:col-span-7">
                  <h3 className="font-display text-xl font-bold text-[#14121a]">{row.headline}</h3>
                  <p className="text-sm leading-relaxed text-[#3a3745]">{row.description}</p>
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#5e27f7]/25 bg-white px-3.5 py-1.5 text-xs font-bold text-[#4c1ae1]">
                    <CheckCircle2 className="h-4 w-4 text-[#5e27f7]" />
                    <span>{row.highlightBadge}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Live Interactive B2A2C Commission & Partner Savings Simulator */}
      <section
        id="b2a-commission-simulator"
        className="rounded-[28px] border-2 border-[#5e27f7]/35 bg-[#f7f7f9] p-6 shadow-md sm:p-10"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5e27f7] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
              <Calculator className="h-3.5 w-3.5 text-[#ffce2b]" />
              Công cụ ước tính ưu đãi &amp; hoa hồng trực tuyến
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#14121a] sm:text-3xl">
              Tính Thử Ưu Đãi Khách Hàng &amp; Quỹ Hoa Hồng Đại Sứ
            </h2>
            <p className="mt-1.5 text-sm text-[#3a3745]">
              Dự tính ngay mức tiết kiệm cho người mua và hoa hồng thực nhận của Đại sứ cho đơn hàng
              bán lẻ hoặc dự án Set Quà sự kiện theo quy cách thực tế.
            </p>
          </div>

          <div className="inline-flex rounded-full border-2 border-slate-300 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setSimMode('retail')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                simMode === 'retail'
                  ? 'bg-[#5e27f7] text-white shadow-sm'
                  : 'text-[#3a3745] hover:bg-slate-100'
              }`}
            >
              <Store className="h-4 w-4" />
              <span>Đơn Bán lẻ Cửa hàng</span>
            </button>
            <button
              type="button"
              onClick={() => setSimMode('gift-set')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                simMode === 'gift-set'
                  ? 'bg-[#ff559d] text-white shadow-sm'
                  : 'text-[#3a3745] hover:bg-slate-100'
              }`}
            >
              <Gift className="h-4 w-4" />
              <span>Dự án Set Quà Sự kiện</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-3xl border-2 border-slate-300 bg-white p-6 shadow-md lg:col-span-7">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#3a3745]">
                1. Chọn Đại sứ đồng hành
              </label>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                {ambassadors.map((amb) => {
                  const active = simAmbassador?.code === amb.code;
                  return (
                    <button
                      key={amb.code}
                      type="button"
                      onClick={() => setSimAmbassadorCode(amb.code)}
                      className={`flex flex-col items-start rounded-2xl border-2 p-3.5 text-left transition ${
                        active
                          ? 'border-[#ff559d] bg-[#ffeef5] shadow-sm'
                          : 'border-slate-300 bg-[#f7f7f9] hover:border-[#5e27f7] hover:bg-white'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="font-mono text-xs font-extrabold text-[#d42672]">
                          {amb.code}
                        </span>
                        <span className="rounded-full bg-[#5e27f7] px-2 py-0.5 text-[10px] font-bold text-white">
                          {amb.commissionRate}%
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-xs font-bold text-[#14121a]">
                        {amb.name}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6f6d78]">{amb.segment}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {simMode === 'retail' ? (
              <>
                <div className="rounded-2xl border border-slate-300 bg-[#f7f7f9] p-4">
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="sim-retail-range"
                      className="text-xs font-extrabold uppercase tracking-wider text-[#3a3745]"
                    >
                      2. Giá trị giỏ hàng tạm tính
                    </label>
                    <span className="font-display text-lg font-extrabold text-[#5e27f7]">
                      {formatVND(simRetailSubtotal)}
                    </span>
                  </div>
                  <input
                    id="sim-retail-range"
                    type="range"
                    min={150000}
                    max={5000000}
                    step={50000}
                    value={simRetailSubtotal}
                    onChange={(e) => setSimRetailSubtotal(Number(e.target.value))}
                    className="mt-3 h-2.5 w-full cursor-pointer accent-[#5e27f7]"
                  />

                  {products.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[#6f6d78]">
                        Chọn nhanh sản phẩm:
                      </span>
                      {products.slice(0, 4).map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => setSimRetailSubtotal(prod.price)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#3a3745] shadow-sm transition hover:border-[#5e27f7] hover:text-[#5e27f7]"
                        >
                          {prod.name.split('(')[0].trim().slice(0, 24)} ({formatVND(prod.price)})
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#3a3745]">
                    3. Chế độ ưu đãi áp dụng cho khách mua
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSimDiscountChoice('PARTNER')}
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-bold transition ${
                        simDiscountChoice === 'PARTNER'
                          ? 'border-[#ff559d] bg-[#ff559d] text-white shadow-sm'
                          : 'border-slate-300 bg-white text-[#14121a] hover:border-[#ff559d]'
                      }`}
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>
                        Ưu đãi Mã Đại sứ (-{simAmbassador?.partnerDiscountRate ?? 5}%, tối đa 50k)
                      </span>
                    </button>

                    {activeVouchers.map((v) => (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => setSimDiscountChoice(v.code)}
                        className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-xs font-bold transition ${
                          simDiscountChoice === v.code
                            ? 'border-[#5e27f7] bg-[#5e27f7] text-white shadow-sm'
                            : 'border-slate-300 bg-white text-[#14121a] hover:border-[#5e27f7]'
                        }`}
                      >
                        <Tag className="h-3.5 w-3.5" />
                        <span>Voucher {v.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-300 bg-[#f7f7f9] p-4">
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="sim-gift-qty"
                      className="text-xs font-extrabold uppercase tracking-wider text-[#3a3745]"
                    >
                      2. Số lượng Set Quà Sự kiện (Tối thiểu 5 hộp)
                    </label>
                    <span className="font-display text-lg font-extrabold text-[#ff559d]">
                      {simGiftQty} hộp quà
                    </span>
                  </div>
                  <input
                    id="sim-gift-qty"
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={simGiftQty}
                    onChange={(e) => setSimGiftQty(Number(e.target.value))}
                    className="mt-3 h-2.5 w-full cursor-pointer accent-[#ff559d]"
                  />
                </div>

                <div className="rounded-2xl border border-slate-300 bg-[#f7f7f9] p-4">
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="sim-gift-budget"
                      className="text-xs font-extrabold uppercase tracking-wider text-[#3a3745]"
                    >
                      3. Ngân sách mục tiêu mỗi Set (Tối thiểu 150.000đ)
                    </label>
                    <span className="font-display text-lg font-extrabold text-[#5e27f7]">
                      {formatVND(simGiftBudget)} / hộp
                    </span>
                  </div>
                  <input
                    id="sim-gift-budget"
                    type="range"
                    min={150000}
                    max={2500000}
                    step={50000}
                    value={simGiftBudget}
                    onChange={(e) => setSimGiftBudget(Number(e.target.value))}
                    className="mt-3 h-2.5 w-full cursor-pointer accent-[#5e27f7]"
                  />
                </div>
              </div>
            )}
          </div>

          <div
            className="flex flex-col justify-between rounded-3xl border-2 border-[#3d12c6] p-6 text-white shadow-xl lg:col-span-5"
            style={{
              background:
                'radial-gradient(circle at 20% 15%, #3d12c6 0%, #1d0961 60%, #0d0b14 100%)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-[#ffce2b]" />
                  <span className="font-display text-base font-bold">
                    Bảng Tách Dòng Tiền B2A2C
                  </span>
                </div>
                {simAmbassador && (
                  <span className="rounded-full bg-[#ff6bab]/25 px-2.5 py-0.5 font-mono text-xs font-bold text-[#fcd5e6] ring-1 ring-[#ff6bab]/45">
                    {simAmbassador.code}
                  </span>
                )}
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Tổng giá trị đơn hàng:</span>
                  <span className="font-bold text-white">
                    {formatVND(simulationResult.grossAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span>Khách hàng được giảm:</span>
                  <span className="font-extrabold text-[#ffce2b]">
                    -{formatVND(simulationResult.customerDiscount)}
                  </span>
                </div>

                <p className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs leading-relaxed text-slate-200">
                  {simulationResult.discountRuleNote}
                </p>

                <div className="flex items-center justify-between border-t border-white/15 pt-2.5">
                  <span className="font-semibold text-slate-200">Tổng thanh toán thực thu:</span>
                  <span className="font-display text-xl font-extrabold text-white">
                    {formatVND(simulationResult.finalNetTotal)}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-[#ffce2b]/45 bg-white/10 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#ffce2b]">
                    Hoa hồng Đại sứ ({simulationResult.commissionRateUsed}%)
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#ffce2b]">
                    +{formatVND(simulationResult.ambassadorCommission)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium text-white/80">
                  {simulationResult.formulaNote}
                </p>
              </div>
            </div>

            {simAmbassador && (
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onSelectAmbassador(simAmbassador, true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ffce2b] px-4 py-2.5 text-xs font-extrabold text-[#14121a] transition hover:bg-[#ffe066]"
                >
                  <Store className="h-4 w-4" />
                  <span>Mua qua {simAmbassador.code}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectAmbassador(simAmbassador, false);
                    onNavigateTab('gift-service');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <Gift className="h-4 w-4 text-[#ff6bab]" />
                  <span>Đặt Set Quà B2A</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
