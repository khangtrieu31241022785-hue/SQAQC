import { Ambassador, ProductCategory } from '../types';

const AMBASSADOR_LOCAL_AVATARS: Record<string, string> = {
  'AMB-LOTUSLIFE': '/images/ambassadors/amb-lotuslife.jpg',
  'AMB-SENVIET': '/images/ambassadors/amb-senviet.jpg',
  'AMB-UEHGREEN': '/images/ambassadors/amb-uehgreen.jpg',
};

export function resolveAmbassadorAvatar(ambassador: Pick<Ambassador, 'code' | 'avatarUrl'>): string {
  return AMBASSADOR_LOCAL_AVATARS[ambassador.code] ?? ambassador.avatarUrl;
}

export interface TrendingLotusTag {
  tag: string;
  category: ProductCategory | 'Tất cả';
  tone: 'violet' | 'pink' | 'yellow' | 'orange' | 'dark';
  heatLabel: string;
}

export const B2A_TRENDING_TAGS: TrendingLotusTag[] = [
  { tag: '#TràBúpSen', category: 'Trà & Dưỡng sinh', tone: 'violet', heatLabel: '+42%' },
  { tag: '#UEHGreen', category: 'Thiết kế & Quà tặng Sen', tone: 'pink', heatLabel: 'Top CLB' },
  { tag: '#LụaTơSen', category: 'Thiết kế & Quà tặng Sen', tone: 'yellow', heatLabel: 'Quà VIP' },
  { tag: '#TâmSenĐồngTháp', category: 'Trà & Dưỡng sinh', tone: 'orange', heatLabel: 'Dưỡng sinh' },
  { tag: '#NếnBạchLiên', category: 'Chăm sóc & Hương trị liệu', tone: 'pink', heatLabel: 'Thuần chay' },
  { tag: '#SetQuàSựKiện', category: 'Thiết kế & Quà tặng Sen', tone: 'violet', heatLabel: 'Khắc logo' },
  { tag: '#TinhDầuLiênHoa', category: 'Chăm sóc & Hương trị liệu', tone: 'dark', heatLabel: 'Thiền trà' },
  { tag: '#GốmMenSen', category: 'Thiết kế & Quà tặng Sen', tone: 'yellow', heatLabel: 'Hộp tre' },
];

export interface B2ADemandSegment {
  label: string;
  sharePercent: number;
  highlight: string;
  barClass: string;
}

export const B2A_DEMAND_SEGMENTS: B2ADemandSegment[] = [
  {
    label: 'Quà tặng CLB & Hội thảo Học thuật UEH',
    sharePercent: 73,
    highlight: 'Khắc logo Khoa/CLB & thiệp giấy hạt giống',
    barClass: 'from-[#5e27f7] to-[#6976f0]',
  },
  {
    label: 'Quà tri ân Doanh nghiệp & Đối tác Xanh',
    sharePercent: 58,
    highlight: 'Hợp đồng Set Quà từ 30–50+ bộ cao cấp',
    barClass: 'from-[#ff559d] to-[#ff6bab]',
  },
  {
    label: 'Thưởng trà Sen & Dưỡng sinh hằng ngày',
    sharePercent: 46,
    highlight: 'Tỷ lệ khách mua lặp lại cao qua KOC',
    barClass: 'from-[#fa7921] to-[#ffce2b]',
  },
  {
    label: 'Không gian Thiền & Hương trị liệu',
    sharePercent: 41,
    highlight: 'Nến sáp đậu nành Bạch Liên & Tinh dầu Sen',
    barClass: 'from-[#3d12c6] to-[#5e27f7]',
  },
  {
    label: 'Quà biếu Gia đình & Dịp Lễ Tết',
    sharePercent: 34,
    highlight: 'Hưởng ưu đãi đối tác -5% từ Mã Đại sứ',
    barClass: 'from-[#14121a] to-[#3a3745]',
  },
];

export interface ResponseSpeedSeries {
  id: 'ambassador' | 'gift-set';
  label: string;
  unitLabel: string;
  yAxisMax: number;
  yUnit: string;
  summaryNote: string;
  points: { month: string; value: number; displayValue: string }[];
}

