import type {
  IceLevel,
  MenuFilterCategory,
  MenuItem,
  StoreBranch,
  SugarLevel,
  ToppingOption,
} from '../types/shop';

const BASE_URL =
  typeof import.meta.env !== 'undefined' && import.meta.env.BASE_URL
    ? import.meta.env.BASE_URL
    : '/';

function assetUrl(relativePath: string): string {
  const cleanBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  return `${cleanBase}${relativePath.replace(/^\//, '')}`;
}

export const HERO_IMAGE = assetUrl('src/assets/images/hero_coffee_tea_bar_1796905478621.jpg');
export const INTERIOR_IMAGE = assetUrl('src/assets/images/cafe_interior_story_1796905480859.jpg');

export const LARGE_SIZE_SURCHARGE = 10000;
export const FREE_DELIVERY_THRESHOLD = 150000;
export const STANDARD_SHIPPING_FEE = 20000;

export const SUGAR_LEVELS: SugarLevel[] = ['100%', '70%', '50%', '30%', '0%'];
export const ICE_LEVELS: IceLevel[] = ['Đá thường', 'Ít đá', 'Không đá', 'Nóng'];

export interface BaristaPreset {
  id: string;
  label: string;
  sugar: SugarLevel;
  ice: IceLevel;
  description: string;
}

export const BARISTA_PRESETS: BaristaPreset[] = [
  {
    id: 'house',
    label: 'Chuẩn quán',
    sugar: '70%',
    ice: 'Đá thường',
    description: '70% đường · Đá thường',
  },
  {
    id: 'light',
    label: 'Thanh nhẹ',
    sugar: '30%',
    ice: 'Ít đá',
    description: '30% đường · Ít đá',
  },
  {
    id: 'pure',
    label: 'Nguyên bản',
    sugar: '0%',
    ice: 'Ít đá',
    description: '0% đường · Giữ vị trà/cà phê',
  },
];

export const MENU_CATEGORIES: { id: MenuFilterCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'coffee', label: 'Cà phê' },
  { id: 'milk-tea', label: 'Trà sữa' },
  { id: 'fruit-tea', label: 'Trà trái cây' },
  { id: 'pastry', label: 'Bánh ngọt' },
];

