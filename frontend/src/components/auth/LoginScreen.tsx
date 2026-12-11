import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../../api/client';
import { AuthTokenResponse } from '../../types';
import { LotusLineIcon, LotusLogo } from '../LotusLogo';
import { AnimatedLotusArtwork } from './AnimatedLotusArtwork';

interface LoginScreenProps {
  onAuthenticated: (auth: AuthTokenResponse) => void;
  onBackToStore?: () => void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onAuthenticated,
  onBackToStore,
  notify,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotNotice(false);

    if (mode === 'login') {
      const trimmedId = identifier.trim();
      if (!trimmedId || !password) {
        setError('Vui lòng nhập đầy đủ Email hoặc tên đăng nhập và Mật khẩu.');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Pure real-world login: send ONLY username/email & password; Backend resolves role & issues JWT
        const res = await api.login({ username: trimmedId, password });
        const roleLabel =
          res.user.role === 'ADMIN'
            ? 'Quản trị hệ thống'
            : res.user.role === 'AMBASSADOR'
              ? 'Đại sứ Thương hiệu'
              : 'Khách hàng';
        notify('success', `Xin chào, ${res.user.fullName}!`, `Đã đăng nhập với vai trò ${roleLabel}.`);
        onAuthenticated(res);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Email/tên đăng nhập hoặc mật khẩu không chính xác.'
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!fullName.trim() || !phone.trim() || !identifier.trim() || !password) {
      setError('Vui lòng điền đầy đủ thông tin để đăng ký tài khoản.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.register({
        username: identifier.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
      });
      notify(
        'success',
        'Đăng ký tài khoản thành công',
        `Chào mừng ${res.user.fullName} đến với LotusShop!`
      );
      onAuthenticated(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể đăng ký tài khoản. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white text-[#111827]">
      {/* ==================== LEFT FORM COLUMN (~60% Desktop, 100% Mobile) ==================== */}
      <main className="relative flex min-h-screen w-full flex-col bg-white lg:w-[60%]">
        {/* Top-Left Unified Brand Logo + Subtle Return to Store Link */}
        <header className="flex items-center justify-between px-7 pt-7 sm:px-10 sm:pt-8">
          <button
            type="button"
            onClick={onBackToStore}
            className="brand-logo inline-flex items-center transition hover:opacity-80"
            aria-label="Trang chủ lotus"
          >
            <LotusLogo size="md" />
          </button>

          {onBackToStore && (
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#6B7280] transition hover:bg-[#F5F3FF] hover:text-[#6D28D9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Về Cửa hàng</span>
            </button>
          )}
        </header>

        {/* Centered Vertical & Horizontal Auth Block */}
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-[400px]">
            {/* Minimalist Thin-Stroke Lotus Emblem + Bold Heading + Unified System Subtitle */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F3FF] text-[#6D28D9] ring-1 ring-[#EDE9FE]">
                <LotusLineIcon className="h-6 w-6" strokeWidth={1.7} />
              </div>

              <h1 className="mt-4 font-display text-[26px] font-bold tracking-[-0.6px] text-[#111827] sm:text-[28px]">
                {mode === 'login' ? 'Chào mừng trở lại' : 'Đăng ký tài khoản'}
              </h1>

              <p className="mt-1.5 text-[13.5px] text-[#6B7280]">
                {mode === 'login'
                  ? 'Đăng nhập vào hệ sinh thái LotusShop'
                  : 'Tạo tài khoản Khách hàng để mua sắm tại LotusShop'}
              </p>
            </div>

            {/* Unified Real Auth Form (Anti-autofill enabled, no role sent from client) */}
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="mt-7 space-y-4"
              noValidate
            >
              {mode === 'register' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lotus-register-fullname"
                      className="mb-1.5 block text-xs font-semibold text-[#111827]"
                    >
                      Họ và tên
                    </label>
                    <input
                      id="lotus-register-fullname"
                      name="lotus_register_fullname"
                      type="text"
                      required
                      autoComplete="off"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Nhập họ và tên"
                      className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-[14px] text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lotus-register-phone"
                      className="mb-1.5 block text-xs font-semibold text-[#111827]"
                    >
                      Số điện thoại
                    </label>
                    <input
                      id="lotus-register-phone"
                      name="lotus_register_phone"
                      type="tel"
                      required
                      autoComplete="off"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Nhập số điện thoại"
                      className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-[14px] text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="lotus-login-identifier"
                  className="mb-1.5 block text-xs font-semibold text-[#111827]"
                >
                  {mode === 'login' ? 'Email hoặc tên đăng nhập' : 'Tên đăng nhập'}
                </label>
                <input
                  id="lotus-login-identifier"
                  name="lotus_account_identifier"
                  type="text"
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={
                    mode === 'login'
                      ? 'Nhập email hoặc tên đăng nhập'
                      : 'Nhập tên đăng nhập mong muốn'
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-[14px] text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/15"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="lotus-login-password"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    Mật khẩu
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setForgotNotice((prev) => !prev)}
                      className="text-xs font-medium text-[#6D28D9] underline-offset-4 transition hover:text-[#7C3AED] hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="lotus-login-password"
                    name="lotus_login_field"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Nhập mật khẩu"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-4 pr-11 text-[14px] text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#6B7280] transition hover:bg-[#F5F3FF] hover:text-[#6D28D9]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {forgotNotice && (
                <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#5B21B6]">
                  Vui lòng liên hệ bộ phận Quản trị LotusShop để xác minh và cấp lại mật khẩu tài
                  khoản.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#f5c2d4] bg-[#fff2f7] px-3.5 py-3 text-xs font-medium leading-relaxed text-[#be185d]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#db2777]" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-6 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_rgba(17,24,39,0.16)] transition hover:bg-[#6D28D9] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang xác thực...</span>
                  </>
                ) : (
                  <span>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký ngay'}</span>
                )}
              </button>
            </form>

            {/* Footer Customer Registration Toggle */}
            <p className="mt-6 text-center text-[13px] text-[#6B7280]">
              {mode === 'login' ? (
                <>
                  Chưa có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                      setForgotNotice(false);
                    }}
                    className="font-semibold text-[#6D28D9] underline underline-offset-4 transition hover:text-[#7C3AED]"
                  >
                    Đăng ký ngay
                  </button>
                </>
              ) : (
                <>
                  Đã có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className="font-semibold text-[#6D28D9] underline underline-offset-4 transition hover:text-[#7C3AED]"
                  >
                    Đăng nhập
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </main>

      {/* ==================== RIGHT ANIMATED LOTUS ART PANEL (~40% Desktop, Full Height) ==================== */}
      <AnimatedLotusArtwork />
    </div>
  );
};
