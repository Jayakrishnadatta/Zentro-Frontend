import { API_BASE_URL } from '../config';

// Helper to handle requests and common error formatting
async function request(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  // Handle void or no-content responses (status 204 or empty response)
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = { message: text || 'Invalid response from server' };
  }

  if (!response.ok) {
    // If the server returns a custom error DTO with message or error details
    const errorMessage = data && (data.message || data.error) 
      ? (data.message || data.error) 
      : `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return data;
}

export const userService = {
  // 1) Authenticate: POST /api/users/login
  // Request body: { email, password }
  // Response: UserResponseDto { userId, firstName, lastName, email, mobileNumber, role }
  async login(email, password) {
    return request('/api/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // 2) Register: POST /api/users/register
  // Request body: UserRegisterDto { firstName, lastName, email, mobileNumber, password }
  // Response: UserResponseDto
  async register({ firstName, lastName, email, mobileNumber, password }) {
    return request('/api/users/register', {
      method: 'POST',
      body: JSON.stringify({ firstName, lastName, email, mobileNumber, password }),
    });
  },

  // 3) Get user by id: GET /api/users/{userId}
  // Response: UserResponseDto
  async getUserById(userId) {
    return request(`/api/users/${userId}`, {
      method: 'GET',
    });
  },

  // 4) Get all users: GET /api/users/
  // Response: List<UserResponseDto>
  async getAllUsers() {
    return request('/api/users/', {
      method: 'GET',
    });
  },

  // 5) Delete user: DELETE /api/users/{userId}
  // Response: void
  async deleteUser(userId) {
    return request(`/api/users/${userId}`, {
      method: 'DELETE',
    });
  },

  // 6) Update user: PUT /api/users/{userId}
  // Request body: UserRegisterDto
  // Response: UserResponseDto
  async updateUser(userId, { firstName, lastName, email, mobileNumber, password }) {
    return request(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ firstName, lastName, email, mobileNumber, password }),
    });
  },

  // 7) Change password: PATCH /api/users/{userId}/change-password
  // Request body: UserRegisterDto (only password is required)
  // Response: void
  async changePassword(userId, password) {
    return request(`/api/users/${userId}/change-password`, {
      method: 'PATCH',
      body: JSON.stringify({ password }),
    });
  }
};

export const productService = {
  // 1) Add Product: POST /api/products/
  // Request body: ProductRequestDto
  // Response: ProductResponseDto
  async addProduct(productData) {
    return request('/api/products/', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  // 2) Update Product: PUT /api/products/{productId}
  // Request body: ProductRequestDto
  // Response: ProductResponseDto
  async updateProduct(productId, productData) {
    return request(`/api/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  // 3) Delete Product: DELETE /api/products/{productId}
  // Response: void
  async deleteProduct(productId) {
    return request(`/api/products/${productId}`, {
      method: 'DELETE',
    });
  },

  // 4) Get Product by ID: GET /api/products/{productId}
  // Response: ProductResponseDto
  async getProductById(productId) {
    return request(`/api/products/${productId}`, {
      method: 'GET',
    });
  },

  // 5) Get All Products: GET /api/products/
  // Response: List<ProductResponseDto>
  async getAllProducts() {
    return request('/api/products/', {
      method: 'GET',
    });
  },

  // 6) Search Products: GET /api/products/search/{keyword}
  // Response: List<ProductResponseDto>
  async searchProducts(keyword) {
    return request(`/api/products/search/${encodeURIComponent(keyword)}`, {
      method: 'GET',
    });
  },

  // 7) Get Products by Category: GET /api/products/category/{categoryId}
  // Response: List<ProductResponseDto>
  async getProductsByCategory(categoryId) {
    return request(`/api/products/category/${categoryId}`, {
      method: 'GET',
    });
  }
};

