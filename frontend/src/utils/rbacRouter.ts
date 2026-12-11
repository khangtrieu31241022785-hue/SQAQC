import { AdminTab, AmbassadorTab, CustomerTab, UserRole } from '../types';

export type RouteZone = 'root' | 'login' | 'customer' | 'ambassador' | 'admin' | 'unknown';

export interface ResolvedRoute {
  zone: RouteZone;
  customerTab: CustomerTab;
  ambassadorTab: AmbassadorTab;
  adminTab: AdminTab;
  rawPath: string;
}

export interface RoleDisplayMeta {
  role: UserRole;
  badgeLabel: string;
  shortLabel: string;
  portalName: string;
  homeLabel: string;
  homePath: string;
}

export const ROLE_DISPLAY_META: Record<UserRole, RoleDisplayMeta> = {
  CUSTOMER: {
    role: 'CUSTOMER',
    badgeLabel: 'Cửa hàng • Khách hàng',
    shortLabel: 'Khách hàng',
    portalName: 'Khu vực Mua sắm & Đơn hàng cá nhân',
    homeLabel: 'Quay lại Cửa hàng',
    homePath: '/store',
  },
  AMBASSADOR: {
    role: 'AMBASSADOR',
    badgeLabel: 'Đại sứ B2A2C',
    shortLabel: 'Đại sứ',
    portalName: 'Portal Đại sứ Thương hiệu & B2A',
    homeLabel: 'Quay lại Portal Đại sứ',
    homePath: '/ambassador',
  },
  ADMIN: {
    role: 'ADMIN',
    badgeLabel: 'Quản trị hệ thống',
    shortLabel: 'Quản trị',
    portalName: 'Khu vực Quản trị Hệ thống',
    homeLabel: 'Quay lại Khu vực Quản trị',
    homePath: '/admin',
  },
};

export function getDefaultPathForRole(role: UserRole): string {
  return ROLE_DISPLAY_META[role].homePath;
}

export function getZoneForRole(role: UserRole): 'customer' | 'ambassador' | 'admin' {
  if (role === 'ADMIN') return 'admin';
  if (role === 'AMBASSADOR') return 'ambassador';
  return 'customer';
}

export function buildCustomerPath(tab: CustomerTab): string {
  switch (tab) {
    case 'store':
      return '/store';
    case 'products':
      return '/store/products';
    case 'gift-service':
      return '/store/gift-service';
    case 'lookup':
      return '/store/orders';
    case 'feedback':
      return '/store/feedback';
    case 'profile':
      return '/store/profile';
    // B2A / Ambassador routes belong strictly to AMBASSADOR zone
    case 'ecosystem':
      return '/ambassador/ecosystem';
    case 'b2a-impact':
      return '/ambassador/b2a-impact';
    case 'ambassadors':
      return '/ambassador/curated';
  }
}

export function buildAmbassadorPath(tab: AmbassadorTab): string {
  switch (tab) {
    case 'overview':
      return '/ambassador';
    case 'orders':
      return '/ambassador/orders';
    case 'ecosystem':
      return '/ambassador/ecosystem';
    case 'b2a-impact':
      return '/ambassador/b2a-impact';
    case 'curated':
      return '/ambassador/curated';
  }
}

export function buildAdminPath(tab: AdminTab): string {
  switch (tab) {
    case 'dashboard':
      return '/admin';
    case 'products':
      return '/admin/products';
    case 'orders':
      return '/admin/orders';
    case 'ambassadors':
      return '/admin/ambassadors';
    case 'users':
      return '/admin/users';
    case 'gift-requests':
      return '/admin/gift-requests';
  }
}

const CUSTOMER_ONLY_SEGMENT_MAP: Record<string, CustomerTab> = {
  store: 'store',
  products: 'products',
  'gift-service': 'gift-service',
  lookup: 'lookup',
  orders: 'lookup',
  feedback: 'feedback',
  profile: 'profile',
  cart: 'products',
};

const AMBASSADOR_SEGMENT_MAP: Record<string, AmbassadorTab> = {
  overview: 'overview',
  orders: 'orders',
  gifts: 'overview',
  ecosystem: 'ecosystem',
  'b2a-impact': 'b2a-impact',
  b2a: 'b2a-impact',
  curated: 'curated',
  ambassadors: 'curated',
};