export const B2A_RESPONSE_SERIES: ResponseSpeedSeries[] = [
  {
    id: 'gift-set',
    label: 'Báo giá Set Quà',
    unitLabel: 'Thời gian báo giá trung bình (phút)',
    yAxisMax: 20,
    yUnit: 'p',
    summaryNote: 'Đội ngũ tư vấn phản hồi báo giá Set Quà sự kiện ngày càng nhanh, chỉ còn dưới 8 phút.',
    points: [
      { month: 'T6', value: 18, displayValue: '18 phút' },
      { month: 'T7', value: 15, displayValue: '15 phút' },
      { month: 'T8', value: 12.5, displayValue: '12,5 phút' },
      { month: 'T9', value: 10.5, displayValue: '10,5 phút' },
      { month: 'T10', value: 9.2, displayValue: '9,2 phút' },
      { month: 'T11', value: 8.1, displayValue: '8,1 phút' },
      { month: 'T12', value: 7.5, displayValue: '7,5 phút' },
    ],
  },
  {
    id: 'ambassador',
    label: 'Xác nhận đơn B2A',
    unitLabel: 'Thời gian xác nhận & đóng gói (giờ)',
    yAxisMax: 6,
    yUnit: 'h',
    summaryNote: 'Đơn hàng qua mã Đại sứ được ưu tiên đóng gói và cập nhật trạng thái giao vận nhanh chóng.',
    points: [
      { month: 'T6', value: 5.2, displayValue: '5,2 giờ' },
      { month: 'T7', value: 4.5, displayValue: '4,5 giờ' },
      { month: 'T8', value: 3.8, displayValue: '3,8 giờ' },
      { month: 'T9', value: 3.2, displayValue: '3,2 giờ' },
      { month: 'T10', value: 2.6, displayValue: '2,6 giờ' },
      { month: 'T11', value: 2.1, displayValue: '2,1 giờ' },
      { month: 'T12', value: 1.8, displayValue: '1,8 giờ' },
    ],
  },
];

export interface WeeklyPerformancePoint {
  week: string;
  revenueMillions: number;
  ordersCount: number;
  conversionRate: number;
}

export interface B2APerformancePreset {
  id: 'all' | 'ueh-club' | 'koc-wellness' | 'corporate-gift';
  label: string;
  ambassadorCodeHint: string;
  engagementGrowth: string;
  referralShareGrowth: string;
  conversionNote: string;
  yAxisMaxRevenue: number;
  yAxisMaxOrders: number;
  weeklyData: WeeklyPerformancePoint[];
}

