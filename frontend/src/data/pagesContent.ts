import { CustomerTab, LOTUS_CATEGORIES, ProductCategory } from '../types';

export interface CategoryEditorialMeta {
  badge: string;
  origin: string;
  notes: string[];
  ritual: string;
  highlight: string;
}

export const DEFAULT_CATEGORY_META: CategoryEditorialMeta = {
  badge: 'Thủ công thiên nhiên',
  origin: 'Tuyển chọn vùng nguyên liệu thuần khiết',
  notes: ['Thuần tự nhiên', 'Hương thanh nhẹ', 'Đóng gói xanh'],
  ritual: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp để giữ trọn hương sen.',
  highlight: 'Thích hợp dùng hằng ngày hoặc làm quà biếu trang nhã.',
};

export const CATEGORY_EDITORIAL_META: Record<ProductCategory, CategoryEditorialMeta> = {
  'Trà & Dưỡng sinh': {
    badge: 'Ủ hương sen tự nhiên',
    origin: 'Đầm sen Tây Hồ & vùng nguyên liệu Đồng Tháp',
    notes: ['Hương sen thanh', 'Hậu vị ngọt dịu', 'Không hương liệu tổng hợp'],
    ritual: 'Tráng ấm trước khi pha, dùng nước khoảng 85°C và ủ trong 3 phút để hương sen lan tỏa trọn vẹn.',
    highlight: 'Phù hợp thưởng trà tĩnh tâm buổi sáng hoặc tiếp khách trang trọng.',
  },
  'Chăm sóc & Hương trị liệu': {
    badge: 'Tinh chất liên hoa',
    origin: 'Chiết xuất thảo mộc & tinh dầu sen tuyển chọn',
    notes: ['Dịu nhẹ lành tính', 'Thư giãn sâu', 'Hương gỗ & hoa sen'],
    ritual: 'Sử dụng vào buổi tối sau giờ làm việc, kết hợp không gian yên tĩnh để cân bằng nhịp thở.',
    highlight: 'Lựa chọn tinh tế cho góc nghỉ ngơi, thiền định và chăm sóc cá nhân.',
  },
  'Thiết kế & Quà tặng Sen': {
    badge: 'Chế tác theo yêu cầu',
    origin: 'Xưởng đóng gói thủ công & in khắc biểu trưng',
    notes: ['Hộp mỹ thuật', 'Khắc dấu ấn riêng', 'Thiệp chúc tùy chỉnh'],
    ritual: 'Có thể phối hợp nhiều dòng trà và hương sen trong cùng bộ quà tặng đồng bộ cho sự kiện.',
    highlight: 'Sẵn sàng đáp ứng quà tặng hội nghị, tri ân đối tác và dịp lễ.',
  },
};

export function getCategoryEditorialMeta(category: string): CategoryEditorialMeta {
  if (category in CATEGORY_EDITORIAL_META) {
    return CATEGORY_EDITORIAL_META[category as ProductCategory];
  }
  return DEFAULT_CATEGORY_META;
}

export interface BotanicalRitualGuide {
  category: ProductCategory;
  stepIndex: string;
  title: string;
  subtitle: string;
  originLabel: string;
  pairingTip: string;
  accentClass: string;
}

export const BOTANICAL_RITUALS: BotanicalRitualGuide[] = [
  {
    category: LOTUS_CATEGORIES[0],
    stepIndex: '01',
    title: 'Nghi thức thưởng trà sen',
    subtitle: 'Từng búp trà giữ trọn hương nhụy sen sớm, mang lại cảm giác an nhiên và tỉnh táo.',
    originLabel: 'Tây Hồ • Đồng Tháp',
    pairingTip: 'Dùng ở 85°C trong 3 phút',
    accentClass: 'from-emerald-900 to-teal-900 text-white',
  },
  {
    category: LOTUS_CATEGORIES[1],
    stepIndex: '02',
    title: 'Không gian hương trị liệu',
    subtitle: 'Tinh dầu và sản phẩm chăm sóc từ sen giúp làm dịu tâm trí và tái tạo năng lượng cuối ngày.',
    originLabel: 'Chiết xuất thuần tự nhiên',
    pairingTip: 'Khuyên dùng mỗi buổi tối',
    accentClass: 'from-rose-50 to-amber-50 text-slate-900 border border-rose-200/70',
  },
  {
    category: LOTUS_CATEGORIES[2],
    stepIndex: '03',
    title: 'Nghệ thuật tặng quà bản sắc',
    subtitle: 'Bộ quà sen trang nhã, tùy biến thiệp và khắc dấu ấn riêng cho tổ chức lẫn cá nhân.',
    originLabel: 'Đóng gói thủ công xanh',
    pairingTip: 'Hỗ trợ thiết kế theo dịp',
    accentClass: 'from-amber-50 to-stone-100 text-slate-900 border border-amber-200/70',
  },
];

