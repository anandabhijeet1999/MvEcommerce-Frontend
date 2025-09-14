import { API_BASE_URL } from './utils';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  is2FAEnabled: boolean;
  sellerProfile?: any;
  customerProfile?: any;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  specifications?: any;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  isActive: boolean;
  seller: {
    id: string;
    businessName: string;
  };
  category: {
    id: string;
    name: string;
  };
  reviews?: any[];
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  _count?: {
    products: number;
  };
}

export interface CartItem {
  id: string;
  quantity: number;
  product: Product;
}

export interface WishlistItem {
  id: string;
  product: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  totalAmount: number;
  shippingAmount: number;
  estimatedDelivery?: string;
  trackingNumber?: string;
  createdAt: string;
  customer: User;
  seller: any;
  address: any;
  orderItems: any[];
}

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('token');
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // Auth endpoints
  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role: string;
  }) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async loginWith2FA(email: string, token: string) {
    return this.request('/auth/login-2fa', {
      method: 'POST',
      body: JSON.stringify({ email, token }),
    });
  }

  async getProfile() {
    return this.request<User>('/auth/profile');
  }

  async setup2FA() {
    return this.request('/auth/2fa/setup', { method: 'POST' });
  }

  async verify2FA(token: string) {
    return this.request('/auth/2fa/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async sendOTP(phone: string) {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  // Products endpoints
  async getProducts(filters?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
  }) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }
    
    return this.request<Product[]>(`/products?${params.toString()}`);
  }

  async getProduct(id: string) {
    return this.request<Product>(`/products/${id}`);
  }

  async getSimilarProducts(id: string) {
    return this.request<Product[]>(`/products/similar/${id}`);
  }

  async createProduct(productData: any) {
    return this.request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id: string, productData: any) {
    return this.request<Product>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/products/${id}`, { method: 'DELETE' });
  }

  // Categories endpoints
  async getCategories() {
    return this.request<Category[]>('/categories');
  }

  async getCategory(id: string) {
    return this.request<Category>(`/categories/${id}`);
  }

  // Cart endpoints
  async getCart() {
    return this.request<CartItem[]>('/cart');
  }

  async addToCart(productId: string, quantity: number = 1) {
    return this.request<CartItem>('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async updateCartItem(productId: string, quantity: number) {
    return this.request<CartItem>(`/cart/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(productId: string) {
    return this.request(`/cart/${productId}`, { method: 'DELETE' });
  }

  async clearCart() {
    return this.request('/cart', { method: 'DELETE' });
  }

  // Wishlist endpoints
  async getWishlist() {
    return this.request<WishlistItem[]>('/wishlist');
  }

  async addToWishlist(productId: string) {
    return this.request<WishlistItem>('/wishlist/add', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
  }

  async removeFromWishlist(productId: string) {
    return this.request(`/wishlist/${productId}`, { method: 'DELETE' });
  }

  async isInWishlist(productId: string) {
    return this.request<boolean>(`/wishlist/${productId}/check`);
  }

  // Orders endpoints
  async getOrders() {
    return this.request<Order[]>('/orders');
  }

  async getOrder(id: string) {
    return this.request<Order>(`/orders/${id}`);
  }

  async createOrder(orderData: any) {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(id: string, status: string, trackingNumber?: string) {
    return this.request<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, trackingNumber }),
    });
  }

  // Payment endpoints
  async createStripePaymentIntent(amount: number, orderId: string) {
    return this.request('/payment/stripe/create-intent', {
      method: 'POST',
      body: JSON.stringify({ amount, orderId }),
    });
  }

  async createRazorpayOrder(amount: number, orderId: string) {
    return this.request('/payment/razorpay/create-order', {
      method: 'POST',
      body: JSON.stringify({ amount, orderId }),
    });
  }

  async verifyStripePayment(paymentIntentId: string) {
    return this.request('/payment/stripe/verify', {
      method: 'POST',
      body: JSON.stringify({ paymentIntentId }),
    });
  }

  async verifyRazorpayPayment(paymentData: any) {
    return this.request('/payment/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify({ paymentData }),
    });
  }

  // Admin endpoints
  async getSellers() {
    return this.request<User[]>('/users/sellers');
  }

  async approveSeller(sellerId: string) {
    return this.request(`/users/sellers/${sellerId}/approve`, { method: 'PUT' });
  }

  async rejectSeller(sellerId: string) {
    return this.request(`/users/sellers/${sellerId}/reject`, { method: 'PUT' });
  }

  async approveProduct(productId: string) {
    return this.request(`/products/${productId}/approve`, { method: 'PATCH' });
  }

  async rejectProduct(productId: string) {
    return this.request(`/products/${productId}/reject`, { method: 'PATCH' });
  }
}

export const api = new ApiClient();
