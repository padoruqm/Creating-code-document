import type { ImageSourcePropType } from 'react-native';

export interface PortalBanner {
  id: string;
  tag: string;
  title: string;
  desc: string;
  cta: string;
  accent: string;
  background: string;
  image: ImageSourcePropType;
}

export interface PortalFeature {
  icon: ImageSourcePropType;
  title: string;
  desc: string;
}

export interface PortalStep {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export interface PortalStat {
  label: string;
  targetValue: number;
  suffix: string;
}

export const DEFAULT_MARQUEE =
  'CHÀO MỪNG BẠN ĐẾN VỚI AI DOCGEN - NỀN TẢNG TẠO TÀI LIỆU KỸ THUẬT TỰ ĐỘNG, NHANH VÀ CHÍNH XÁC.';


  export const PORTAL_BANNERS: PortalBanner[] = [
    {
      id: 'banner-1',
      tag: 'AI Documentation',
      title: 'Tăng tốc tạo tài liệu kỹ thuật với giao diện công nghệ trực quan và hiện đại',
      desc: 'Biến mã nguồn, kiến trúc và quy trình bàn giao thành tài liệu rõ ràng trong một không gian số chuyên nghiệp hơn.',
      cta: 'Thử ngay',
      accent: '#F7D154',
      background: '#102A56',
      image: require('@/assets/images/portal/banner/hero-tech-linear-blue.jpg'),
    },
    {
      id: 'banner-2',
      tag: 'Code Insight',
      title: 'Phân tích mã nguồn sâu hơn với lớp dữ liệu trực quan và ngữ cảnh rõ ràng',
      desc: 'Từ cấu trúc module đến luồng xử lý, AI hỗ trợ đội phát triển đọc hiểu hệ thống nhanh hơn và chính xác hơn.',
      cta: 'Khám phá',
      accent: '#8AF4D8',
      background: '#0E3B47',
      image: require('@/assets/images/portal/banner/hero-tech-circle-blue.jpg'),
    },
    {
      id: 'banner-3',
      tag: 'Team Workflow',
      title: 'Chuẩn hóa quy trình tài liệu cho team kỹ thuật trong một nền tảng đồng nhất',
      desc: 'Tạo trải nghiệm tài liệu nhất quán cho phát triển, kiểm thử, vận hành và bàn giao.',
      cta: 'Tìm hiểu thêm',
      accent: '#9FC9FF',
      background: '#36235B',
      image: require('@/assets/images/portal/banner/hero-tech-wave-grid.jpg'),
    },
  ];

  export const PORTAL_FEATURES: PortalFeature[] = [
    {
      icon: { uri: 'https://img.icons8.com/fluency/96/artificial-intelligence.png' },
      title: 'AI Tự động hóa',
      desc: 'Tự động phân tích và tạo tài liệu kỹ thuật từ mã nguồn Python chỉ trong vài giây.',
    },
    {
      icon: { uri: 'https://img.icons8.com/fluency/96/document.png' },
      title: 'Tài liệu chuẩn mực',
      desc: 'Xuất tài liệu theo chuẩn Markdown, PDF với cấu trúc rõ ràng, dễ đọc và dễ bàn giao.',
    },
    {
      icon: { uri: 'https://img.icons8.com/fluency/96/rocket.png' },
      title: 'Nhanh chóng và chính xác',
      desc: 'Xử lý hàng nghìn dòng code trong thời gian thực, giảm công việc thủ công cho team kỹ thuật.',
    },
    {
      icon: { uri: 'https://img.icons8.com/fluency/96/chat.png' },
      title: 'AI Chat hỗ trợ',
      desc: 'Trợ lý AI sẵn sàng giải thích, tóm tắt và trả lời câu hỏi về code của bạn.',
    },
  ];

  export const PORTAL_STEPS: PortalStep[] = [
    {
      id: '01',
      title: 'Upload mã nguồn',
      desc: 'Tải lên file Python hoặc kết nối repository GitHub của bạn.',
      icon: 'cloud-upload-outline',
    },
    {
      id: '02',
      title: 'AI phân tích',
      desc: 'Hệ thống AI đọc hiểu toàn bộ cấu trúc và logic của mã nguồn.',
      icon: 'analytics-outline',
    },
    {
      id: '03',
      title: 'Nhận tài liệu',
      desc: 'Tải về tài liệu hoàn chỉnh theo chuẩn Markdown, PDF, HTML.',
      icon: 'receipt-outline',
    },
  ];

  export const PORTAL_STATS: PortalStat[] = [
    { label: 'Tài liệu đã tạo', targetValue: 10, suffix: 'K+' },
    { label: 'Dự án', targetValue: 500, suffix: '+' },
    { label: 'Độ chính xác', targetValue: 99, suffix: '%' },
    { label: 'Hoạt động', targetValue: 24, suffix: '/7' },
  ];

  export const PORTAL_FOOTER_LINKS = [
    { label: 'Trang chủ', path: '/portal' },
    { label: 'Giới thiệu', path: '/portal/about' },
    { label: 'Tin tức', path: '/portal/news' },
    { label: 'Liên hệ', path: '/portal/contact' },
  ];

  export const PORTAL_FOOTER_FEATURE_LINKS = [
    { label: 'Tạo tài liệu AI', path: '/home-chat' },
    { label: 'Phân tích mã nguồn', path: '/portal/about' },
    { label: 'Quản lý dự án', path: '/manage' },
    { label: 'AI Chat hỗ trợ', path: '/home-chat' },
  ];

  export const PORTAL_FOOTER_LEGAL_LINKS = [
    { label: 'Chính sách bảo mật', path: '/portal/privacy-policy' },
    { label: 'Điều khoản sử dụng', path: '/portal/terms-of-use' },
  ];

  export const PORTAL_COMPANY = {
    organizationName: 'Công ty CP DQSoft',
    label: 'AI Documentation Platform',
    name: 'CreateDocumentGenerateAI',
    corporation: 'Công ty CP DQSoft',
    address: '334 Thanh Xuân, TP.Hà Nội',
    email: 'support@aidocgen.vn',
    facebook: '',
    tiktok: '',
    youtube: '',
    description:
      'Hệ thống tự động tạo tài liệu kỹ thuật cho mã nguồn bằng trí tuệ nhân tạo, giúp đội ngũ phát triển làm việc nhanh và nhất quán hơn.',
  };
