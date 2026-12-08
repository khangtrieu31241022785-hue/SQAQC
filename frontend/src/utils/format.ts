import { GiftRequestStatus, OrderStatus } from '../types';

export function formatVND(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) {
    return '0 ₫';
  }
  const sign = num < 0 ? '-' : '';
  const absRounded = Math.round(Math.abs(num));
  return `${sign}${absRounded.toLocaleString('vi-VN')} ₫`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  PENDING: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    dotClass: 'bg-amber-500',
  },
  SHIPPING: {
    label: 'Đang giao hàng',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
    dotClass: 'bg-sky-500',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  CANCELLED: {
    label: 'Đã hủy',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    dotClass: 'bg-rose-500',
  },
};

export const GIFT_STATUS_META: Record<
  GiftRequestStatus,
  { label: string; badgeClass: string }
> = {
  NEW: {
    label: 'Mới tiếp nhận',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  },
  QUOTED: {
    label: 'Đã báo giá & Demo',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
  },
  COMPLETED: {
    label: 'Hoàn thành bàn giao',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
  },
};

export const FALLBACK_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">` +
      `<rect width="600" height="600" fill="#ecfdf5"/>` +
      `<circle cx="300" cy="270" r="110" fill="#d1fae5"/>` +
      `<path d="M300 175c28 38 42 78 30 118-20-12-40-12-60 0-12-40 2-80 30-118z" fill="#f43f5e" opacity="0.75"/>` +
      `<path d="M235 230c35 12 62 40 65 78-28 5-55-5-76-28-6-18-2-36 11-50z" fill="#fb7185" opacity="0.8"/>` +
      `<path d="M365 230c-35 12-62 40-65 78 28 5 55-5 76-28 6-18 2-36-11-50z" fill="#fb7185" opacity="0.8"/>` +
      `<text x="300" y="435" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#065f46">LOTUS SHOP</text>` +
      `</svg>`
  );
