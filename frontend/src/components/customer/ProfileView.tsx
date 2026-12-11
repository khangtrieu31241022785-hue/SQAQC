import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

interface ProfileViewProps {
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

interface CustomerProfile {
  name: string;
  phone: string;
  email: string;
  address: string;
  birthday: string;
}

const EMPTY_PROFILE: CustomerProfile = {
  name: '',
  phone: '',
  email: '',
  address: '',
  birthday: '',
};

export const ProfileView: React.FC<ProfileViewProps> = ({ notify }) => {
  const [profile, setProfile] = useState<CustomerProfile>(EMPTY_PROFILE);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lotusshop_customer_profile');
      if (saved) setProfile({ ...EMPTY_PROFILE, ...JSON.parse(saved) });
    } catch {
      setProfile(EMPTY_PROFILE);
    }
  }, []);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile.name.trim() || !profile.phone.trim()) {
      notify('warning', 'Thiếu thông tin bắt buộc', 'Vui lòng nhập họ tên và số điện thoại.');
      return;
    }
    setSaving(true);
    localStorage.setItem('lotusshop_customer_profile', JSON.stringify(profile));
    window.setTimeout(() => {
      setSaving(false);
      setEditing(false);
      notify('success', 'Đã cập nhật hồ sơ', 'Thông tin cá nhân đã được lưu trên thiết bị.');
    }, 350);
  };

  const update = (field: keyof CustomerProfile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'KH';

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-emerald-950 to-emerald-700 px-6 pb-6 pt-8 text-center text-white">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/30 bg-rose-400 text-2xl font-extrabold text-emerald-950 shadow-lg">
            {initials}
          </div>
          <h1 className="mt-4 text-xl font-extrabold">
            {profile.name || 'Khách hàng Lotus'}
          </h1>
          <p className="mt-1 text-xs text-emerald-100">
            Thành viên Lotus Shop
          </p>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-3">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <div>
              <p className="text-xs text-slate-500">Trạng thái tài khoản</p>
              <p className="text-sm font-bold text-slate-800">Đã xác minh</p>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 px-4 py-3">
            <span className="text-xs font-semibold text-slate-500">Điểm thân thiết</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
              120 điểm
            </span>
          </div>
        </div>
      </aside>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Thông tin tài khoản
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Hồ sơ cá nhân
            </h2>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Chỉnh sửa
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="mt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField
              icon={<UserRound className="h-4 w-4" />}
              label="Họ và tên"
              value={profile.name}
              onChange={(value) => update('name', value)}
              placeholder="Nguyễn Văn An"
              type="text"
              required
              editing={editing}
            />
            <ProfileField
              icon={<Phone className="h-4 w-4" />}
              label="Số điện thoại"
              value={profile.phone}
              onChange={(value) => update('phone', value)}
              placeholder="0901234567"
              type="tel"
              required
              editing={editing}
            />
            <ProfileField
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              value={profile.email}
              onChange={(value) => update('email', value)}
              placeholder="ban@example.com"
              type="email"
              editing={editing}
            />
            <ProfileField
              icon={<CalendarDays className="h-4 w-4" />}
              label="Ngày sinh"
              value={profile.birthday}
              onChange={(value) => update('birthday', value)}
              type="date"
              editing={editing}
            />
          </div>

          <div className="mt-5">
            <ProfileField
              icon={<MapPin className="h-4 w-4" />}
              label="Địa chỉ"
              value={profile.address}
              onChange={(value) => update('address', value)}
              placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
              type="text"
              editing={editing}
            />
          </div>

          {editing && (
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-stone-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
};

interface ProfileFieldProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type: string;
  required?: boolean;
  editing: boolean;
}

const ProfileField: React.FC<ProfileFieldProps> = ({
  icon,
  label,
  value,
  onChange,
  placeholder,
  type,
  required,
  editing,
}) => (
  <div>
    <label className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-600">
      <span className="text-emerald-700">{icon}</span>
      {label}
      {required && <span className="text-rose-500">*</span>}
    </label>
    {editing ? (
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
      />
    ) : (
      <div className="min-h-[46px] rounded-xl bg-stone-50 px-4 py-3 text-sm font-medium text-slate-700">
        {value || <span className="text-slate-400">Chưa cập nhật</span>}
      </div>
    )}
  </div>
);