export const B2A_PERFORMANCE_PRESETS: B2APerformancePreset[] = [
  {
    id: 'all',
    label: 'Toàn hệ thống',
    ambassadorCodeHint: '3 Đại sứ chủ lực',
    engagementGrowth: '+64%',
    referralShareGrowth: '+70%',
    conversionNote: 'Doanh số và số đơn hàng gắn Mã Đại sứ tăng đều liên tục trong 8 tuần gần nhất.',
    yAxisMaxRevenue: 48,
    yAxisMaxOrders: 60,
    weeklyData: [
      { week: 'T1', revenueMillions: 12.4, ordersCount: 16, conversionRate: 3.1 },
      { week: 'T2', revenueMillions: 15.8, ordersCount: 21, conversionRate: 3.5 },
      { week: 'T3', revenueMillions: 19.2, ordersCount: 25, conversionRate: 3.9 },
      { week: 'T4', revenueMillions: 24.6, ordersCount: 31, conversionRate: 4.4 },
      { week: 'T5', revenueMillions: 28.0, ordersCount: 36, conversionRate: 4.8 },
      { week: 'T6', revenueMillions: 33.5, ordersCount: 43, conversionRate: 5.2 },
      { week: 'T7', revenueMillions: 38.9, ordersCount: 49, conversionRate: 5.7 },
      { week: 'T8', revenueMillions: 44.2, ordersCount: 56, conversionRate: 6.2 },
    ],
  },
  {
    id: 'ueh-club',
    label: 'CLB Sinh viên UEH',
    ambassadorCodeHint: 'AMB-UEHGREEN (12%)',
    engagementGrowth: '+78%',
    referralShareGrowth: '+82%',
    conversionNote: 'Chiến dịch gây quỹ Trồng Sen & Giảm Nhựa tại giảng đường UEH tạo sức lan tỏa mạnh nhất.',
    yAxisMaxRevenue: 24,
    yAxisMaxOrders: 36,
    weeklyData: [
      { week: 'T1', revenueMillions: 5.2, ordersCount: 8, conversionRate: 3.6 },
      { week: 'T2', revenueMillions: 7.4, ordersCount: 11, conversionRate: 4.1 },
      { week: 'T3', revenueMillions: 10.1, ordersCount: 15, conversionRate: 4.7 },
      { week: 'T4', revenueMillions: 12.8, ordersCount: 19, conversionRate: 5.1 },
      { week: 'T5', revenueMillions: 15.6, ordersCount: 23, conversionRate: 5.8 },
      { week: 'T6', revenueMillions: 18.2, ordersCount: 27, conversionRate: 6.3 },
      { week: 'T7', revenueMillions: 20.5, ordersCount: 30, conversionRate: 6.8 },
      { week: 'T8', revenueMillions: 22.8, ordersCount: 34, conversionRate: 7.2 },
    ],
  },
  {
    id: 'koc-wellness',
    label: 'KOC Sống Xanh',
    ambassadorCodeHint: 'AMB-LOTUSLIFE (15%)',
    engagementGrowth: '+61%',
    referralShareGrowth: '+68%',
    conversionNote: 'Góc tuyển chọn Thiền Trà & Nến Bạch Liên giữ tỷ lệ chuyển đổi giỏ hàng ổn định mỗi tối.',
    yAxisMaxRevenue: 20,
    yAxisMaxOrders: 28,
    weeklyData: [
      { week: 'T1', revenueMillions: 4.6, ordersCount: 6, conversionRate: 2.9 },
      { week: 'T2', revenueMillions: 6.1, ordersCount: 8, conversionRate: 3.3 },
      { week: 'T3', revenueMillions: 7.8, ordersCount: 10, conversionRate: 3.7 },
      { week: 'T4', revenueMillions: 9.5, ordersCount: 13, conversionRate: 4.2 },
      { week: 'T5', revenueMillions: 11.4, ordersCount: 16, conversionRate: 4.6 },
      { week: 'T6', revenueMillions: 13.9, ordersCount: 19, conversionRate: 5.0 },
      { week: 'T7', revenueMillions: 16.2, ordersCount: 22, conversionRate: 5.5 },
      { week: 'T8', revenueMillions: 18.4, ordersCount: 25, conversionRate: 5.9 },
    ],
  },
  {
    id: 'corporate-gift',
    label: 'Quà Doanh Nghiệp',
    ambassadorCodeHint: 'AMB-SENVIET (10% + 8% B2B)',
    engagementGrowth: '+54%',
    referralShareGrowth: '+75%',
    conversionNote: 'Giá trị đơn trung bình vượt trội nhờ các hợp đồng Set Quà Lụa Tơ Sen & Hộp Tre khắc logo.',
    yAxisMaxRevenue: 32,
    yAxisMaxOrders: 20,
    weeklyData: [
      { week: 'T1', revenueMillions: 6.0, ordersCount: 4, conversionRate: 2.8 },
      { week: 'T2', revenueMillions: 8.5, ordersCount: 5, conversionRate: 3.1 },
      { week: 'T3', revenueMillions: 11.2, ordersCount: 7, conversionRate: 3.6 },
      { week: 'T4', revenueMillions: 14.8, ordersCount: 9, conversionRate: 4.0 },
      { week: 'T5', revenueMillions: 18.0, ordersCount: 11, conversionRate: 4.5 },
      { week: 'T6', revenueMillions: 22.4, ordersCount: 14, conversionRate: 4.9 },
      { week: 'T7', revenueMillions: 26.1, ordersCount: 16, conversionRate: 5.4 },
      { week: 'T8', revenueMillions: 29.8, ordersCount: 18, conversionRate: 5.8 },
    ],
  },
];

export interface B2AImpactMetricRow {
  id: string;
  tagLabel: string;
  tagTone: 'orange' | 'pink' | 'violet';
  tagTilt: string;
  metricDisplay: string;
  headline: string;
  description: string;
  highlightBadge: string;
  artVariant: 'lotus-carrier' | 'growth-tablet' | 'automation-shield';
}

