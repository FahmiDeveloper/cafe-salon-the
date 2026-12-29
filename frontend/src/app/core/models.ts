export interface CafeSettings {
  id: number;
  name: string;
  tagline: string;
  logoUrl: string;
  heroImage: string;
  aboutText: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  city: string;
  mapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  openingHours: string; // JSON string
  currency: string;
  loyaltyEnabled: boolean;
  loyaltyThreshold: number;
  deliveryEnabled: boolean;
  onlinePaymentEnabled: boolean;
  qrBaseUrl: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export interface ProductOption {
  id?: number;
  groupCode: string;
  groupLabel: string;
  optionValue: string;
  priceDelta: number;
  defaultOption: boolean;
  sortOrder: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  allergens?: string;
  category: Category;
  formula: boolean;
  featured: boolean;
  customizable: boolean;
  available: boolean;
  visible: boolean;
  sortOrder?: number;
  options?: ProductOption[];
}

export interface Supplement {
  id: number;
  name: string;
  price: number;
  available: boolean;
}

export interface CafeTable {
  id: number;
  number: number;
  label: string;
  seats: number;
  active: boolean;
}

export interface DeliveryZone {
  id: number;
  name: string;
  fee: number;
  estimatedMinutes: number;
  active: boolean;
}

export interface GalleryImage {
  id: number;
  imageUrl: string;
  caption: string;
}

export interface OrderItem {
  id: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  optionsJson: string;
  supplementsJson: string;
  lineTotal: number;
  notes?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  mode: 'SUR_PLACE' | 'A_EMPORTER' | 'LIVRAISON';
  status: 'NOUVELLE' | 'EN_PREPARATION' | 'PRETE' | 'LIVREE_PAYEE' | 'ANNULEE';
  paymentMethod: 'CAISSE' | 'LIVRAISON' | 'EN_LIGNE';
  paymentStatus: string;
  table?: CafeTable;
  customerName: string;
  customerPhone?: string;
  pickupTime?: string;
  deliveryZone?: DeliveryZone;
  deliveryAddress?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  loyaltyPointsEarned: number;
  notes?: string;
  createdAt: string;
  items: OrderItem[];
}

export interface LoyaltyProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  loyaltyPoints: number;
  threshold: number;
  favorites: Product[];
  history: { id: number; pointsDelta: number; description: string; createdAt: string }[];
}