export const TOPPINGS_CATALOG: ToppingOption[] = [
  { id: 'black-sugar-boba', name: 'Trân châu đường đen', price: 10000 },
  { id: 'salted-cream', name: 'Kem muối béo', price: 12000 },
  { id: 'cheese-foam', name: 'Kem phô mai', price: 12000 },
  { id: 'oolong-jelly', name: 'Thạch trà ô long', price: 8000 },
  { id: 'espresso-shot', name: 'Thêm 1 shot Espresso', price: 15000 },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'ca-phe-kem-muoi',
    name: 'Cà Phê Kem Muối',
    category: 'coffee',
    categoryLabel: 'Cà phê đặc sản',
    basePrice: 52000,
    description:
      'Cốt phin Robusta mật ong Buôn Ma Thuột chiết xuất chậm, phủ lớp kem muối biển đánh mịn và bột cacao nguyên chất.',
    tastingNotes: 'Cacao đậm · Kem muối mặn dịu · Hậu ngọt caramel',
    originNote: 'Rang vừa tại Đà Lạt',
    image: assetUrl('src/assets/images/drink_salted_coffee_1796905479178.jpg'),
    featured: true,
    customizable: true,
    allowHot: true,
    popularityRank: 1,
    tasteProfile: { intensity: 4, sweetness: 3, creaminess: 5 },
  },
  {
    id: 'cold-brew-cam-sa',
    name: 'Cold Brew Cam Sả',
    category: 'coffee',
    categoryLabel: 'Cà phê ủ lạnh',
    basePrice: 58000,
    description:
      'Arabica Cầu Đất ủ lạnh suốt 18 giờ cho vị sạch và thanh, kết hợp cam vàng sấy dẻo cùng hương thảo tươi.',
    tastingNotes: 'Cam chín · Hương thảo · Thanh mát không gắt',
    originNote: 'Arabica Cầu Đất 1.500m',
    image: assetUrl('src/assets/images/drink_cold_brew_orange_1796905477056.jpg'),
    featured: true,
    customizable: true,
    allowHot: false,
    popularityRank: 3,
    tasteProfile: { intensity: 3, sweetness: 2, creaminess: 1 },
  },
  {
    id: 'tra-sua-o-long-tran-chau',
    name: 'Trà Sữa Ô Long Trân Châu',
    category: 'milk-tea',
    categoryLabel: 'Trà sữa ủ lá',
    basePrice: 58000,
    description:
      'Lá Ô Long Tứ Quý Bảo Lộc sao than nhẹ, ủ tươi từng mẻ cùng sữa thanh trùng và trân châu nấu đường mía đen dẻo mềm.',
    tastingNotes: 'Hương trà rang · Sữa béo nhẹ · Trân châu đường đen',
    originNote: 'Trà Ô Long Bảo Lộc',
    image: assetUrl('src/assets/images/drink_oolong_boba_1796905500863.jpg'),
    featured: true,
    customizable: true,
    allowHot: true,
    popularityRank: 2,
    tasteProfile: { intensity: 4, sweetness: 3, creaminess: 4 },
  },
  {
    id: 'matcha-uji-kem-pho-mai',
    name: 'Matcha Uji Kem Phô Mai',
    category: 'milk-tea',
    categoryLabel: 'Trà sữa thủ công',
    basePrice: 65000,
    description:
      'Bột Matcha nghiền đá vụ xuân từ Uji (Kyoto) đánh tay bằng chổi chasen, cân bằng với sữa tươi lạnh và lớp kem phô mai mịn.',
    tastingNotes: 'Umami thanh · Kem phô mai ngậy · Hậu trà xanh',
    originNote: 'Matcha Uji Ceremonial',
    image: assetUrl('src/assets/images/drink_matcha_cheese_1796905505191.jpg'),
    featured: true,
    customizable: true,
    allowHot: true,
    popularityRank: 4,
    tasteProfile: { intensity: 4, sweetness: 2, creaminess: 5 },
  },
  {
    id: 'bac-xiu-ba-tang',
    name: 'Bạc Xỉu Ba Tầng',
    category: 'coffee',
    categoryLabel: 'Cà phê truyền thống',
    basePrice: 45000,
    description:
      'Sữa đặc truyền thống, sữa tươi thanh trùng lạnh và lớp cà phê phin đậm đà đánh bọt mịn màng.',
    tastingNotes: 'Ngọt béo hài hoà · Thơm dịu cà phê phin',
    featured: false,
    customizable: true,
    allowHot: true,
    popularityRank: 5,
    tasteProfile: { intensity: 2, sweetness: 4, creaminess: 5 },
  },
  {
    id: 'ca-phe-sua-da-sai-gon',
    name: 'Cà Phê Sữa Đá Sài Gòn',
    category: 'coffee',
    categoryLabel: 'Cà phê phin',
    basePrice: 42000,
    description:
      'Tỷ lệ phối trộn 70% Robusta rang vừa và 30% Arabica cho vị đậm tròn, thơm béo không chua gắt.',
    tastingNotes: 'Đậm vị hạt rang · Sô-cô-la đen · Sữa đặc',
    featured: false,
    customizable: true,
    allowHot: true,
    popularityRank: 6,
    tasteProfile: { intensity: 5, sweetness: 3, creaminess: 3 },
  },
  {
    id: 'tra-sua-gao-rang-genmaicha',
    name: 'Trà Sữa Gạo Rang Genmaicha',
    category: 'milk-tea',
    categoryLabel: 'Trà sữa ủ lá',
    basePrice: 55000,
    description:
      'Lục trà Nhật ủ cùng gạo lứt rang thơm nức, hoà quyện với sữa tươi ít béo, dễ uống suốt cả ngày.',
    tastingNotes: 'Gạo rang bùi · Lục trà dịu · Không ngấy',
    featured: false,
    customizable: true,
    allowHot: true,
    popularityRank: 7,
    tasteProfile: { intensity: 3, sweetness: 2, creaminess: 3 },
  },
  {
    id: 'hong-tra-sua-kem-muoi',
    name: 'Hồng Trà Sữa Kem Muối',
    category: 'milk-tea',
    categoryLabel: 'Trà sữa ủ lá',
    basePrice: 54000,
    description:
      'Hồng trà cổ thụ Hà Giang ủ đậm, quyện sữa béo nhẹ và lớp kem muối đánh tay mịn màng.',
    tastingNotes: 'Mật hoa rừng · Hồng trà ấm · Kem muối nhẹ',
    featured: false,
    customizable: true,
    allowHot: true,
    popularityRank: 8,
    tasteProfile: { intensity: 4, sweetness: 3, creaminess: 4 },
  },
  {
    id: 'tra-vai-hoa-nhai',
    name: 'Trà Vải Hoa Nhài',
    category: 'fruit-tea',
    categoryLabel: 'Trà trái cây tươi',
    basePrice: 52000,
    description:
      'Trà xanh ướp hoa nhài tự nhiên ủ lạnh cùng nước vải thanh ngọt và trái vải giòn mọng.',
    tastingNotes: 'Hoa nhài thơm nhẹ · Vải tươi giòn · Mát lành',
    featured: false,
    customizable: true,
    allowHot: false,
    popularityRank: 9,
    tasteProfile: { intensity: 2, sweetness: 3, creaminess: 1 },
  },
  {
    id: 'tra-o-long-dao-cam-sa',
    name: 'Trà Ô Long Đào Cam Sả',
    category: 'fruit-tea',
    categoryLabel: 'Trà trái cây tươi',
    basePrice: 54000,
    description:
      'Nền trà Ô Long thanh nhẹ kết hợp đào ngâm giòn, cam vàng tươi và sả đập dập thơm dịu.',
    tastingNotes: 'Đào giòn · Cam tươi · Hương sả thanh',
    featured: false,
    customizable: true,
    allowHot: false,
    popularityRank: 10,
    tasteProfile: { intensity: 3, sweetness: 3, creaminess: 1 },
  },
  {
    id: 'croissant-bo-phap',
    name: 'Croissant Bơ Pháp Nướng Sáng',
    category: 'pastry',
    categoryLabel: 'Bánh nướng mỗi ngày',
    basePrice: 48000,
    description:
      'Bánh sừng bò nghìn lớp cán tay dùng bơ lạt Normandy, vỏ giòn rụm và ruột mềm thơm mùi bơ.',
    tastingNotes: 'Bơ Pháp thơm · Vỏ giòn tan · Nướng lúc 06:30',
    featured: false,
    customizable: false,
    popularityRank: 11,
  },
  {
    id: 'tiramisu-espresso',
    name: 'Tiramisu Cà Phê Espresso',
    category: 'pastry',
    categoryLabel: 'Bánh lạnh thủ công',
    basePrice: 62000,
    description:
      'Bánh ladyfinger thấm đẫm Espresso Cầu Đất mới pha, xen kẽ kem phô mai Mascarpone béo nhẹ.',
    tastingNotes: 'Mascarpone mịn · Espresso đậm · Bột cacao đắng nhẹ',
    featured: false,
    customizable: false,
    popularityRank: 12,
  },
];