export const B2A_IMPACT_METRICS: B2AImpactMetricRow[] = [
  {
    id: 'community-reach',
    tagLabel: 'Cộng đồng tiếp cận',
    tagTone: 'orange',
    tagTilt: '-6deg',
    metricDisplay: '+270K',
    headline: 'Điểm chạm Lối Sống Xanh & Tinh Hoa Sen Việt',
    description:
      'Kết nối trực tiếp Trà Búp Sen Tây Hồ, Tâm Sen Đồng Tháp và Hương Trị Liệu thiên nhiên qua mạng lưới CLB Sinh viên UEH, KOC và đối tác quà tặng bền vững.',
    highlightBadge: 'Nguồn gốc vùng nguyên liệu Sen minh bạch & rõ ràng',
    artVariant: 'lotus-carrier',
  },
  {
    id: 'viral-growth',
    tagLabel: 'Lan tỏa B2A2C',
    tagTone: 'pink',
    tagTilt: '-5deg',
    metricDisplay: '8X',
    headline: 'Hiệu Suất Chuyển Đổi Qua Góc Tuyển Chọn Đại Sứ',
    description:
      'Theo dõi hiệu quả từng mã Đại sứ (AMB-UEHGREEN, AMB-LOTUSLIFE, AMB-SENVIET) theo thời gian thực: tự động giảm 5% (tối đa 50.000đ) cho khách mua và đối soát hoa hồng chính xác trên doanh thu thực thu.',
    highlightBadge: 'Đối soát hoa hồng tự động, công bằng trên từng đơn hoàn tất',
    artVariant: 'growth-tablet',
  },
  {
    id: 'hours-saved',
    tagLabel: 'Tiết kiệm vận hành',
    tagTone: 'violet',
    tagTilt: '-5deg',
    metricDisplay: '+40h',
    headline: 'Tự Động Hóa Đối Soát, Kho Hàng & Quà Tặng Mỗi Tuần',
    description:
      'Loại bỏ hoàn toàn đối soát bảng tính thủ công: tự động áp dụng ưu đãi sự kiện (UEH10, FREESHIP), đồng bộ tồn kho tức thời khi đặt hoặc hủy đơn và cập nhật tiến độ báo giá Set Quà cho đối tác.',
    highlightBadge: 'Bảo mật riêng tư tài khoản & tự động hóa quy trình giao nhận',
    artVariant: 'automation-shield',
  },
];

export type CommunityStoryFilter = 'all' | 'ambassador' | 'ueh-org' | 'customer';

export interface CommunityTestimonial {
  id: string;
  quote: string;
  author: string;
  roleLabel: string;
  filterGroup: Exclude<CommunityStoryFilter, 'all'>;
  relatedAmbassadorCode?: string;
  highlightMetric: string;
  accentTone: 'violet' | 'pink' | 'orange' | 'dark';
}

