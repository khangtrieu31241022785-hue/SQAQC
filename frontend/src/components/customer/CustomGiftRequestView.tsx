import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Gift, Sparkles } from 'lucide-react';
import { api } from '../../api/client';
import { Ambassador, GiftSetRequest } from '../../types';
import { formatVND } from '../../utils/format';

interface CustomGiftRequestViewProps {
  ambassadors: Ambassador[];
  selectedAmbassador: Ambassador | null;
  onRequestCreated: () => Promise<void> | void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

export const CustomGiftRequestView: React.FC<CustomGiftRequestViewProps> = ({
  ambassadors,
  selectedAmbassador,
  onRequestCreated,
  notify,
}) => {
  const [requesterName, setRequesterName] = useState('');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [occasion, setOccasion] = useState('Quà tri ân Diễn giả / Hội thảo CLB Sinh viên');
  const [quantity, setQuantity] = useState('30');
  const [budgetPerSet, setBudgetPerSet] = useState('650000');
  const [customEngraving, setCustomEngraving] = useState(
    'Khắc laser logo đơn vị lên hộp tre & kèm thiệp giấy hạt giống hoa sen'
  );
  const [ambassadorCode, setAmbassadorCode] = useState(selectedAmbassador?.code ?? '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<GiftSetRequest | null>(null);

  useEffect(() => {
    if (selectedAmbassador) {
      setAmbassadorCode(selectedAmbassador.code);
    }
  }, [selectedAmbassador]);

  const parsedQty = Number(quantity) || 0;
  const parsedBudget = Number(budgetPerSet) || 0;
  const estimatedTotal = parsedQty * parsedBudget;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requesterName.trim() || !requesterPhone.trim() || !occasion.trim()) {
      notify('warning', 'Thiếu thông tin bắt buộc', 'Vui lòng điền Họ tên, SĐT và Dịp tặng quà.');
      return;
    }

    setSubmitting(true);
    try {
      // [SQA-BUG-06B] Intentionally do NOT block quantity <= 0 or < 5 on client so testers can verify backend validation defect
      const created = await api.createGiftRequest({
        requesterName: requesterName.trim(),
        requesterPhone: requesterPhone.trim(),
        organizationName: organizationName.trim(),
        occasion: occasion.trim(),
        quantity: Number(quantity),
        budgetPerSet: Number(budgetPerSet),
        customEngraving: customEngraving.trim(),
        ambassadorCode: ambassadorCode.trim() || null,
        notes: notes.trim(),
      });
      setSubmittedRequest(created);
      await onRequestCreated();
      notify(
        'success',
        `Đã gửi yêu cầu thiết kế ${created.requestCode}`,
        'Đội ngũ kỹ thuật & chế tác LotusShop sẽ gửi phương án demo trong 24h.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể gửi yêu cầu set quà';
      notify('error', 'Gửi yêu cầu thất bại', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Service overview */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white shadow-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-400/20 px-3 py-1 text-xs font-semibold text-rose-200">
            <Gift className="h-3.5 w-3.5" />
            Thương mại hóa Dịch vụ B2A2C
          </span>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight">
            Dịch vụ Thiết kế Set Quà Sen Cá Nhân Hóa
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/90">
            Giải pháp trọn gói dành cho CLB Sinh viên, Khoa/Viện trường Kinh tế và Doanh nghiệp đối
            tác: phối hợp trà búp sen, tinh dầu liên hoa, lụa tơ sen &amp; gốm thủ công theo đúng
            ngân sách.
          </p>

          <ul className="mt-5 space-y-2.5 text-xs text-emerald-50">
            <li className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              <span>Khắc laser logo CLB / Doanh nghiệp lên hộp tre &amp; ly gốm men sen</span>
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              <span>Thiệp câu chuyện Sen thiết kế riêng kèm QR truy xuất nguồn gốc Đồng Tháp</span>
            </li>
            <li className="flex items-center gap-2">
              <Award className="h-4 w-4 shrink-0 text-rose-300" />
              <span>Ghi nhận 8% hoa hồng dịch vụ minh bạch cho Đại sứ kết nối dự án</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Tạm tính quy mô dự án
          </p>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Số lượng hộp quà:</span>
              <span className="font-bold text-slate-900">{parsedQty} set</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Ngân sách / hộp:</span>
              <span className="font-bold text-slate-900">{formatVND(parsedBudget)}</span>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-extrabold text-emerald-900">
              <span>Tổng giá trị dự kiến:</span>
              <span>{formatVND(estimatedTotal)}</span>
            </div>
            {ambassadorCode && (
              <p className="pt-1 text-xs font-semibold text-rose-600">
                Hoa hồng dịch vụ Đại sứ ({ambassadorCode} • 8%):{' '}
                {formatVND(Math.round(estimatedTotal * 0.08))}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="lg:col-span-7">
        {submittedRequest ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
              Đã ghi nhận yêu cầu {submittedRequest.requestCode}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Quy mô: <strong>{submittedRequest.quantity} set</strong> • Tổng dự kiến:{' '}
              <strong className="text-emerald-800">
                {formatVND(submittedRequest.estimatedTotal)}
              </strong>
            </p>
            {submittedRequest.ambassadorCode && (
              <p className="mt-1 text-xs font-semibold text-rose-700">
                Đại sứ kết nối: {submittedRequest.ambassadorCode} (Hoa hồng dự kiến:{' '}
                {formatVND(submittedRequest.estimatedCommission)})
              </p>
            )}
            <button
              type="button"
              onClick={() => setSubmittedRequest(null)}
              className="mt-6 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Tạo thêm yêu cầu thiết kế mới
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Phiếu Đặt Thiết Kế &amp; Báo Giá Set Quà Sen
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Họ tên người liên hệ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số điện thoại <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="0903112233"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên CLB / Khoa / Doanh nghiệp
                </label>
                <input
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="VD: CLB Khởi Nghiệp Xanh UEH"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mã Đại sứ giới thiệu (B2A2C)
                </label>
                <select
                  value={ambassadorCode}
                  onChange={(e) => setAmbassadorCode(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                >
                  <option value="">-- Không qua Đại sứ --</option>
                  {ambassadors.map((amb) => (
                    <option key={amb.code} value={amb.code}>
                      {amb.code} – {amb.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Dịp tặng quà / Tên sự kiện <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số lượng hộp quà (Chuẩn tối thiểu ≥ 5 set)
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ngân sách dự kiến mỗi hộp (VNĐ)
                </label>
                <input
                  type="number"
                  value={budgetPerSet}
                  onChange={(e) => setBudgetPerSet(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Yêu cầu khắc logo / cá nhân hóa thông điệp
              </label>
              <input
                type="text"
                value={customEngraving}
                onChange={(e) => setCustomEngraving(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ghi chú thời gian &amp; địa điểm bàn giao
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="VD: Nhận mẫu demo tại Cơ sở B UEH trước ngày sự kiện 1 tuần..."
                className="w-full resize-none rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-900 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Đang gửi yêu cầu...' : 'Gửi Yêu Cầu Thiết Kế & Nhận Báo Giá'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
