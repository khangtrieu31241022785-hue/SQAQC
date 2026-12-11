import React, { useState } from 'react';
import { Award, CheckCircle2, FileText, Gift, XCircle } from 'lucide-react';
import { api } from '../../api/client';
import { GiftRequestStatus, GiftSetRequest } from '../../types';
import { formatDateTime, formatVND, GIFT_STATUS_META } from '../../utils/format';

interface GiftRequestManagementProps {
  giftRequests: GiftSetRequest[];
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

export const GiftRequestManagement: React.FC<GiftRequestManagementProps> = ({
  giftRequests,
  loading,
  onChanged,
  notify,
}) => {
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const handleStatusChange = async (req: GiftSetRequest, status: GiftRequestStatus) => {
    setUpdatingId(req.id);
    try {
      const updated = await api.updateGiftRequestStatus(req.id, status);
      await onChanged();
      notify('success', `Đã cập nhật ${updated.requestCode}`, `Trạng thái: ${updated.statusLabel}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể cập nhật trạng thái';
      notify('error', 'Cập nhật thất bại', msg);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">
          Quản lý Yêu cầu Thiết kế Set Quà Sen (B2A2C Service)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Điều phối báo giá, dựng mẫu khắc logo và bàn giao dự án quà tặng cho CLB, Khoa/Viện &amp; Doanh nghiệp.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-stone-200 bg-white" />
          ))}
        </div>
      ) : giftRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Gift className="mx-auto h-10 w-10 text-stone-300" />
          <p className="mt-3 text-sm font-bold text-slate-900">Chưa có yêu cầu set quà nào</p>
        </div>
      ) : (
        <div className="space-y-4">
          {giftRequests.map((req) => {
            const meta = GIFT_STATUS_META[req.status];
            const busy = updatingId === req.id;

            return (
              <div
                key={req.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 bg-stone-50/70 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-extrabold text-emerald-900">
                      {req.requestCode}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    {req.ambassadorCode && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200">
                        <Award className="h-3 w-3" />
                        Đại sứ: {req.ambassadorCode} (HH 8%: {formatVND(req.estimatedCommission)})
                      </span>
                    )}
                    <span className="text-xs text-slate-500">{formatDateTime(req.createdAt)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {req.status === 'NEW' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(req, 'QUOTED')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Gửi Báo giá &amp; Demo</span>
                      </button>
                    )}
                    {(req.status === 'NEW' || req.status === 'QUOTED') && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusChange(req, 'COMPLETED')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Nghiệm thu Bàn giao</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusChange(req, 'CANCELLED')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Hủy</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 p-5 lg:grid-cols-12">
                  <div className="space-y-1 text-xs text-slate-600 lg:col-span-4">
                    <p className="text-sm font-bold text-slate-900">{req.requesterName}</p>
                    {req.organizationName && (
                      <p className="font-semibold text-emerald-800">{req.organizationName}</p>
                    )}
                    <p className="font-mono text-slate-700">SĐT: {req.requesterPhone}</p>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 lg:col-span-5">
                    <p className="text-sm font-semibold text-slate-900">{req.occasion}</p>
                    {req.customEngraving && <p>Cá nhân hóa: {req.customEngraving}</p>}
                    {req.notes && <p className="italic text-slate-500">Ghi chú: {req.notes}</p>}
                  </div>

                  <div className="flex flex-col justify-center rounded-xl bg-stone-50 p-3 text-right lg:col-span-3">
                    <p className="text-xs text-slate-500">
                      {req.quantity} set × {formatVND(req.budgetPerSet)}
                    </p>
                    <p className="mt-1 text-base font-extrabold text-emerald-900">
                      {formatVND(req.estimatedTotal)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
