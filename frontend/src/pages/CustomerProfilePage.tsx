import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  LogIn,
  MapPin,
  Package,
  PackageSearch,
  Phone,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import {
  Ambassador,
  AuthUser,
  CartItem,
  CustomerTab,
  Order,
  OrderStatus,
  Product,
  Voucher,
} from '../types';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatDateTime,
  formatVND,
  ORDER_STATUS_META,
} from '../utils/format';

interface CustomerProfilePageProps {
  currentUser: AuthUser | null;
  products: Product[];
  vouchers: Voucher[];
  selectedAmbassador: Ambassador | null;
  cartItems: CartItem[];
  onRequestLogin?: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onOpenCart?: () => void;
  onOrderCancelled: () => Promise<void> | void;
  onNavigateTab: (tab: CustomerTab) => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

type OrderFilter = 'ALL' | OrderStatus;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const CustomerProfilePage: React.FC<CustomerProfilePageProps> = ({
  currentUser,
  products,
  vouchers,
  selectedAmbassador,
  cartItems,
  onRequestLogin,
  onAddToCart,
  onOpenCart,
  onOrderCancelled,
  onNavigateTab,
  notify,
}) => {
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderFilter>('ALL');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadMyOrders = useCallback(async () => {
    if (!currentUser) {
      setMyOrders([]);
      setOrdersError(null);
      return;
    }
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const list = await api.getMyOrders();
      setMyOrders(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải lịch sử đơn hàng cá nhân';
      setOrdersError(msg);
    } finally {
      setLoadingOrders(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadMyOrders();
  }, [loadMyOrders]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const activeVouchers = useMemo(
    () => vouchers.filter((v) => v.active),
    [vouchers]
  );

  const cartStats = useMemo(() => {
    let totalQty = 0;
    let totalAmount = 0;
    for (const item of cartItems) {
      totalQty += item.quantity;
      totalAmount += item.price * item.quantity;
    }
    return { totalQty, totalAmount };
  }, [cartItems]);

  const insights = useMemo(() => {
    const statusCounts: Record<OrderStatus, number> = {
      PENDING: 0,
      SHIPPING: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    let totalSpent = 0;
    let totalSaved = 0;

    for (const order of myOrders) {
      statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;
      if (order.status !== 'CANCELLED') {
        totalSpent += order.finalTotal ?? 0;
        totalSaved += order.discountAmount ?? 0;
      }
    }

    return {
      totalOrders: myOrders.length,
      completedCount: statusCounts.COMPLETED,
      totalSpent,
      totalSaved,
      statusCounts,
    };
  }, [myOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return myOrders;
    return myOrders.filter((o) => o.status === statusFilter);
  }, [myOrders, statusFilter]);

  const handleCopyVoucher = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      notify('success', `Đã sao chép mã ${code}`, 'Áp dụng mã này ngay trong giỏ hàng khi thanh toán.');
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2200);
    } catch {
      notify('info', `Mã ưu đãi ${code}`, 'Nhập trực tiếp mã này trong giỏ hàng.');
    }
  };

  const handleReorder = (order: Order) => {
    let addedCount = 0;
    let unavailableCount = 0;

    for (const item of order.items) {
      if (!item.productId) {
        unavailableCount += 1;
        continue;
      }
      const liveProd = productMap.get(item.productId);
      if (!liveProd || liveProd.stock <= 0) {
        unavailableCount += 1;
        continue;
      }
      onAddToCart(liveProd, 1);
      addedCount += 1;
    }

    if (addedCount === 0) {
      notify(
        'warning',
        'Không thể mua lại đơn hàng này',
        'Các sản phẩm trong đơn hiện tạm hết hàng hoặc không còn kinh doanh.'
      );
    } else if (unavailableCount > 0) {
      notify(
        'info',
        `Đã thêm ${addedCount} sản phẩm vào giỏ`,
        `${unavailableCount} sản phẩm còn lại hiện đã hết hàng.`
      );
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.customerCancelOrder(cancelTarget.id);
      notify(
        'success',
        `Đã hủy đơn ${cancelTarget.orderCode}`,
        'Đơn hàng đã được cập nhật trạng thái và hoàn lại tồn kho.'
      );
      setCancelTarget(null);
      await loadMyOrders();
      await onOrderCancelled();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể hủy đơn hàng';
      notify('error', 'Hủy đơn thất bại', msg);
    } finally {
      setCancelling(false);
    }
  };

  const renderRightWalletRail = () => (
    <aside className="space-y-5">
      {/* Current Cart Snapshot */}
      <div className="rounded-[24px] bg-[#f7f7f9] p-5 ring-1 ring-[#ecebf0]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5e27f7]">
            <ShoppingBag className="h-4 w-4" />
            Giỏ hàng hiện tại
          </span>
          <span className="rounded-full bg-[#ffce2b] px-2.5 py-0.5 text-xs font-bold text-[#14121a]">
            {cartStats.totalQty} sản phẩm
          </span>
        </div>

        <p className="mt-3 font-display text-2xl font-medium text-[#14121a]">
          {formatVND(cartStats.totalAmount)}
        </p>
        <p className="mt-1 text-xs text-[#6f6d78]">
          {cartStats.totalQty > 0
            ? 'Tạm tính trước khi áp dụng mã ưu đãi & đối tác.'
            : 'Chưa có sản phẩm nào trong giỏ hàng của bạn.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="btn-dark-pill flex-1 justify-center !py-2.5 !text-xs"
            >
              <span>Mở giỏ hàng</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="btn-outline-pill flex-1 justify-center !py-2.5 !text-xs"
          >
            <span>Thêm sản phẩm</span>
          </button>
        </div>
      </div>

      {/* Active Ambassador Card */}
      <div className="rounded-[24px] bg-white p-5 ring-1 ring-[#ecebf0] shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ff559d]">
          <Award className="h-4 w-4" />
          <span>Đại sứ đồng hành</span>
        </div>

        {selectedAmbassador ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={selectedAmbassador.avatarUrl}
                alt={selectedAmbassador.name}
                className="h-11 w-11 rounded-2xl object-cover ring-2 ring-[#ff6bab]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-semibold text-[#14121a]">
                  {selectedAmbassador.name}
                </p>
                <p className="font-mono text-xs font-bold text-[#5e27f7]">
                  {selectedAmbassador.code} • Giảm {selectedAmbassador.partnerDiscountRate}%
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('ambassadors')}
              className="w-full rounded-[12px] bg-[#ffeef5] px-3 py-2 text-xs font-semibold text-[#d42672] transition hover:bg-[#fcd5e6]"
            >
              Xem bộ sưu tập Đại sứ chọn
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <p className="text-xs leading-relaxed text-[#6f6d78]">
              Chọn một Đại sứ Xanh để tự động nhận ưu đãi đối tác khi đặt mua sản phẩm Sen hoặc Set Quà.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('ambassadors')}
              className="btn-outline-pill w-full justify-center !py-2 !text-xs"
            >
              <span>Chọn Đại sứ đồng hành</span>
            </button>
          </div>
        )}
      </div>

      {/* Active Vouchers Wallet */}
      <div className="rounded-[24px] bg-white p-5 ring-1 ring-[#ecebf0] shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#14121a]">
            <Tag className="h-4 w-4 text-[#5e27f7]" />
            Ví ưu đãi khả dụng
          </span>
          <span className="rounded-full bg-[#f3eeff] px-2.5 py-0.5 text-[11px] font-semibold text-[#5e27f7]">
            {activeVouchers.length} mã
          </span>
        </div>

        {activeVouchers.length > 0 ? (
          <div className="mt-3.5 space-y-2.5">
            {activeVouchers.map((voucher) => {
              const isCopied = copiedCode === voucher.code;
              return (
                <div
                  key={voucher.id}
                  className="rounded-[16px] bg-[#f7f7f9] p-3 ring-1 ring-[#ecebf0]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#0d0b14] px-2.5 py-1 font-mono text-xs font-bold text-[#ffce2b]">
                      {voucher.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyVoucher(voucher.code)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14121a] ring-1 ring-[#e2e1e8] transition hover:border-[#5e27f7] hover:text-[#5e27f7]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Chép mã</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6f6d78]">
                    {voucher.description}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#5e27f7]">
                    {voucher.minOrderAmount > 0
                      ? `Đơn tối thiểu ${formatVND(voucher.minOrderAmount)}`
                      : 'Áp dụng cho mọi đơn hàng'}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#6f6d78]">
            Hiện chưa có mã ưu đãi nào đang kích hoạt.
          </p>
        )}
      </div>
    </aside>
  );

  /* ==================== GUEST VIEW ==================== */
  if (!currentUser) {
    return (
      <div className="space-y-8 py-2">
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="relative overflow-hidden rounded-[28px] bg-[#f7f7f9] p-6 sm:p-9 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#5e27f7] shadow-sm">
              <User className="h-3.5 w-3.5 text-[#ff559d]" />
              <span>Hồ sơ Khách hàng &amp; Thống kê Mua sắm</span>
            </div>

            <h1 className="mt-4 font-display text-[clamp(28px,4vw,46px)] font-light leading-[1.14] tracking-[-1.4px] text-[#14121a]">
              Không Gian Cá Nhân Hóa
              <br />
              Cho Trải Nghiệm Mua Sắm Sen
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#6f6d78] sm:text-[15px]">
              Đăng nhập tài khoản khách hàng để xem tổng chi tiêu, mức ưu đãi đã tiết kiệm, theo dõi
              hành trình từng đơn hàng và đặt lại sản phẩm yêu thích chỉ với một chạm.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] bg-white p-4 ring-1 ring-[#ecebf0]">
                <TrendingUp className="h-5 w-5 text-[#5e27f7]" />
                <p className="mt-2.5 font-display text-sm font-semibold text-[#14121a]">
                  Thống kê chi tiêu thực
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6f6d78]">
                  Tổng hợp số đơn hoàn thành và khoản tiết kiệm từ mã ưu đãi.
                </p>
              </div>
              <div className="rounded-[20px] bg-white p-4 ring-1 ring-[#ecebf0]">
                <RotateCcw className="h-5 w-5 text-[#ff559d]" />
                <p className="mt-2.5 font-display text-sm font-semibold text-[#14121a]">
                  Mua lại trong 1 chạm
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6f6d78]">
                  Thêm nhanh các sản phẩm từng mua vào giỏ theo tồn kho hiện tại.
                </p>
              </div>
              <div className="rounded-[20px] bg-white p-4 ring-1 ring-[#ecebf0]">
                <Wallet className="h-5 w-5 text-[#fa7921]" />
                <p className="mt-2.5 font-display text-sm font-semibold text-[#14121a]">
                  Ví ưu đãi &amp; Đại sứ
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#6f6d78]">
                  Lưu trữ mã khuyến mãi đang mở và mã Đại sứ đồng hành.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {onRequestLogin && (
                <button
                  type="button"
                  onClick={onRequestLogin}
                  className="btn-violet"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Đăng nhập / Đăng ký tài khoản</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigateTab('lookup')}
                className="btn-outline-pill"
              >
                <PackageSearch className="h-4 w-4 text-[#5e27f7]" />
                <span>Tra cứu đơn bằng SĐT</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('products')}
                className="btn-outline-pill"
              >
                <Sparkles className="h-4 w-4 text-[#ff559d]" />
                <span>Khám phá Cửa hàng Sen</span>
              </button>
            </div>
          </section>

          <div className="lg:col-span-4">{renderRightWalletRail()}</div>
        </div>
      </div>
    );
  }

  /* ==================== AUTHENTICATED VIEW ==================== */
  return (
    <div className="space-y-8 py-2">
      {/* 1. Profile Hero Card */}
      <section className="rounded-[28px] bg-gradient-to-br from-[#5e27f7] via-[#4c1ae1] to-[#3d12c6] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-[#ffce2b] font-display text-2xl font-bold text-[#14121a] shadow-md sm:h-20 sm:w-20">
              {getInitials(currentUser.fullName || currentUser.username)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#ffce2b]">
                  <Sparkles className="h-3 w-3" />
                  Thành viên Lotus Shop
                </span>
                <span className="rounded-full bg-[#ff6bab] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {currentUser.role}
                </span>
              </div>
              <h1 className="mt-2 truncate font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
                {currentUser.fullName}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/80">
                <span>@{currentUser.username}</span>
                {currentUser.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#ffce2b]" />
                    {currentUser.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="inline-flex items-center gap-2 rounded-[13px] bg-white px-4 py-2.5 text-xs font-semibold text-[#14121a] shadow-sm transition hover:bg-[#ffce2b]"
            >
              <ShoppingBag className="h-4 w-4 text-[#5e27f7]" />
              <span>Mua sắm tiếp</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('gift-service')}
              className="inline-flex items-center gap-2 rounded-[13px] border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Gift className="h-4 w-4 text-[#ffce2b]" />
              <span>Đặt Set Quà</span>
            </button>
            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 rounded-[13px] bg-[#0d0b14] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1e1a2b]"
              >
                <span>Giỏ hàng ({cartStats.totalQty})</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Snappy Shopping Insights (4 Real KPI Cards) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[24px] bg-[#ffce2b] p-5 text-[#14121a] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
              Tổng đơn đã đặt
            </span>
            <Package className="h-4 w-4 opacity-75" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight">
            {insights.totalOrders}
          </p>
          <p className="mt-1 text-xs opacity-80">
            Đơn gắn với tài khoản @{currentUser.username}
          </p>
        </div>

        <div className="rounded-[24px] bg-[#f7f7f9] p-5 text-[#14121a] ring-1 ring-[#ecebf0]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6f6d78]">
              Đơn hoàn thành
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#14121a]">
            {insights.completedCount}
          </p>
          <p className="mt-1 text-xs text-[#6f6d78]">
            {insights.statusCounts.PENDING > 0
              ? `${insights.statusCounts.PENDING} đơn đang chờ xác nhận`
              : 'Đã giao dịch thành công'}
          </p>
        </div>

        <div className="rounded-[24px] bg-[#f7f7f9] p-5 text-[#14121a] ring-1 ring-[#ecebf0]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6f6d78]">
              Tổng giá trị mua sắm
            </span>
            <TrendingUp className="h-4 w-4 text-[#5e27f7]" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#5e27f7]">
            {formatVND(insights.totalSpent)}
          </p>
          <p className="mt-1 text-xs text-[#6f6d78]">Tính trên các đơn không hủy</p>
        </div>

        <div className="rounded-[24px] bg-[#ff6bab] p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
              Ưu đãi đã tiết kiệm
            </span>
            <Wallet className="h-4 w-4 text-white/90" />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight">
            {formatVND(insights.totalSaved)}
          </p>
          <p className="mt-1 text-xs text-white/90">Từ voucher &amp; mã Đại sứ</p>
        </div>
      </section>

      {/* 3. Main Split: Personal Orders (8 cols) + Wallet Rail (4 cols) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[#f7f7f9] p-4 ring-1 ring-[#ecebf0]">
            <div>
              <h2 className="font-display text-xl font-medium text-[#14121a]">
                Lịch sử đơn hàng cá nhân
              </h2>
              <p className="text-xs text-[#6f6d78]">
                Hiển thị {filteredOrders.length} / {myOrders.length} đơn hàng
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadMyOrders()}
              disabled={loadingOrders}
              className="inline-flex items-center gap-1.5 rounded-[12px] bg-white px-3 py-2 text-xs font-semibold text-[#14121a] ring-1 ring-[#e2e1e8] transition hover:border-[#5e27f7] hover:text-[#5e27f7] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'Tất cả', count: myOrders.length },
                { id: 'PENDING', label: 'Chờ xác nhận', count: insights.statusCounts.PENDING },
                { id: 'SHIPPING', label: 'Đang giao', count: insights.statusCounts.SHIPPING },
                { id: 'COMPLETED', label: 'Hoàn thành', count: insights.statusCounts.COMPLETED },
                { id: 'CANCELLED', label: 'Đã hủy', count: insights.statusCounts.CANCELLED },
              ] as { id: OrderFilter; label: string; count: number }[]
            ).map((pill) => {
              const active = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#0d0b14] text-white shadow-sm'
                      : 'bg-[#f7f7f9] text-[#6f6d78] ring-1 ring-[#ecebf0] hover:bg-white hover:text-[#14121a]'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-[#14121a]'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Orders List */}
          {loadingOrders ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-[24px] bg-[#f7f7f9] p-5 ring-1 ring-[#ecebf0]"
                />
              ))}
            </div>
          ) : ordersError ? (
            <div className="rounded-[24px] border border-[#fbc7de] bg-[#ffeef5] p-6 text-center">
              <p className="text-sm font-semibold text-[#14121a]">{ordersError}</p>
              <button
                type="button"
                onClick={() => void loadMyOrders()}
                className="btn-dark-pill mt-4 !py-2 !px-4 !text-xs"
              >
                Thử tải lại
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-[#d8d6e2] bg-[#f7f7f9] px-6 py-12 text-center">
              <Package className="mx-auto h-10 w-10 text-[#9e9ca8]" />
              <h3 className="mt-3 font-display text-lg font-medium text-[#14121a]">
                {myOrders.length === 0
                  ? 'Bạn chưa có đơn hàng nào'
                  : 'Không có đơn hàng ở trạng thái này'}
              </h3>
              <p className="mt-1 text-xs text-[#6f6d78]">
                {myOrders.length === 0
                  ? 'Khám phá bộ sưu tập sản phẩm Sen để đặt đơn đầu tiên hoặc tra cứu đơn cũ bằng số điện thoại.'
                  : 'Chọn "Tất cả" để xem toàn bộ lịch sử mua sắm của bạn.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {myOrders.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('products')}
                    className="btn-violet !py-2.5 !px-4 !text-xs"
                  >
                    Mua sắm ngay
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStatusFilter('ALL')}
                    className="btn-dark-pill !py-2 !px-4 !text-xs"
                  >
                    Xem tất cả đơn
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                return (
                  <article
                    key={order.id}
                    className="rounded-[24px] bg-white p-5 ring-1 ring-[#ecebf0] shadow-sm transition hover:ring-[#d6d3e3]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0eff5] pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#14121a]">
                            {order.orderCode}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                            {statusMeta.label}
                          </span>
                          {order.voucherCode && (
                            <span className="rounded-full bg-[#f3eeff] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#5e27f7]">
                              {order.voucherCode}
                            </span>
                          )}
                          {order.ambassadorCode && (
                            <span className="rounded-full bg-[#ffeef5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#d42672]">
                              {order.ambassadorCode}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#6f6d78]">
                          Đặt lúc {formatDateTime(order.createdAt)}
                        </p>
                        {order.customerAddress && (
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6f6d78]">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5e27f7]" />
                            <span>{order.customerAddress}</span>
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] font-medium text-[#6f6d78]">Thành tiền</p>
                        <p className="font-display text-xl font-semibold text-[#14121a]">
                          {formatVND(order.finalTotal)}
                        </p>
                        {order.discountAmount > 0 && (
                          <p className="text-[11px] font-medium text-emerald-700">
                            Đã giảm {formatVND(order.discountAmount)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    <div className="mt-4 space-y-2.5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-[16px] bg-[#f7f7f9] p-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={item.productImageUrl || FALLBACK_PRODUCT_IMAGE}
                              alt={item.productName}
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (img.src !== FALLBACK_PRODUCT_IMAGE) {
                                  img.src = FALLBACK_PRODUCT_IMAGE;
                                }
                              }}
                              className="h-11 w-11 shrink-0 rounded-xl object-cover bg-white"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#14121a] sm:text-sm">
                                {item.productName}
                              </p>
                              <p className="text-[11px] text-[#6f6d78]">
                                {formatVND(item.unitPrice)} × {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-xs font-bold text-[#14121a]">
                            {formatVND(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#f7f7f9] px-3.5 py-2 text-xs font-semibold text-[#14121a] ring-1 ring-[#e2e1e8] transition hover:border-[#5e27f7] hover:bg-white hover:text-[#5e27f7]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Mua lại</span>
                      </button>

                      {order.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#ffeef5] px-3.5 py-2 text-xs font-semibold text-[#d42672] transition hover:bg-[#fcd5e6]"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Hủy đơn</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="lg:col-span-4">{renderRightWalletRail()}</div>
      </div>

      {/* Portal Cancel Confirmation Modal */}
      {cancelTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#100d1c]/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => !cancelling && setCancelTarget(null)}
          >
            <div
              className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-[0_28px_80px_rgba(0,0,0,0.22)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ffeef5] text-[#ff559d]">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-medium text-[#14121a]">
                      Xác nhận hủy đơn {cancelTarget.orderCode}?
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#6f6d78]">
                      Đơn hàng đang chờ xác nhận sẽ chuyển sang trạng thái Đã hủy và tự động hoàn lại tồn kho sản phẩm.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  disabled={cancelling}
                  aria-label="Đóng hộp thoại hủy đơn"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-[#14121a] transition hover:bg-[#0d0b14] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  disabled={cancelling}
                  className="btn-outline-pill !py-2 !px-4 !text-sm"
                >
                  Giữ lại đơn
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmCancel()}
                  disabled={cancelling}
                  className="rounded-[13px] bg-[#ff559d] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#e63e87] disabled:opacity-60"
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy đơn'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