export const STORE_BRANCHES: StoreBranch[] = [
  {
    id: 'quan-1',
    name: 'Lá & Hạt — Lê Thánh Tôn (Quận 1)',
    address: '42B Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP.HCM',
    district: 'Quận 1',
    hours: '07:00 – 22:00 hàng ngày',
    phone: '028 3824 6868',
    seatingNote: '48 chỗ ngồi · Bàn làm việc dài có ổ cắm · Quầy bar thưởng trà',
  },
  {
    id: 'thao-dien',
    name: 'Lá & Hạt — Xuân Thuỷ (Thảo Điền)',
    address: '18 Xuân Thuỷ, Phường Thảo Điền, TP. Thủ Đức, TP.HCM',
    district: 'Thảo Điền',
    hours: '07:30 – 22:30 hàng ngày',
    phone: '028 3519 4242',
    seatingNote: '64 chỗ ngồi · Sân vườn ánh sáng tự nhiên · Phòng họp nhóm nhỏ',
  },
];

export const RESERVATION_TIME_SLOTS = [
  '08:00',
  '09:30',
  '11:00',
  '14:00',
  '16:00',
  '18:30',
  '20:00',
];

export const PICKUP_TIME_SLOTS = [
  'Ngay bây giờ (15 – 20 phút)',
  'Sau 30 phút',
  'Sau 1 giờ',
  'Cuối giờ chiều (17:00)',
];
