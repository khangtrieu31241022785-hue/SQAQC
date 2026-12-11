import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  PauseCircle,
  Percent,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import { api } from '../../api/client';
import { AdminAmbassador } from '../../types';
import { formatVND } from '../../utils/format';
import { ConfirmModal } from '../ConfirmModal';

interface AmbassadorManagementProps {
  ambassadors: AdminAmbassador[];
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export const AmbassadorManagement: React.FC<AmbassadorManagementProps> = ({
  ambassadors,
  loading,
  onChanged,
  notify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const [statusTarget, setStatusTarget] = useState<AdminAmbassador | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [editingRate, setEditingRate] = useState<AdminAmbassador | null>(null);
  const [commissionInput, setCommissionInput] = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [rateError, setRateError] = useState<string | null>(null);
  const [savingRate, setSavingRate] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ambassadors.filter((a) => {
      if (statusFilter === 'ACTIVE' && !a.active) return false;
      if (statusFilter === 'INACTIVE' && a.active) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.segment.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q)
      );
    });
  }, [ambassadors, search, statusFilter]);

  const totals = useMemo(() => {
    return ambassadors.reduce(
      (acc, a) => {
        if (a.active) acc.activeCount++;
        acc.completedRevenue += Number(a.completedNetRevenue || 0);
        acc.totalPayout += Number(a.totalPayoutEligible || 0);
        acc.pendingCommission += Number(a.pendingCommission || 0);
        return acc;
      },
      { activeCount: 0, completedRevenue: 0, totalPayout: 0, pendingCommission: 0 }
    );
  }, [ambassadors]);

  const openCommissionModal = (amb: AdminAmbassador) => {
    setEditingRate(amb);
    setCommissionInput(String(amb.commissionRate));
    setDiscountInput(String(amb.partnerDiscountRate));
    setRateError(null);
  };

  const handleSaveCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    const comm = Number(commissionInput);
    const disc = Number(discountInput);
    if (Number.isNaN(comm) || comm < 0 || comm > 50) {
      setRateError('Tỷ lệ hoa hồng phải nằm trong khoảng 0% – 50%.');
      return;
    }
    if (Number.isNaN(disc) || disc < 0 || disc > 30) {
      setRateError('Tỷ lệ ưu đãi khách hàng phải nằm trong khoảng 0% – 30%.');
      return;
    }

    setSavingRate(true);
    setRateError(null);
    try {
      const updated = await api.updateAdminAmbassadorCommission(editingRate.id, comm, disc);
      notify(
        'success',
        `Đã cập nhật chính sách cho ${updated.code}`,
        `Hoa hồng ${updated.commissionRate}% • Ưu đãi khách hàng -${updated.partnerDiscountRate}%`
      );
      setEditingRate(null);
      await onChanged();
    } catch (err) {
      setRateError(err instanceof Error ? err.message : 'Không thể cập nhật tỷ lệ hoa hồng');
    } finally {
      setSavingRate(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!statusTarget) return;
    setUpdatingStatus(true);
    try {
      const nextActive = !statusTarget.active;
      const updated = await api.updateAdminAmbassadorStatus(statusTarget.id, nextActive);
      notify(
        'success',
        nextActive
          ? `Đã kích hoạt Đại sứ ${updated.code}`
          : `Đã tạm dừng Đại sứ ${updated.code}`,
        updated.name
      );
      setStatusTarget(null);
      await onChanged();
    } catch (err) {
      notify(
        'error',
        'Cập nhật trạng thái thất bại',
        err instanceof Error ? err.message : 'Không thể cập nhật trạng thái Đại sứ'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* BLOCK 1: 4 B2A2C Ambassador KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#6f6d78]">
            <span>Đại sứ đang hoạt động</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f3eeff] text-[#5e27f7]">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-semibold text-[#14121a]">
            {totals.activeCount}{' '}
            <span className="text-sm font-normal text-[#6f6d78]">/ {ambassadors.length} đối tác</span>
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#6f6d78]">
            <span>Doanh số Hoàn thành B2A</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111827] text-[#ffce2b]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-semibold text-[#14121a]">
            {formatVND(totals.completedRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#6f6d78]">
            <span>Tổng quỹ Hoa hồng khả dụng</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffeef5] text-[#ff559d]">
              <Coins className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-semibold text-[#ff559d]">
            {formatVND(totals.totalPayout)}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
          <div className="flex items-center justify-between text-xs font-medium text-[#6f6d78]">
            <span>Hoa hồng chờ đối soát</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fff8db] text-[#8a6100]">
              <Percent className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-semibold text-[#8a6100]">
            {formatVND(totals.pendingCommission)}
          </p>
        </div>
      </section>

      {/* BLOCK 2: Filter Toolbar */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-[#14121a]">
              Danh sách Đại sứ &amp; Đối soát Hoa hồng B2A2C
            </h2>
            <p className="mt-0.5 text-xs text-[#6f6d78]">
              Theo dõi doanh số thực thu từ đơn Hoàn thành, điều chỉnh tỷ lệ hoa hồng và duyệt trạng thái đối tác.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f6d78]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã, tên Đại sứ, SĐT..."
                className="w-full rounded-xl border border-gray-200 bg-[#f7f7f9] py-2 pl-9 pr-3 text-sm text-[#14121a] placeholder-[#9e9ca8] outline-none transition focus:border-[#5e27f7] focus:bg-white"
              />
            </div>

            <div className="inline-flex rounded-xl bg-[#f5f5f7] p-1">
              {(
                [
                  { id: 'ALL', label: 'Tất cả' },
                  { id: 'ACTIVE', label: 'Hoạt động' },
                  { id: 'INACTIVE', label: 'Tạm dừng' },
                ] as { id: StatusFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                    statusFilter === opt.id
                      ? 'bg-[#111827] text-white shadow-sm'
                      : 'text-[#6f6d78] hover:text-[#14121a]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 3: Full-Width Ambassadors Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-[#f7f7f9] text-[11px] font-semibold uppercase tracking-wider text-[#6f6d78]">
                <th className="px-5 py-3.5">Đại sứ &amp; Mã định danh</th>
                <th className="px-4 py-3.5 text-center">Chính sách B2A</th>
                <th className="px-4 py-3.5 text-center">Đơn giới thiệu</th>
                <th className="px-4 py-3.5 text-right">Doanh thu Hoàn thành</th>
                <th className="px-4 py-3.5 text-right">Quỹ Hoa hồng</th>
                <th className="px-4 py-3.5 text-center">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [1, 2, 3].map((n) => (
                  <tr key={n}>
                    <td colSpan={7} className="px-5 py-3">
                      <div className="h-14 animate-pulse rounded-xl bg-[#f5f5f7]" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <Award className="mx-auto h-10 w-10 text-[#9e9ca8]" />
                    <p className="mt-2.5 text-sm font-medium text-[#14121a]">
                      Không tìm thấy Đại sứ phù hợp
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((amb) => (
                  <tr key={amb.id} className="transition hover:bg-[#f7f7f9]/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={amb.avatarUrl || '/images/lotus-favicon.svg?v=6'}
                          alt={amb.name}
                          className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#f3eeff]"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold text-[#5e27f7]">
                              {amb.code}
                            </span>
                            <span className="rounded-full bg-[#fff8db] px-2 py-0.5 text-[10px] font-semibold text-[#8a6100]">
                              {amb.tier}
                            </span>
                          </div>
                          <p className="mt-0.5 font-medium text-[#14121a]">{amb.name}</p>
                          <p className="text-[11px] text-[#6f6d78]">
                            {amb.segment} • {amb.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="inline-flex flex-col items-center gap-1">
                        <span className="rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-xs font-semibold text-[#c81e68]">
                          Hoa hồng {amb.commissionRate}%
                        </span>
                        <span className="text-[11px] text-[#6f6d78]">
                          Ưu đãi KH: -{amb.partnerDiscountRate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center text-xs">
                      <p className="font-semibold text-[#14121a]">
                        {amb.totalReferredOrders} đơn bán lẻ
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6f6d78]">
                        {amb.completedOrdersCount} xong • {amb.pendingOrdersCount} chờ •{' '}
                        {amb.giftRequestsCount} set quà
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right font-display font-semibold text-[#14121a]">
                      {formatVND(amb.completedNetRevenue)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <p className="font-display font-semibold text-[#ff559d]">
                        {formatVND(amb.totalPayoutEligible)}
                      </p>
                      <p className="text-[11px] text-[#6f6d78]">
                        Bán lẻ: {formatVND(amb.earnedCommission)}
                        {amb.giftServiceCommission > 0
                          ? ` • Quà: ${formatVND(amb.giftServiceCommission)}`
                          : ''}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-center">
                      {amb.active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e9fbf2] px-2.5 py-0.5 text-xs font-medium text-[#0d7a4b] ring-1 ring-[#b5ebd0]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#12a163]" />
                          Hoạt động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff559d]" />
                          Tạm dừng
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openCommissionModal(amb)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#14121a] transition hover:border-[#5e27f7] hover:text-[#5e27f7]"
                        >
                          <Percent className="h-3.5 w-3.5" />
                          <span>Tỷ lệ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusTarget(amb)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                            amb.active
                              ? 'border-[#fbc7de] bg-white text-[#c81e68] hover:bg-[#ffeef5]'
                              : 'border-[#b5ebd0] bg-[#e9fbf2] text-[#0d7a4b] hover:bg-[#111827] hover:text-white'
                          }`}
                        >
                          {amb.active ? (
                            <>
                              <PauseCircle className="h-3.5 w-3.5" />
                              <span>Tạm dừng</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Kích hoạt</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Commission Rate Edit Modal */}
      {editingRate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0b14]/55 p-4 backdrop-blur-sm"
          onClick={() => setEditingRate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-[0_28px_80px_rgba(17,14,32,0.28)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#14121a]">
                  Điều chỉnh tỷ lệ Hoa hồng B2A
                </h3>
                <p className="text-xs text-[#6f6d78]">
                  {editingRate.code} • {editingRate.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRate(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-[#14121a] transition hover:bg-[#111827] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCommission} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14121a]">
                  Tỷ lệ Hoa hồng Đại sứ (%) <span className="text-[#ff559d]">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  required
                  value={commissionInput}
                  onChange={(e) => setCommissionInput(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                />
                <p className="mt-1 text-[11px] text-[#6f6d78]">
                  Tính trên doanh thu thực thu của đơn hàng Hoàn thành (0% – 50%).
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14121a]">
                  Ưu đãi giảm giá cho Khách hàng (%) <span className="text-[#ff559d]">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  step="0.5"
                  required
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                />
              </div>

              {rateError && (
                <p className="rounded-xl bg-[#ffeef5] px-3.5 py-2 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de]">
                  {rateError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  disabled={savingRate}
                  onClick={() => setEditingRate(null)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-[#14121a] hover:bg-[#f7f7f9]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingRate}
                  className="rounded-xl bg-[#111827] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#231f31] disabled:opacity-60"
                >
                  {savingRate ? 'Đang lưu...' : 'Lưu chính sách'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(statusTarget)}
        title={
          statusTarget?.active
            ? `Tạm dừng Đại sứ ${statusTarget.code}?`
            : `Kích hoạt lại Đại sứ ${statusTarget?.code ?? ''}?`
        }
        description={
          statusTarget?.active
            ? 'Mã giới thiệu của Đại sứ này sẽ tạm thời không áp dụng được trên giỏ hàng mới cho tới khi được kích hoạt lại.'
            : 'Đại sứ sẽ được hiển thị trở lại trong hệ sinh thái B2A2C và tiếp tục nhận ghi nhận hoa hồng.'
        }
        confirmText={statusTarget?.active ? 'Xác nhận tạm dừng' : 'Kích hoạt ngay'}
        cancelText="Hủy bỏ"
        variant={statusTarget?.active ? 'danger' : 'primary'}
        isLoading={updatingStatus}
        onConfirm={() => void handleConfirmToggleStatus()}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
};
