export type CategoryId =
  | 'all'
  | 'baju'
  | 'celana'
  | 'rok'
  | 'dress'
  | 'tas'
  | 'sunglasses'
  | 'shoes'
  | 'aksesoris'
  | 'paketan';

export type ProductCategoryId = Exclude<CategoryId, 'all' | 'paketan'>;

export type RentalDuration = 3 | 7;

export type CourierId = 'gosend' | 'sicepat' | 'jnt' | 'jne';

export type BankCode = 'BRI' | 'BNI' | 'BCA' | 'Mandiri';

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'return_requested'
  | 'returned'
  | 'refund_requested'
  | 'refunded'
  | 'cancelled';

export interface ProductColorVariant {
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategoryId;
  categoryLabel: string;
  description: string;
  colors: ProductColorVariant[];
  sizes: string[];
  price3Days: number;
}

export interface PackageBundle {
  id: string;
  name: string;
  occasionTag: string;
  description: string;
  itemIds: string[];
  price3Days: number;
  coverImage: string;
}

export interface PackageItemSelection {
  productId: string;
  productName: string;
  categoryLabel: string;
  image: string;
  color: string;
  size: string;
}

export interface CartItem {
  id: string;
  kind: 'product' | 'package';
  refId: string;
  name: string;
  image: string;
  basePrice3Days: number;
  quantity: number;
  color?: string;
  size?: string;
  packageSelections?: PackageItemSelection[];
}

export interface CourierOption {
  id: CourierId;
  type: 'Instan' | 'Reguler';
  name: string;
  eta: string;
  fee: number;
}

export interface VirtualAccountBank {
  code: BankCode;
  name: string;
  prefix: string;
  accentBg: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  provider: 'rotera' | 'google';
}

export interface RegisteredUser extends UserProfile {
  password: string;
}

export interface ReturnRequest {
  type: 'return' | 'refund';
  reason: string;
  method: string;
  daysLate: number;
  lateFee: number;
  submittedAt: string;
}

export interface Order {
  id: string;
  createdAt: string;
  paidAt?: string;
  rentStartDate: string;
  returnDueDate: string;
  duration: RentalDuration;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  courier: CourierOption;
  bank: BankCode;
  vaNumber: string;
  rentalSubtotal: number;
  shippingFee: number;
  depositFee: number;
  totalAmount: number;
  status: OrderStatus;
  returnRequest?: ReturnRequest;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: 'payment' | 'return' | 'support';
  orderId?: string;
}

export interface SupportMessage {
  id: string;
  channel: 'seller' | 'priority';
  sender: 'user' | 'agent';
  text: string;
  createdAt: string;
  ticketId?: string;
  orderId?: string;
  issueType?: string;
}

export interface RoteraPersistedState {
  user: UserProfile | null;
  registeredUsers: RegisteredUser[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  notifications: NotificationItem[];
  supportChats: {
    seller: SupportMessage[];
    priority: SupportMessage[];
  };
}