export const cartService = {
  // 1) Add To Cart: POST /api/cart/{userId}/items
  // Request body: { productId, quantity }
  // Response: CartResponse
  async addToCart(userId, productId, quantity = 1) {
    return request(`/api/cart/${userId}/items`, {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  },

  // 2) Get Cart: GET /api/cart/{userId}
  // Response: CartResponse
  async getCart(userId) {
    return request(`/api/cart/${userId}`, {
      method: 'GET',
    });
  },

  // 3) Update Quantity: PATCH /api/cart/{userId}/items/{productId}/quantity/{quantity}
  // Response: CartResponse
  async updateQuantity(userId, productId, quantity) {
    return request(`/api/cart/${userId}/items/${productId}/quantity/${quantity}`, {
      method: 'PATCH',
    });
  },

  // 4) Remove From Cart: DELETE /api/cart/{userId}/items/{productId}
  // Response: CartResponse
  async removeFromCart(userId, productId) {
    return request(`/api/cart/${userId}/items/${productId}`, {
      method: 'DELETE',
    });
  },

  // 5) Clear Cart: DELETE /api/cart/{userId}
  // Response: void
  async clearCart(userId) {
    return request(`/api/cart/${userId}`, {
      method: 'DELETE',
    });
  }
};

export const addressService = {
  // 1) Add Address: POST /api/addresses/{userId}
  async addAddress(userId, addressData) {
    return request(`/api/addresses/${userId}`, {
      method: 'POST',
      body: JSON.stringify(addressData),
    });
  },

  // 2) Get Address by User ID: GET /api/addresses/user/{userId}
  async getAddressesByUserId(userId) {
    return request(`/api/addresses/user/${userId}`, {
      method: 'GET',
    });
  },

  // 3) Update Address: PUT /api/addresses/{addressId}
  async updateAddress(addressId, addressData) {
    return request(`/api/addresses/${addressId}`, {
      method: 'PUT',
      body: JSON.stringify(addressData),
    });
  },

  // 4) Delete Address: DELETE /api/addresses/{addressId}
  async deleteAddress(addressId) {
    return request(`/api/addresses/${addressId}`, {
      method: 'DELETE',
    });
  }
};


export const orderService = {
  // 1) Place Order: POST /api/orders/{userId}
  // Request body: { addressId, paymentMethod }
  //   addressId     : number  — ID of the delivery address
  //   paymentMethod : string  — Enum: RAZORPAY | CREDIT_CARD | UPI | CASH_ON_DELIVERY
  // Response: OrderResponseDto
  //   { orderId, orderStatus, paymentStatus, totalPrice, orderedAt }
  //   orderStatus  : PENDING | PLACED | CONFIRMED | SHIPPED | DELIVERED | CANCELLED
  //   paymentStatus: PENDING | PAID | FAILED | REFUNDED | CANCELLED
  async placeOrder(userId, addressId, paymentMethod = 'CREDIT_CARD') {
    return request(`/api/orders/${userId}`, {
      method: 'POST',
      body: JSON.stringify({ addressId, paymentMethod }),
    });
  },

  // 2) Get Order by ID: GET /api/orders/{orderId}
  // Response: OrderResponseDto[]
  async getOrderById(orderId) {
    return request(`/api/orders/${orderId}`, {
      method: 'GET',
    });
  },

  // 3) Get Orders by User ID: GET /api/orders/user/{userId}
  // Response: OrderResponseDto[]
  async getOrdersByUserId(userId) {
    return request(`/api/orders/user/${userId}`, {
      method: 'GET',
    });
  },

  // 4) Get All Orders: GET /api/orders/
  // Response: OrderResponseDto[]
  async getAllOrders() {
    return request('/api/orders/', {
      method: 'GET',
    });
  },

  // 5) Cancel Order: PATCH /api/orders/{orderId}/cancel
  async cancelOrder(orderId) {
    return request(`/api/orders/${orderId}/cancel`, {
      method: 'PATCH',
    });
  },

  // 6) Update Order Status: PATCH /api/orders/{orderId}/status/{status}
  async updateOrderStatus(orderId, status) {
    return request(`/api/orders/${orderId}/status/${status}`, {
      method: 'PATCH',
    });
  }
};

export const wishlistService = {
  // 1) Add to Wishlist: POST /api/wishlist/
  // Request: { userId, productId }
  // Response: void (200 OK)
  async addToWishlist(userId, productId) {
    return request(`/api/wishlist/`, {
      method: 'POST',
      body: JSON.stringify({ userId, productId }),
    });
  },

  // 2) Remove from Wishlist: DELETE /api/wishlist/
  // Request: { userId, productId }
  // Response: void (200 OK)
  async removeFromWishlist(userId, productId) {
    return request(`/api/wishlist/`, {
      method: 'DELETE',
      body: JSON.stringify({ userId, productId }),
    });
  },

  // 3) Get User Wishlist: GET /api/wishlist/user/{userId}
  // Response: List<WishlistResponseDto>
  async getWishlistByUserId(userId) {
    return request(`/api/wishlist/user/${userId}`, {
      method: 'GET',
    });
  }
};
export const reviewService = {
  // 1) Create Review: POST /api/reviews/user/{userId}
  // Request body: ReviewRequestDto { productId, rating, reviewComment }
  // Response: ReviewResponse
  async addReview(userId, reviewData) {
    return request(`/api/reviews/user/${userId}`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  // 2) Update Review: PUT /api/reviews/{reviewId}
  // Request body: ReviewRequestDto (productId optional)
  // Response: ReviewResponse
  async updateReview(reviewId, reviewData) {
    return request(`/api/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(reviewData),
    });
  },

  // 3) Delete Review: DELETE /api/reviews/{reviewId}
  // Response: void (200 OK)
  async deleteReview(reviewId) {
    return request(`/api/reviews/${reviewId}`, {
      method: 'DELETE',
    });
  },

  // 4) Get Reviews for a Product: GET /api/reviews/product/{productId}
  // Response: Array of ReviewResponse
  async getReviewsByProduct(productId) {
    return request(`/api/reviews/product/${productId}`, {
      method: 'GET',
    });
  },
};

// =============================================================================
// Payment Service  —  /api/payments
// =============================================================================
export const paymentService = {

  // 1) Process Payment: POST /api/payments/
  // Initiates a payment for an already-placed order.
  // Request body: PaymentRequestDto
  //   orderId       : number  — orderId from the placeOrder response
  //   paymentMethod : string  — RAZORPAY | CREDIT_CARD | UPI | CASH_ON_DELIVERY
  // Response: PaymentResponseDto
  //   paymentId     : number  — Internal payment record ID
  //   amount        : number  — Amount charged (e.g. 1050.00)
  //   paymentStatus : string  — PENDING | PAID | FAILED | REFUNDED | CANCELLED
  //   gatewayOrderId: string  — Razorpay order ID (only for RAZORPAY method)
  async processPayment(orderId, paymentMethod) {
    return request('/api/payments/', {
      method: 'POST',
      body: JSON.stringify({ orderId, paymentMethod }),
    });
  },

  // 2) Verify Razorpay Payment: POST /api/payments/razorpay/verify
  // Call this after Razorpay SDK fires its success callback.
  // Request body: RazorpayVerifyRequestDto
  //   razorpayOrderId  : string — From gatewayOrderId (e.g. "order_xyz123")
  //   razorpayPaymentId: string — From Razorpay callback (e.g. "pay_abc456")
  //   razorpaySignature: string — HMAC-SHA256 signature from Razorpay
  // Response: PaymentResponseDto
  //   paymentId    : number
  //   amount       : number
  //   paymentStatus: string  — "PAID" on success
  //   paidAt       : string  — ISO 8601 (e.g. "2026-07-19T11:24:35")
  async verifyRazorpay(razorpayOrderId, razorpayPaymentId, razorpaySignature) {
    return request('/api/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify({ razorpayOrderId, razorpayPaymentId, razorpaySignature }),
    });
  },

  // 3) Get Payment by Order ID: GET /api/payments/order/{orderId}
  // Fetch the payment record linked to a specific order.
  // Response: PaymentResponseDto
  //   paymentId     : number
  //   amount        : number
  //   paymentStatus : string  — PENDING | PAID | FAILED | REFUNDED | CANCELLED
  //   gatewayOrderId: string | null
  //   paidAt        : string | null
  async getPaymentByOrder(orderId) {
    return request(`/api/payments/order/${orderId}`, {
      method: 'GET',
    });
  },

  // 4) Get All Payments: GET /api/payments/
  // Admin only — returns all payment records.
  // Response: PaymentResponseDto[]
  async getAllPayments() {
    return request('/api/payments/', {
      method: 'GET',
    });
  },

  // 5) Refund Payment: PATCH /api/payments/{paymentId}/refund
  // Triggers a refund for a PAID payment.
  // Response: PaymentResponseDto  { paymentStatus: "REFUNDED" }
  async refundPayment(paymentId) {
    return request(`/api/payments/${paymentId}/refund`, {
      method: 'PATCH',
    });
  },
};

// =============================================================================
// ENUM REFERENCE
// =============================================================================
// PaymentMethod (sent in request body):
//   RAZORPAY          — Gateway; requires verifyRazorpay() after SDK callback
//   CREDIT_CARD       — Direct card
//   UPI               — UPI direct
//   CASH_ON_DELIVERY  — No upfront payment
//
// PaymentStatus (returned in response):
//   PENDING    — Initiated, not confirmed
//   PAID       — Paid successfully
//   FAILED     — Payment failed
//   REFUNDED   — Refund processed
//   CANCELLED  — Payment cancelled
//
// OrderStatus (returned in response):
//   PENDING    — Created, not placed
//   PLACED     — Placed, awaiting confirmation
//   CONFIRMED  — Confirmed by seller
//   SHIPPED    — Out for delivery
//   DELIVERED  — Delivered  ← "Write a Review" unlocks here
//   CANCELLED  — Cancelled
// =============================================================================