export function parseCurrentLocation(): ResolvedRoute {
  if (typeof window === 'undefined') {
    return {
      zone: 'root',
      customerTab: 'store',
      ambassadorTab: 'overview',
      adminTab: 'dashboard',
      rawPath: '/',
    };
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const cleanHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const rawPath = window.location.hash ? `${pathname}${window.location.hash}` : pathname;

  // 1. Explicit hash-based navigation support
  if (cleanHash && cleanHash !== 'top') {
    if (cleanHash === 'login' || cleanHash === 'register') {
      return {
        zone: 'login',
        customerTab: 'store',
        ambassadorTab: 'overview',
        adminTab: 'dashboard',
        rawPath,
      };
    }
    if (cleanHash === 'admin' || cleanHash.startsWith('admin/')) {
      const sub = cleanHash.split('/')[1] ?? '';
      const adminTab: AdminTab =
        sub === 'products'
          ? 'products'
          : sub === 'orders'
            ? 'orders'
            : sub === 'ambassadors'
              ? 'ambassadors'
              : sub === 'users'
                ? 'users'
                : sub === 'gift-requests' || sub === 'gifts'
                  ? 'gift-requests'
                  : 'dashboard';
      return {
        zone: 'admin',
        customerTab: 'store',
        ambassadorTab: 'overview',
        adminTab,
        rawPath,
      };
    }
    if (cleanHash === 'ambassador' || cleanHash.startsWith('ambassador/')) {
      const sub = cleanHash.split('/')[1] ?? '';
      const ambassadorTab = AMBASSADOR_SEGMENT_MAP[sub] ?? 'overview';
      return {
        zone: 'ambassador',
        customerTab: 'store',
        ambassadorTab,
        adminTab: 'dashboard',
        rawPath,
      };
    }
    if (cleanHash === 'ecosystem' || cleanHash === 'b2a-impact' || cleanHash === 'ambassadors') {
      return {
        zone: 'ambassador',
        customerTab: 'store',
        ambassadorTab: AMBASSADOR_SEGMENT_MAP[cleanHash] ?? 'overview',
        adminTab: 'dashboard',
        rawPath,
      };
    }
    if (cleanHash in CUSTOMER_ONLY_SEGMENT_MAP) {
      return {
        zone: 'customer',
        customerTab: CUSTOMER_ONLY_SEGMENT_MAP[cleanHash],
        ambassadorTab: 'overview',
        adminTab: 'dashboard',
        rawPath,
      };
    }
  }

  const lowerPath = pathname.toLowerCase();

  // 2. Pathname-based routing
  if (lowerPath === '/') {
    return {
      zone: 'root',
      customerTab: 'store',
      ambassadorTab: 'overview',
      adminTab: 'dashboard',
      rawPath,
    };
  }

  if (lowerPath === '/login' || lowerPath === '/register') {
    return {
      zone: 'login',
      customerTab: 'store',
      ambassadorTab: 'overview',
      adminTab: 'dashboard',
      rawPath,
    };
  }

  if (lowerPath === '/admin' || lowerPath.startsWith('/admin/')) {
    const sub = lowerPath.slice('/admin'.length).replace(/^\/+/, '');
    const adminTab: AdminTab =
      sub === 'products'
        ? 'products'
        : sub === 'orders'
          ? 'orders'
          : sub === 'ambassadors'
            ? 'ambassadors'
            : sub === 'users'
              ? 'users'
              : sub === 'gift-requests' || sub === 'gifts'
                ? 'gift-requests'
                : 'dashboard';
    return {
      zone: 'admin',
      customerTab: 'store',
      ambassadorTab: 'overview',
      adminTab,
      rawPath,
    };
  }

  if (lowerPath === '/ambassador' || lowerPath.startsWith('/ambassador/')) {
    const sub = lowerPath.slice('/ambassador'.length).replace(/^\/+/, '');
    const ambassadorTab = AMBASSADOR_SEGMENT_MAP[sub] ?? 'overview';
    return {
      zone: 'ambassador',
      customerTab: 'store',
      ambassadorTab,
      adminTab: 'dashboard',
      rawPath,
    };
  }

  // B2A / Ecosystem / Ambassador top-level aliases belong strictly to AMBASSADOR zone
  if (
    lowerPath === '/ecosystem' ||
    lowerPath === '/b2a-impact' ||
    lowerPath === '/b2a' ||
    lowerPath === '/ambassadors' ||
    lowerPath === '/store/ecosystem' ||
    lowerPath === '/store/b2a-impact' ||
    lowerPath === '/store/ambassadors'
  ) {
    const seg = lowerPath.split('/').filter(Boolean).pop() ?? 'overview';
    return {
      zone: 'ambassador',
      customerTab: 'store',
      ambassadorTab: AMBASSADOR_SEGMENT_MAP[seg] ?? 'overview',
      adminTab: 'dashboard',
      rawPath,
    };
  }

  if (
    lowerPath === '/store' ||
    lowerPath.startsWith('/store/') ||
    lowerPath === '/customer' ||
    lowerPath.startsWith('/customer/')
  ) {
    const parts = lowerPath.split('/').filter(Boolean);
    const sub = parts[1] ?? 'store';
    const customerTab = CUSTOMER_ONLY_SEGMENT_MAP[sub] ?? 'store';
    return {
      zone: 'customer',
      customerTab,
      ambassadorTab: 'overview',
      adminTab: 'dashboard',
      rawPath,
    };
  }

  const topSegment = lowerPath.replace(/^\/+/, '');
  if (topSegment in CUSTOMER_ONLY_SEGMENT_MAP) {
    return {
      zone: 'customer',
      customerTab: CUSTOMER_ONLY_SEGMENT_MAP[topSegment],
      ambassadorTab: 'overview',
      adminTab: 'dashboard',
      rawPath,
    };
  }

  return {
    zone: 'unknown',
    customerTab: 'store',
    ambassadorTab: 'overview',
    adminTab: 'dashboard',
    rawPath,
  };
}

export function getZoneLabel(zone: RouteZone): string {
  switch (zone) {
    case 'customer':
      return 'Khu vực Cửa hàng & Mua sắm (Customers)';
    case 'ambassador':
      return 'Portal Đại sứ & Hệ sinh thái B2A (Ambassadors)';
    case 'admin':
      return 'Khu vực Quản trị Hệ thống (Admin)';
    default:
      return 'Đường dẫn này';
  }
}
