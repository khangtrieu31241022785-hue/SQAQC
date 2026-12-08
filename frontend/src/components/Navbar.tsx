import React from 'react';
import {
  Award,
  Flower2,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { Ambassador, AppRole } from '../types';

interface NavbarProps {
  role: AppRole;
  onRoleChange: (role: AppRole) => void;
  cartCount: number;
  onOpenCart: () => void;
  onRequestReset: () => void;
  isResetting: boolean;
  selectedAmbassador?: Ambassador | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  role,
  onRoleChange,
  cartCount,
  onOpenCart,
  onRequestReset,
  isResetting,
  selectedAmbassador,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white shadow-sm ring-1 ring-emerald-900/15">
            <Flower2 className="h-5 w-5 text-rose-300" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                LOTUS SHOP
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                B2A2C • Release v1.0 (Beta)
              </span>
              {role === 'customer' && selectedAmbassador && (
                <span className="hidden items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 lg:inline-flex">
                  <Award className="h-3 w-3" />
                  Đại sứ: {selectedAmbassador.code}
                </span>
              )}
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              Thương mại Sen &amp; Thiên nhiên • Business → Ambassador → Customer
            </p>
          </div>
        </div>

        {/* 3-Role Switcher (B2A2C) */}
        <div
          className="order-3 flex w-full items-center justify-center rounded-xl bg-stone-100 p-1 sm:order-2 sm:w-auto"
          role="tablist"
          aria-label="Chuyển đổi góc nhìn B2A2C"
        >
          <button
            type="button"
            onClick={() => onRoleChange('customer')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              role === 'customer'
                ? 'bg-white text-emerald-900 shadow-sm ring-1 ring-emerald-900/5'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Store className="h-4 w-4 text-emerald-700" />
            <span>Khách hàng</span>
          </button>

          <button
            type="button"
            onClick={() => onRoleChange('ambassador')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              role === 'ambassador'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award
              className={`h-4 w-4 ${role === 'ambassador' ? 'text-rose-100' : 'text-rose-600'}`}
            />
            <span>Đại sứ (B2A)</span>
          </button>

          <button
            type="button"
            onClick={() => onRoleChange('admin')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              role === 'admin'
                ? 'bg-emerald-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck
              className={`h-4 w-4 ${role === 'admin' ? 'text-emerald-300' : 'text-slate-500'}`}
            />
            <span>Quản trị (Business)</span>
          </button>
        </div>

        {/* Utility Actions */}
        <div className="order-2 flex items-center gap-2.5 sm:order-3">
          <button
            type="button"
            onClick={onRequestReset}
            disabled={isResetting}
            title="Khôi phục 8 sản phẩm Sen, 2 voucher, 3 Đại sứ, 4 đơn hàng và 2 yêu cầu set quà mẫu"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/50 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <RotateCcw className={`h-4 w-4 text-emerald-700 ${isResetting ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Reset Dữ liệu Mẫu</span>
            <span className="md:hidden">Reset</span>
          </button>

          {role === 'customer' && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Mở giỏ hàng"
              className="relative inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-400 px-1.5 text-[11px] font-extrabold text-slate-950">
                {cartCount}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