export type EcosystemNodeId = 'business' | 'ambassador' | 'customer';

export interface EcosystemNodeContent {
  id: EcosystemNodeId;
  shortLabel: string;
  title: string;
  roleTag: string;
  summary: string;
  commitments: string[];
  ctaLabel: string;
  targetTab: CustomerTab;
}

export const B2A2C_NODES: EcosystemNodeContent[] = [
  {
    id: 'business',
    shortLabel: 'Business',
    title: 'Xưởng Sen & Trung tâm Vận hành',
    roleTag: 'Nguồn cung chuẩn hóa',
    summary:
      'Trực tiếp tuyển chọn vùng nguyên liệu sen, kiểm soát chất lượng đóng gói xanh, cập nhật tồn kho theo thời gian thực và gia công set quà theo yêu cầu.',
    commitments: [
      'Minh bạch nguồn gốc nguyên liệu sen theo từng dòng sản phẩm',
      'Kiểm soát tồn kho và trạng thái đơn hàng xuyên suốt',
      'Thiết kế, báo giá và khắc biểu trưng riêng cho đơn vị đặt quà',
    ],
    ctaLabel: 'Xem bộ sưu tập sản phẩm',
    targetTab: 'products',
  },
  {
    id: 'ambassador',
    shortLabel: 'Ambassador',
    title: 'Mạng lưới Đại sứ Thương hiệu',
    roleTag: 'Cầu nối cộng đồng',
    summary:
      'Các đại sứ am hiểu lối sống xanh xây dựng góc tuyển chọn riêng, chia sẻ trải nghiệm thực tế và mang ưu đãi đối tác trực tiếp tới khách hàng.',
    commitments: [
      'Mỗi đại sứ sở hữu mã riêng kèm ưu đãi đối tác khi mua sắm',
      'Góc tuyển chọn sản phẩm được cá nhân hóa theo thế mạnh từng đại sứ',
      'Đối soát doanh số và hoa hồng rõ ràng theo từng đơn hàng hoàn tất',
    ],
    ctaLabel: 'Khám phá Góc Đại sứ',
    targetTab: 'ambassadors',
  },
  {
    id: 'customer',
    shortLabel: 'Customer',
    title: 'Khách hàng & Tổ chức Đặt quà',
    roleTag: 'Trải nghiệm trọn vẹn',
    summary:
      'Người tiêu dùng và doanh nghiệp tiếp cận sản phẩm sen thuần khiết với mức giá minh bạch, linh hoạt áp dụng ưu đãi đại sứ hoặc mã sự kiện.',
    commitments: [
      'Mua sắm trực tiếp hoặc qua đại sứ tin cậy để hưởng ưu đãi đối tác',
      'Tra cứu tiến độ xử lý đơn hàng nhanh chóng bằng số điện thoại',
      'Đặt thiết kế set quà sự kiện, hội nghị với ngân sách chủ động',
    ],
    ctaLabel: 'Đặt Set Quà thiết kế riêng',
    targetTab: 'gift-service',
  },
];

export interface EcosystemBentoPillar {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetTab: CustomerTab;
  theme: 'amber' | 'rose' | 'emerald';
  elevated?: boolean;
}