export const COMMUNITY_TESTIMONIALS: CommunityTestimonial[] = [
  {
    id: 'story-uehgreen',
    quote:
      'Lotus Shop đã giúp CLB Môi Trường Xanh UEH gây quỹ trồng sen và giảm nhựa hoàn toàn minh bạch. Mỗi đơn đặt qua mã AMB-UEHGREEN đều tự động giảm 5% cho các bạn sinh viên và cập nhật quỹ hoa hồng 12% rõ ràng trên Portal!',
    author: 'CLB Môi Trường Xanh UEH',
    roleLabel: 'Đại sứ Thương hiệu (AMB-UEHGREEN)',
    filterGroup: 'ambassador',
    relatedAmbassadorCode: 'AMB-UEHGREEN',
    highlightMetric: '12% Hoa hồng gây quỹ xanh',
    accentTone: 'violet',
  },
  {
    id: 'story-ctd-ueh',
    quote:
      'Ban đầu Đoàn Khoa khá lo về tiến độ 30 set quà khắc laser cho diễn giả Hội thảo Chuyển đổi Xanh & Công nghệ Số, nhưng Lotus Shop đã gửi mẫu thử tại Cơ sở B trước 5 ngày kèm thiệp giấy hạt giống hoa sen rất tinh tế.',
    author: 'Đoàn Khoa Công nghệ & Thiết kế UEH',
    roleLabel: 'Đối tác Sự kiện Học thuật UEH',
    filterGroup: 'ueh-org',
    relatedAmbassadorCode: 'AMB-UEHGREEN',
    highlightMetric: '30 Set Quà khắc laser logo CTD',
    accentTone: 'orange',
  },
  {
    id: 'story-thaolien',
    quote:
      'Từ khi đồng hành cùng Lotus Shop, các buổi workshop thiền trà của mình luôn có sẵn Trà Tâm Sen Đồng Tháp và Nến Sáp Đậu Nành Bạch Liên thuần khiết. Khán giả rất thích vì vào Góc Tuyển Chọn là thấy đúng sản phẩm mình đã trải nghiệm.',
    author: 'KOC Thảo Liên',
    roleLabel: 'Đại sứ Hương Trị Liệu & Thiền Trà (AMB-LOTUSLIFE)',
    filterGroup: 'ambassador',
    relatedAmbassadorCode: 'AMB-LOTUSLIFE',
    highlightMetric: '15% Hoa hồng • Góc Thiền Trà',
    accentTone: 'pink',
  },
  {
    id: 'story-minhanh',
    quote:
      'Trong các nền tảng quà tặng thiên nhiên mình từng mua, mô hình B2A2C của Lotus Shop nổi bật nhất nhờ giao diện cực kỳ trực quan, áp mã FREESHIP hay mã Đại sứ đều rõ ràng từng đồng và tra cứu lịch sử đơn hàng rất an tâm.',
    author: 'Nguyễn Minh Anh',
    roleLabel: 'Khách hàng Thành viên Thân thiết',
    filterGroup: 'customer',
    relatedAmbassadorCode: 'AMB-UEHGREEN',
    highlightMetric: 'Ưu đãi -5% trực tiếp tại giỏ hàng',
    accentTone: 'violet',
  },
  {
    id: 'story-ecomekong',
    quote:
      '50 bộ Khăn Lụa Tơ Sen Thủ Công & Trà Liên Hoa VIP in ép kim thương hiệu Eco Mekong trên hộp tre đan đã tạo ấn tượng sâu sắc với các đối tác quốc tế dịp tổng kết cuối năm, kèm đầy đủ chứng nhận vùng nguyên liệu.',
    author: 'Eco Mekong Solutions',
    roleLabel: 'Khách hàng Doanh nghiệp',
    filterGroup: 'customer',
    relatedAmbassadorCode: 'AMB-SENVIET',
    highlightMetric: '50 Set Quà VIP • Nghiệm thu 100%',
    accentTone: 'dark',
  },
  {
    id: 'story-minhkhoa',
    quote:
      'Portal Đại sứ giúp tôi theo dõi toàn bộ dự án Set Quà doanh nghiệp từ trạng thái Mới, Đã báo giá đến Hoàn thành và nhận 8% hoa hồng kết nối mà không tốn hàng giờ đối soát thủ công.',
    author: 'Trần Minh Khoa',
    roleLabel: 'Đại sứ Quà Tặng Doanh Nghiệp (AMB-SENVIET)',
    filterGroup: 'ambassador',
    relatedAmbassadorCode: 'AMB-SENVIET',
    highlightMetric: '8% Hoa hồng dịch vụ Set Quà B2B',
    accentTone: 'orange',
  },
];

export interface OnboardingJourneyStep {
  step: string;
  forWho: string;
  title: string;
  description: string;
  perkTag: string;
}

export const AMBASSADOR_CUSTOMER_JOURNEY: OnboardingJourneyStep[] = [
  {
    step: '01',
    forWho: 'Khách hàng & Sinh viên UEH',
    title: 'Chọn Góc Đại Sứ Yêu Thích & Nhận Ngay Ưu Đãi -5%',
    description:
      'Duyệt bộ sưu tập Sen được tuyển chọn bởi CLB hoặc KOC bạn tin tưởng. Giỏ hàng tự động kích hoạt chiết khấu đối tác -5% (tối đa 50.000đ) hoặc cho phép so sánh linh hoạt với Voucher sự kiện.',
    perkTag: 'Tiết kiệm tức thì • Không cần nhập mã thủ công',
  },
  {
    step: '02',
    forWho: 'CLB, Khoa/Viện & Doanh nghiệp',
    title: 'Đặt Thiết Kế Set Quà Sen Sự Kiện Khắc Dấu Ấn Riêng',
    description:
      'Chỉ từ 5 hộp quà (ngân sách từ 150.000đ/set), xưởng chế tác Lotus Shop hỗ trợ phối trà sen, lụa tơ sen, gốm men ngọc, khắc laser biểu trưng và gắn mã Đại sứ đồng hành.',
    perkTag: 'Báo giá nhanh • Cá nhân hóa hộp tre & thiệp hạt giống',
  },
  {
    step: '03',
    forWho: 'Đại sứ Thương hiệu B2A',
    title: 'Theo Dõi Doanh Số & Quỹ Hoa Hồng Trên Portal Riêng',
    description:
      'Đăng nhập Portal Đại sứ với tài khoản định danh riêng để kiểm tra đơn bán lẻ đã hoàn tất (10%–15%), đơn chờ đối soát và dự án Set Quà (8%) minh bạch theo thời gian thực.',
    perkTag: 'Dữ liệu riêng tư cho từng Đại sứ • Đối soát tức thì',
  },
];
