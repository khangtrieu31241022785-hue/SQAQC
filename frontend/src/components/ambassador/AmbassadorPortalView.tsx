import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Coins,
  Copy,
  ExternalLink,
  Gift,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../api/client';
import { Ambassador, AmbassadorDashboard } from '../../types';
import {
  formatDateTime,
  formatVND,
  GIFT_STATUS_META,
  ORDER_STATUS_META,
} from '../../utils/format';

interface AmbassadorPortalViewProps {
  ambassadors: Ambassador[];
  onOpenStorefrontAsCustomer: (amb: Ambassador) => void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

export const AmbassadorPortalView: React.FC<AmbassadorPortalViewProps> = ({
  ambassadors,
  onOpenStorefrontAsCustomer,
  notify,
}) => {
  const [selectedCode, setSelectedCode] = useState<string>('AMB-UEHGREEN');
  const [dashboard, setDashboard] = useState<AmbassadorDashboard | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadDashboard = useCallback(
    async (code: string) => {
      if (!code) return;
      setLoading(true);
      try {
        // [DEF-AC-009] Fetches any ambassador's financial & order dashboard without token verification in v1.0 Beta
        const res = await api.getAmbassadorDashboard(code);
        setDashboard(res);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Không thể tải Dashboard Đại sứ';
        notify('error', 'Lỗi tải dữ liệu Đại sứ', msg);
      } finally {
        setLoading(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    if (ambassadors.length > 0 && !ambassadors.some((a) => a.code === selectedCode)) {
      setSelectedCode(ambassadors[0].code);
    }
  }, [ambassadors, selectedCode]);

  useEffect(() => {
    void loadDashboard(selectedCode);
  }, [selectedCode, loadDashboard]);

  const handleCopyCode = () => {
    if (!dashboard) return;
    void navigator.clipboard?.writeText(dashboard.ambassador.code);
    notify(
      'success',
      `Đã sao chép mã ${dashboard.ambassador.code}`,
      'Gửi mã này cho khách hàng hoặc CLB để nhận ưu đãi 5% và ghi nhận hoa hồng.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Ambassador Switcher & Profile Header */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-950 via-rose-900 to-emerald-950 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {dashboard && (
              <img
                src={dashboard.ambassador.avatarUrl}
                alt={dashboard.ambassador.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-rose-300/60"
              />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-rose-200">
                  <Award className="h-3.5 w-3.5" />
                  Portal Đại sứ Thương hiệu B2A2C
                </span>
                {dashboard && (
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200 ring-1 ring-amber-300/40">
                    {dashboard.tier} • Hoa hồng {dashboard.ambassador.commissionRate}%
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                {dashboard ? dashboard.ambassador.name : 'Đang tải hồ sơ Đại sứ...'}
              </h1>
              {dashboard && (
                <p className="mt-1 text-xs text-rose-100/85">
                  Mã định danh: <strong className="font-mono">{dashboard.ambassador.code}</strong> •
                  SĐT đăng ký: <strong className="font-mono">{dashboard.ambassador.phone}</strong> •{' '}
                  {dashboard.ambassador.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              aria-label="Chọn tài khoản Đại sứ"
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-sm outline-none focus:border-rose-300 sm:text-sm"
            >
              {ambassadors.map((amb) => (
                <option key={amb.code} value={amb.code} className="text-slate-900">
                  {amb.code} – {amb.name}
                </option>
              ))}
            </select>

            {dashboard && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Mã</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStorefrontAsCustomer(dashboard.ambassador)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Xem Góc Tuyển Chọn</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading || !dashboard ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white" />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Doanh thu Đơn Hoàn Thành
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {formatVND(dashboard.completedNetRevenue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tổng giá trị gộp giới thiệu: {formatVND(dashboard.referredGrossSubtotal)}
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-rose-900">
                  Hoa hồng Bán lẻ ({dashboard.ambassador.commissionRate}%)
                </span>
                <Coins className="h-4 w-4 text-rose-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-rose-700">
                {formatVND(dashboard.earnedCommission)}
              </p>
              <p className="mt-1 text-xs text-rose-800/80">
                {dashboard.completedOrdersCount} hoàn thành • {dashboard.pendingOrdersCount} đang xử
                lý • {dashboard.cancelledOrdersCount} đã hủy
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Hoa hồng Dịch vụ Set Quà (8%)
                </span>
                <Gift className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {formatVND(dashboard.giftServiceCommission)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {dashboard.referredGiftRequests.length} dự án quà tặng CLB / Doanh nghiệp
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-900">
                  Tổng Quỹ Hoa hồng Khả dụng
                </span>
                <ShoppingBag className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-800">
                {formatVND(dashboard.totalPayoutEligible)}
              </p>
              <p className="mt-1 text-xs text-emerald-800/80">
                Cộng gộp bán lẻ + dự án set quà thiết kế riêng
              </p>
            </div>
          </div>

          {/* Referred Retail Orders */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">
              Đơn hàng Khách mua qua mã {dashboard.ambassador.code} ({dashboard.totalReferredOrders})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Theo dõi trạng thái đơn hàng, doanh thu thực thu và mức hoa hồng ghi nhận trên từng đơn.
            </p>

            {dashboard.referredOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Chưa có đơn hàng nào gắn mã Đại sứ này.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Mã đơn</th>
                      <th className="py-2.5 pr-4">Khách hàng</th>
                      <th className="py-2.5 pr-4">Tạm tính</th>
                      <th className="py-2.5 pr-4">Thực thu</th>
                      <th className="py-2.5 pr-4">Trạng thái</th>
                      <th className="py-2.5 text-right">Hoa hồng ghi nhận</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {dashboard.referredOrders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <tr key={order.id}>
                          <td className="py-3 pr-4 font-bold text-slate-900">{order.orderCode}</td>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-800">{order.customerName}</p>
                            <p className="font-mono text-xs text-slate-500">
                              {order.customerPhone} • {formatDateTime(order.createdAt)}
                            </p>
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{formatVND(order.subtotal)}</td>
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {formatVND(order.finalTotal)}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                              {meta.label}
                            </span>
                          </td>
                          <td className="py-3 text-right font-bold text-rose-700">
                            {formatVND(order.commissionAmount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Referred Custom Gift Set Projects */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">
              Dự án Set Quà Sen Thiết Kế Riêng do Đại sứ Kết nối (
              {dashboard.referredGiftRequests.length})
            </h2>
            {dashboard.referredGiftRequests.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Chưa có yêu cầu thiết kế set quà sự kiện nào gắn mã Đại sứ này.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {dashboard.referredGiftRequests.map((req) => {
                  const meta = GIFT_STATUS_META[req.status];
                  return (
                    <div
                      key={req.id}
                      className="rounded-xl border border-stone-200 bg-stone-50/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-800">
                          {req.requestCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">{req.occasion}</h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Đơn vị: <strong>{req.organizationName || req.requesterName}</strong> ({req.quantity}{' '}
                        set × {formatVND(req.budgetPerSet)})
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-stone-200/80 pt-2.5 text-xs">
                        <span className="text-slate-600">
                          Tổng dự án: <strong>{formatVND(req.estimatedTotal)}</strong>
                        </span>
                        <span className="font-bold text-rose-700">
                          Hoa hồng 8%: {formatVND(req.estimatedCommission)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
