import React, { useMemo, useState } from 'react';
import {
  Award,
  Lock,
  Search,
  ShieldCheck,
  Store,
  Unlock,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../api/client';
import { AdminAmbassador, AdminUser, AuthUser, UserRole } from '../../types';
import { formatDateTime } from '../../utils/format';
import { ConfirmModal } from '../ConfirmModal';

interface UserManagementProps {
  users: AdminUser[];
  ambassadors: AdminAmbassador[];
  currentUser: AuthUser;
  loading: boolean;
  onChanged: () => Promise<void> | void;
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const ROLE_FILTER_TABS: { value: UserRole | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'CUSTOMER', label: 'Khách hàng' },
  { value: 'AMBASSADOR', label: 'Đại sứ' },
  { value: 'ADMIN', label: 'Quản trị' },
];

export const UserManagement: React.FC<UserManagementProps> = ({
  users,
  ambassadors,
  currentUser,
  loading,
  onChanged,
  notify,
}) => {
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const [lockTarget, setLockTarget] = useState<AdminUser | null>(null);
  const [updatingLock, setUpdatingLock] = useState(false);

  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [nextRole, setNextRole] = useState<UserRole>('CUSTOMER');
  const [nextAmbCode, setNextAmbCode] = useState('');
  const [roleError, setRoleError] = useState<string | null>(null);
  const [savingRole, setSavingRole] = useState(false);

  const countsByRole = useMemo(() => {
    const map: Record<string, number> = { ALL: users.length, CUSTOMER: 0, AMBASSADOR: 0, ADMIN: 0 };
    for (const u of users) {
      map[u.role] = (map[u.role] ?? 0) + 1;
    }
    return map;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        (u.phone ?? '').toLowerCase().includes(q) ||
        (u.ambassadorCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, search]);

  const openRoleModal = (user: AdminUser) => {
    setRoleTarget(user);
    setNextRole(user.role);
    setNextAmbCode(user.ambassadorCode ?? ambassadors[0]?.code ?? '');
    setRoleError(null);
  };

  const handleConfirmToggleLock = async () => {
    if (!lockTarget) return;
    setUpdatingLock(true);
    try {
      const targetActive = !lockTarget.active;
      const updated = await api.updateAdminUserStatus(lockTarget.id, targetActive);
      notify(
        'success',
        targetActive
          ? `Đã mở khóa tài khoản @${updated.username}`
          : `Đã khóa tài khoản @${updated.username}`,
        updated.fullName
      );
      setLockTarget(null);
      await onChanged();
    } catch (err) {
      notify(
        'error',
        'Không thể cập nhật trạng thái tài khoản',
        err instanceof Error ? err.message : 'Vui lòng thử lại'
      );
    } finally {
      setUpdatingLock(false);
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTarget) return;
    if (nextRole === 'AMBASSADOR' && !nextAmbCode.trim()) {
      setRoleError('Vui lòng chọn Mã Đại sứ liên kết cho vai trò Đại sứ.');
      return;
    }

    setSavingRole(true);
    setRoleError(null);
    try {
      const updated = await api.updateAdminUserRole(
        roleTarget.id,
        nextRole,
        nextRole === 'AMBASSADOR' ? nextAmbCode : null
      );
      notify(
        'success',
        `Đã cập nhật phân quyền cho @${updated.username}`,
        `Vai trò mới: ${updated.role}${updated.ambassadorCode ? ` (${updated.ambassadorCode})` : ''}`
      );
      setRoleTarget(null);
      await onChanged();
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : 'Không thể cập nhật phân quyền');
    } finally {
      setSavingRole(false);
    }
  };

  const renderRoleBadge = (role: UserRole) => {
    if (role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#111827] px-2.5 py-0.5 text-[11px] font-semibold text-white">
          <ShieldCheck className="h-3 w-3 text-[#ffce2b]" />
          Quản trị (ADMIN)
        </span>
      );
    }
    if (role === 'AMBASSADOR') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-[11px] font-semibold text-[#c81e68] ring-1 ring-[#fbc7de]">
          <Award className="h-3 w-3" />
          Đại sứ (B2A)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f3eeff] px-2.5 py-0.5 text-[11px] font-semibold text-[#5e27f7] ring-1 ring-[#dfd5fe]">
        <Store className="h-3 w-3" />
        Khách hàng
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* BLOCK 1: Header, Search & Role Filter */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-[#14121a]">
              Quản lý Người dùng &amp; Phân quyền RBAC
            </h2>
            <p className="mt-0.5 text-xs text-[#6f6d78]">
              Danh sách tài khoản từ cơ sở dữ liệu: tìm kiếm, phân vai trò và khóa/mở khóa quyền truy cập.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f6d78]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm họ tên, @username, SĐT..."
              className="w-full rounded-xl border border-gray-200 bg-[#f7f7f9] py-2.5 pl-10 pr-3.5 text-sm text-[#14121a] placeholder-[#9e9ca8] outline-none transition focus:border-[#5e27f7] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {ROLE_FILTER_TABS.map((tab) => {
            const active = roleFilter === tab.value;
            const count = countsByRole[tab.value] ?? 0;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setRoleFilter(tab.value)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'border border-gray-200 bg-[#f7f7f9] text-[#3a3745] hover:border-[#5e27f7] hover:text-[#5e27f7]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-[#ffce2b] text-[#111827]' : 'bg-white text-[#6f6d78]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* BLOCK 2: Full-Width Users Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_2px_10px_rgba(20,18,26,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-[#f7f7f9] text-[11px] font-semibold uppercase tracking-wider text-[#6f6d78]">
                <th className="px-5 py-3.5">Tài khoản</th>
                <th className="px-4 py-3.5">Số điện thoại</th>
                <th className="px-4 py-3.5">Vai trò &amp; Liên kết</th>
                <th className="px-4 py-3.5">Ngày tạo</th>
                <th className="px-4 py-3.5 text-center">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [1, 2, 3, 4].map((n) => (
                  <tr key={n}>
                    <td colSpan={6} className="px-5 py-3">
                      <div className="h-12 animate-pulse rounded-xl bg-[#f5f5f7]" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Users className="mx-auto h-10 w-10 text-[#9e9ca8]" />
                    <p className="mt-2.5 text-sm font-medium text-[#14121a]">
                      Không tìm thấy tài khoản nào
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf =
                    user.username.toLowerCase() === currentUser.username.toLowerCase();
                  return (
                    <tr key={user.id} className="transition hover:bg-[#f7f7f9]/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eeff] text-xs font-bold text-[#5e27f7]">
                            {user.fullName.trim().slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-medium text-[#14121a]">{user.fullName}</p>
                              {isSelf && (
                                <span className="rounded-full bg-[#f3eeff] px-2 py-0.5 text-[10px] font-semibold text-[#5e27f7]">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-xs text-[#6f6d78]">
                              @{user.username} • ID #{user.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#3a3745]">
                        {user.phone || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          {renderRoleBadge(user.role)}
                          {user.ambassadorCode && (
                            <span className="font-mono text-[11px] font-medium text-[#c81e68]">
                              Mã: {user.ambassadorCode}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#6f6d78]">
                        {formatDateTime(user.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {user.active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e9fbf2] px-2.5 py-0.5 text-xs font-medium text-[#0d7a4b] ring-1 ring-[#b5ebd0]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#12a163]" />
                            Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#ffeef5] px-2.5 py-0.5 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#ff559d]" />
                            Đã khóa
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isSelf}
                            title={isSelf ? 'Không thể tự thay đổi quyền của chính mình' : 'Phân quyền vai trò'}
                            onClick={() => openRoleModal(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#14121a] transition hover:border-[#5e27f7] hover:text-[#5e27f7] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <UserCog className="h-3.5 w-3.5" />
                            <span>Phân quyền</span>
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'Không thể tự khóa tài khoản đang đăng nhập'
                                : user.active
                                  ? 'Khóa tài khoản'
                                  : 'Mở khóa tài khoản'
                            }
                            onClick={() => setLockTarget(user)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${
                              user.active
                                ? 'border-[#fbc7de] bg-white text-[#c81e68] hover:bg-[#ffeef5]'
                                : 'border-[#b5ebd0] bg-[#e9fbf2] text-[#0d7a4b] hover:bg-[#111827] hover:text-white'
                            }`}
                          >
                            {user.active ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                <span>Khóa</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                <span>Mở khóa</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role Assignment Modal */}
      {roleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0b14]/55 p-4 backdrop-blur-sm"
          onClick={() => setRoleTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-[0_28px_80px_rgba(17,14,32,0.28)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#14121a]">
                  Phân quyền tài khoản
                </h3>
                <p className="text-xs text-[#6f6d78]">
                  {roleTarget.fullName} (@{roleTarget.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoleTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-[#14121a] transition hover:bg-[#111827] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14121a]">
                  Vai trò hệ thống (RBAC)
                </label>
                <select
                  value={nextRole}
                  onChange={(e) => {
                    setNextRole(e.target.value as UserRole);
                    setRoleError(null);
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                >
                  <option value="CUSTOMER">Khách hàng (CUSTOMER)</option>
                  <option value="AMBASSADOR">Đại sứ Thương hiệu (AMBASSADOR)</option>
                  <option value="ADMIN">Quản trị hệ thống (ADMIN)</option>
                </select>
              </div>

              {nextRole === 'AMBASSADOR' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#14121a]">
                    Liên kết Mã Đại sứ B2A2C <span className="text-[#ff559d]">*</span>
                  </label>
                  <select
                    value={nextAmbCode}
                    onChange={(e) => setNextAmbCode(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#14121a] outline-none focus:border-[#5e27f7]"
                  >
                    <option value="">-- Chọn mã Đại sứ --</option>
                    {ambassadors.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.code} — {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {roleError && (
                <p className="rounded-xl bg-[#ffeef5] px-3.5 py-2 text-xs font-medium text-[#c81e68] ring-1 ring-[#fbc7de]">
                  {roleError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  disabled={savingRole}
                  onClick={() => setRoleTarget(null)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-[#14121a] hover:bg-[#f7f7f9]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingRole}
                  className="rounded-xl bg-[#111827] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#231f31] disabled:opacity-60"
                >
                  {savingRole ? 'Đang lưu...' : 'Lưu phân quyền'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(lockTarget)}
        title={
          lockTarget?.active
            ? `Khóa tài khoản @${lockTarget.username}?`
            : `Mở khóa tài khoản @${lockTarget?.username ?? ''}?`
        }
        description={
          lockTarget?.active
            ? `Tài khoản "${lockTarget.fullName}" sẽ lập tức bị chặn đăng nhập vào hệ thống LotusShop cho đến khi được Admin mở khóa lại.`
            : `Tài khoản "${lockTarget?.fullName ?? ''}" sẽ được khôi phục quyền đăng nhập bình thường.`
        }
        confirmText={lockTarget?.active ? 'Xác nhận khóa' : 'Mở khóa tài khoản'}
        cancelText="Hủy bỏ"
        variant={lockTarget?.active ? 'danger' : 'primary'}
        isLoading={updatingLock}
        onConfirm={() => void handleConfirmToggleLock()}
        onCancel={() => setLockTarget(null)}
      />
    </div>
  );
};