export const ECOSYSTEM_BENTO_PILLARS: EcosystemBentoPillar[] = [
  {
    index: '01',
    eyebrow: 'Lan tỏa cộng đồng',
    title: 'Mạng Lưới Đại Sứ Xanh & Góc Tuyển Chọn',
    description:
      'Kết nối trực tiếp với các đại sứ đồng hành để xem sản phẩm khuyên dùng và nhận ưu đãi đối tác ngay trong giỏ hàng.',
    ctaLabel: 'Mở Góc Đại sứ',
    targetTab: 'ambassadors',
    theme: 'amber',
  },
  {
    index: '02',
    eyebrow: 'Thương mại thuần khiết',
    title: 'Cửa Hàng Sen, Ưu Đãi & Giỏ Hàng Thông Minh',
    description:
      'Khám phá toàn bộ sản phẩm trà sen, hương trị liệu và quà tặng với tồn kho cập nhật trực tiếp cùng voucher áp dụng tức thì.',
    ctaLabel: 'Xem trang Sản phẩm',
    targetTab: 'products',
    theme: 'rose',
    elevated: true,
  },
  {
    index: '03',
    eyebrow: 'Giải pháp sự kiện',
    title: 'Dịch Vụ Set Quà Sen Thiết Kế Theo Yêu Cầu',
    description:
      'Gửi yêu cầu số lượng, ngân sách và nội dung khắc riêng cho hội thảo, câu lạc bộ hoặc quà tri ân doanh nghiệp.',
    ctaLabel: 'Gửi yêu cầu Set Quà',
    targetTab: 'gift-service',
    theme: 'emerald',
  },
];

export interface ValueChainStep {
  step: string;
  title: string;
  summary: string;
  standard: string;
  detailPoints: string[];
}

export const VALUE_CHAIN_STEPS: ValueChainStep[] = [
  {
    step: '01',
    title: 'Tuyển chọn vùng Sen',
    summary: 'Thu hái đúng mùa vụ tại các vùng trồng sen truyền thống giàu phù sa.',
    standard: 'Nguyên liệu sạch, phân loại kỹ từng búp trà và cánh sen',
    detailPoints: [
      'Ưu tiên nguyên liệu thu hái thủ công vào sáng sớm để giữ hương tự nhiên.',
      'Loại bỏ tạp chất và kiểm tra độ ẩm trước khi đưa vào công đoạn ủ hương.',
    ],
  },
  {
    step: '02',
    title: 'Chế tác & Đóng gói xanh',
    summary: 'Kết hợp kỹ thuật truyền thống với bao bì giấy mỹ thuật thân thiện môi trường.',
    standard: 'Bao bì hạn chế nhựa dùng một lần, tối ưu bảo quản hương',
    detailPoints: [
      'Mỗi dòng trà và tinh dầu đều có quy cách niêm phong giữ mùi riêng.',
      'Set quà hỗ trợ khắc dấu ấn nhận diện cho tổ chức đặt hàng.',
    ],
  },
  {
    step: '03',
    title: 'Lan tỏa qua Đại sứ',
    summary: 'Đại sứ trải nghiệm thực tế, chia sẻ góc nhìn trung thực và tuyển chọn sản phẩm phù hợp.',
    standard: 'Mã giới thiệu gắn ưu đãi đối tác minh bạch cho người mua',
    detailPoints: [
      'Khách hàng chọn đại sứ đồng hành sẽ thấy bộ sưu tập khuyên dùng riêng.',
      'Ưu đãi đối tác tự động đồng bộ khi thanh toán giỏ hàng hoặc đặt set quà.',
    ],
  },
  {
    step: '04',
    title: 'Giao nhận & Hậu mãi',
    summary: 'Theo dõi trạng thái đơn hàng rõ ràng từ lúc xác nhận đến khi hoàn tất bàn giao.',
    standard: 'Tra cứu nhanh chóng, hoàn kho tự động nếu đơn hủy đúng điều kiện',
    detailPoints: [
      'Hỗ trợ kiểm tra hành trình đơn hàng theo số điện thoại đặt mua.',
      'Cập nhật minh bạch cho cả khách lẻ lẫn đơn vị đặt set quà số lượng lớn.',
    ],
  },
];
