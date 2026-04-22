export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: string;
  price: number;
  cost: number;
  stockQuantity: number;
  minStockLevel: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'mobile';
  customerId?: string;
  staffId: string;
  staffName: string;
  status: 'completed' | 'refunded';
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  creditBalance: number;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  role: 'admin' | 'manager' | 'staff';
  email: string;
}
