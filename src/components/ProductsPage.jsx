import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { API_BASE_URL } from '../config';
import { productService, cartService, addressService, orderService, wishlistService, reviewService, paymentService } from '../services/api';
import { ReviewModal } from './ReviewModal';
import { 
  ShoppingCart, 
  ShieldCheck,
  Star,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Loader,
  Search,
  X,
  CheckCircle,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Send,
  Bell,
  ArrowUpDown
} from 'lucide-react';



const getProductSpecs = (product) => {
  if (!product) return [];
  const title = (product.productName || '').toLowerCase();
  const category = (product.category || '').toLowerCase();
  
  if (category === 'electronics' || title.includes('headphones') || title.includes('display') || title.includes('keyboard')) {
    if (title.includes('headphone')) {
      return ["40mm Dynamic Drivers", "Hybrid Active Noise Cancelling", "Up to 40 Hours Playtime", "Bluetooth 5.3 & Low Latency"];
    }
    if (title.includes('keyboard')) {
      return ["Gasket Mounted Structure", "Hot-swappable Custom Switches", "Per-key Dynamic RGB", "CNC Anodized Aluminum Frame"];
    }
    return ["4K UHD (3840x2160) @ 144Hz", "IPS Panel with 1ms Response Time", "VESA DisplayHDR 400 Certified", "USB-C with Power Delivery"];
  }
  if (category === 'fashion' || title.includes('sneaker') || title.includes('jacket')) {
    if (title.includes('sneaker')) {
      return ["Responsive Commuter Midsole", "Water-resistant Mesh Upper", "Recycled Grip Rubber Outsole", "Anatomically Shaped Insole"];
    }
    return ["Premium Merino Wool Shell", "Waterproof YKK Zippers", "Smart Utility Magnetic Pockets", "Adjustable Storm Protection Hood"];
  }
  return ["Weatherproof TPU Fabric", "24L Smart Expansion Chamber", "Magnetic Fidlock Hardware", "Airflow Ergonomic Shoulder Straps"];
};

const normalizeCartResponse = (backendCart) => {
  if (!backendCart || !backendCart.items) return [];
  return backendCart.items.map(item => {
    const thumbnailUrl = item.imageUrl && !item.imageUrl.startsWith('http') 
      ? `${API_BASE_URL}${item.imageUrl}` 
      : item.imageUrl;

    return {
      cartItemId: item.cartItemId.toString(),
      productId: item.productId.toString(),
      name: item.productName,
      thumbnail: thumbnailUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      variantLabel: null,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.totalPrice,
      addOns: [],
      isPreOrder: false,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
    };
  });
};

export default function ProductsPage({ 
  user, 
  onLogout, 
  cartItems, 
  setCartItems, 
  isCartOpen, 
  setIsCartOpen,
  isWishlistOpen = false,
  setIsWishlistOpen = () => {},
  onWishlistCountChange = () => {},
  searchQuery = '',
  setSearchQuery = () => {},
  onAddOrder = () => {}
}) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState(null);

  const [activeCategory, setActiveCategory] = useState('All');
  const [checkoutData, setCheckoutData] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [wishlistToast, setWishlistToast] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [orderItemsForReview, setOrderItemsForReview] = useState([]);

  // Multi-step checkout modal
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1); // 1=Address, 2=Payment, 3=Confirm
  const [addressForm, setAddressForm] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India'
  });
  const [addressFormError, setAddressFormError] = useState('');
  const [existingAddressId, setExistingAddressId] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    method: 'CREDIT_CARD',
    cardNumber: '', expiry: '', cvv: '', upiId: ''
  });
  const [paymentFormError, setPaymentFormError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  
  // Track active variant per product ID
  const [activeVariants, setActiveVariants] = useState({});
  const [sortBy, setSortBy] = useState('featured');

  // 3D card animation tracking
  const [animatingWishlist, setAnimatingWishlist] = useState({});
  const [animatingCart, setAnimatingCart] = useState({});

  // Flash sale countdown state
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 45, seconds: 30 });

  // Coupon States
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    if (couponInput.toUpperCase() === 'ZENTO10') {
      setAppliedCoupon({ code: 'ZENTO10', discount: 10, type: 'percent' });
      setCouponInput('');
    } else if (couponInput.toUpperCase() === 'VIPGOLD') {
      setAppliedCoupon({ code: 'VIPGOLD', discount: 20, type: 'percent' });
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code.');
    }
  };


  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          clearInterval(interval);
          return prev;
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      (product.productName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.productDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.brandName || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = true;
    if (activeCategory === 'Wishlist') {
      matchesCategory = favorites.includes(Number(product.id)) || favorites.includes(product.id);
    } else if (activeCategory !== 'All') {
      matchesCategory = (product.category || '').toLowerCase() === activeCategory.toLowerCase();
    }

    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'lowToHigh') {
      return a.discountPrice - b.discountPrice;
    }
    if (sortBy === 'highToLow') {
      return b.discountPrice - a.discountPrice;
    }
    return 0;
  });

  // Normalize a raw product from the API into the UI shape
  const normalizeProduct = (p) => {
    const categoryMap = {
      1: 'Electronics',
      2: 'Fashion',
      3: 'Accessories',
    };
    const qty = p.availableQuantity ?? p.stockQuantity ?? p.quantity ?? 10;
    return {
      id: p.productId.toString(),
      productId: p.productId,
      productName: p.productName,
      productDescription: p.productDescription,
      brandName: p.brandName,
      originalPrice: p.originalPrice,
      discountPrice: p.discountPrice,
      availableQuantity: qty,
      stockQuantity: qty,
      imageUrl: p.imageUrl && !p.imageUrl.startsWith('http')
        ? `${API_BASE_URL}${p.imageUrl}`
        : p.imageUrl,
      category: categoryMap[p.categoryId] || p.categoryName || 'Electronics',
      rating: p.averageRating > 0 ? p.averageRating : 4.5,
      reviews: p.soldQuantity > 0 ? p.soldQuantity * 3 + 5 : 42,
      badge: qty < 5 ? 'LOW STOCK' : null,
      variants: [
        { id: `${p.productId}-default`, label: 'Standard', price: p.discountPrice, inStock: qty > 0, color: '#3E3E3F' }
      ]
    };
  };

  // GET /api/products/ — fetch all products
  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const data = await productService.getAllProducts();
      setProducts((data || []).map(normalizeProduct));
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setProductsError(err.message);
      setProducts([]);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // GET /api/products/category/{categoryId} — fetch by category from backend
  const fetchProductsByCategory = async (categoryId) => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const data = await productService.getProductsByCategory(categoryId);
      setProducts((data || []).map(normalizeProduct));
    } catch (err) {
      console.error('Failed to fetch products by category:', err);
      setProductsError(err.message);
      setProducts([]);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // GET /api/products/search/{keyword} — search products via backend
  const fetchProductsBySearch = async (keyword) => {
    if (!keyword || !keyword.trim()) {
      fetchProducts();
      return;
    }
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const data = await productService.searchProducts(keyword.trim());
      setProducts((data || []).map(normalizeProduct));
    } catch (err) {
      console.error('Failed to search products:', err);
      setProductsError(err.message);
      setProducts([]);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // GET /api/products/{productId} — fetch single product detail
  const fetchProductById = async (productId) => {
    try {
      const p = await productService.getProductById(productId);
      return normalizeProduct(p);
    } catch (err) {
      console.error('Failed to fetch product by id:', err);
      return null;
    }
  };

  const fetchCart = async () => {
    const userId = user?.userId || user?.id;
    if (!userId) return;
    try {
      const backendCart = await cartService.getCart(userId);
      const normalized = normalizeCartResponse(backendCart);
      setCartItems(normalized);
    } catch (err) {
      if (err.message && err.message.includes("Cart not found")) {
        setCartItems([]);
      } else {
        console.error("Failed to fetch cart from MySQL database:", err);
      }
    }
  };

  const fetchWishlist = async () => {
    const userId = user?.userId || user?.id || 'guest';
    const localSaved = localStorage.getItem(`zento-wishlist-${userId}`);
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        if (Array.isArray(parsed)) setFavorites(parsed.map(Number));
      } catch (e) {}
    }
    if (!userId || userId === 'guest') return;
    try {
      const backendWishlist = await wishlistService.getWishlistByUserId(userId);
      if (backendWishlist && Array.isArray(backendWishlist)) {
        const productIds = backendWishlist.map(item => Number(item.productId));
        setFavorites(productIds);
      }
    } catch (err) {
      console.warn("Could not sync wishlist with backend API, using local wishlist state:", err);
    }
  };

  useEffect(() => {
    const userId = user?.userId || user?.id || 'guest';
    localStorage.setItem(`zento-wishlist-${userId}`, JSON.stringify(favorites));
    if (onWishlistCountChange) {
      onWishlistCountChange(favorites.length);
    }
  }, [favorites, user]);

  useEffect(() => {
    fetchProducts();
    fetchCart();
    fetchWishlist();
  }, [user]);

  // Search via backend: GET /api/products/search/{keyword}
  useEffect(() => {
    if (!searchQuery || !searchQuery.trim()) {
      fetchProducts();
      return;
    }
    const debounce = setTimeout(() => {
      fetchProductsBySearch(searchQuery);
    }, 400);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  const addToCart = async (product, chosenVariant = null) => {
    // Trigger 3D animation
    setAnimatingCart(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAnimatingCart(prev => ({ ...prev, [product.id]: false }));
    }, 600);

    const userId = user?.userId || user?.id || 1;

    try {
      const backendCart = await cartService.addToCart(userId, parseInt(product.id), 1);
      const normalized = normalizeCartResponse(backendCart);
      setCartItems(normalized);
      setIsWishlistOpen(false);
      setIsCartOpen(true);
    } catch (error) {
      console.error('Cart add error:', error);
      alert('Could not add item to cart. Please try again.');
    }
  };

  const updateQuantity = async (cartItemId, amount) => {
    const item = cartItems.find(i => i.cartItemId === cartItemId);
    if (!item) return;
    const newQty = item.quantity + amount;
    const userId = user?.userId || user?.id || 1;

    try {
      if (newQty <= 0) {
        const backendCart = await cartService.removeFromCart(userId, parseInt(item.productId));
        setCartItems(normalizeCartResponse(backendCart));
      } else {
        const backendCart = await cartService.updateQuantity(userId, parseInt(item.productId), newQty);
        setCartItems(normalizeCartResponse(backendCart));
      }
    } catch (error) {
      console.error('Cart update error:', error);
      alert('Could not update quantity. Please try again.');
    }
  };

  const removeFromCart = async (cartItemId) => {
    const item = cartItems.find(i => i.cartItemId === cartItemId);
    if (!item) return;
    const userId = user?.userId || user?.id || 1;

    try {
      const backendCart = await cartService.removeFromCart(userId, parseInt(item.productId));
      setCartItems(normalizeCartResponse(backendCart));
    } catch (error) {
      console.error('Cart item remove error:', error);
      alert('Could not remove item. Please try again.');
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  // Fixed: moved out of handleCheckout — now correctly in component scope
  const handleReviewSubmit = async (productId, rating, comment) => {
    const userId = user?.userId || user?.id || 1;
    try {
      await reviewService.addReview(userId, { productId, rating, reviewComment: comment });
      setShowReviewModal(false);
      alert('Thank you! Your review has been submitted.');
    } catch (err) {
      console.error('Review submit error:', err);
      alert('Failed to submit review. Please try again.');
    }
  };

  // Opens multi-step checkout modal and pre-loads existing address
  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    const userId = user?.userId || user?.id || 1;
    try {
      const addresses = await addressService.getAddressesByUserId(userId);
      if (addresses && addresses.length > 0) {
        const addr = addresses[0];
        setExistingAddressId(addr.addressId);
        setAddressForm({
          street: addr.street || '',
          city: addr.city || '',
          state: addr.state || '',
          zipCode: addr.zipCode || '',
          country: addr.country || 'India'
        });
      } else {
        setExistingAddressId(null);
        setAddressForm({ street: '', city: '', state: '', zipCode: '', country: 'India' });
      }
    } catch {
      setExistingAddressId(null);
      setAddressForm({ street: '', city: '', state: '', zipCode: '', country: 'India' });
    }
    setCheckoutStep(1);
    setAddressFormError('');
    setPaymentFormError('');
    setIsCheckoutModalOpen(true);
    setIsCartOpen(false);
  };

  // Validates address step and advances to payment
  const handleAddressNext = () => {
    const { street, city, state, zipCode, country } = addressForm;
    if (!street.trim() || !city.trim() || !state.trim() || !zipCode.trim() || !country.trim()) {
      setAddressFormError('All address fields are required.');
      return;
    }
    setAddressFormError('');
    setCheckoutStep(2);
  };

  // Validates payment step and advances to confirm
  const handlePaymentNext = () => {
    if (paymentForm.method === 'CREDIT_CARD') {
      if (!paymentForm.cardNumber.trim() || paymentForm.cardNumber.replace(/\s/g,'').length < 16) {
        setPaymentFormError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!paymentForm.expiry.trim()) {
        setPaymentFormError('Please enter card expiry (MM/YY).');
        return;
      }
      if (!paymentForm.cvv.trim() || paymentForm.cvv.length < 3) {
        setPaymentFormError('Please enter a valid CVV.');
        return;
      }
    } else if (paymentForm.method === 'UPI') {
      if (!paymentForm.upiId.trim() || !paymentForm.upiId.includes('@')) {
        setPaymentFormError('Please enter a valid UPI ID (e.g. name@upi).');
        return;
      }
    }
    setPaymentFormError('');
    setCheckoutStep(3);
  };

  // Actual API call — 3-step payment flow:
  //   Step 1: POST /api/orders/{userId}         → { orderId, orderStatus, paymentStatus, totalPrice }
  //   Step 2: POST /api/payments/               → { paymentId, gatewayOrderId, paymentStatus }
  //   Step 3: POST /api/payments/razorpay/verify → { paymentStatus: 'PAID' }  (Razorpay only)
  const handlePlaceOrder = async () => {
    setIsCheckingOut(true);
    const userId = user?.userId || user?.id || 1;
    try {
      // ── Step 1: Create/reuse delivery address ─────────────────────────────
      let addressId = existingAddressId;
      if (!addressId) {
        const newAddress = await addressService.addAddress(userId, {
          street: addressForm.street,
          city: addressForm.city,
          state: addressForm.state,
          zipCode: addressForm.zipCode,
          country: addressForm.country
        });
        addressId = newAddress.addressId;
      }

      // ── Step 2: Place the order ────────────────────────────────────────────
      // POST /api/orders/{userId}  body: { addressId, paymentMethod }
      // Response shape: { orderId, orderStatus, paymentStatus, totalPrice, orderedAt }
      const orderResponse = await orderService.placeOrder(userId, addressId, paymentForm.method);

      // Handle both old array format and new object format from backend
      const placedOrderId = Array.isArray(orderResponse)
        ? (orderResponse[0]?.orderId ?? Math.floor(100 + Math.random() * 900))
        : (orderResponse?.orderId ?? Math.floor(100 + Math.random() * 900));

      // ── Step 3: Initiate payment ───────────────────────────────────────────
      // POST /api/payments/  body: { orderId, paymentMethod }
      // Response: { paymentId, amount, paymentStatus, gatewayOrderId }
      let paymentRecord = null;
      try {
        paymentRecord = await paymentService.processPayment(placedOrderId, paymentForm.method);
      } catch (payErr) {
        console.warn('processPayment call failed (backend may not be ready):', payErr.message);
      }

      // ── Step 4: Razorpay gateway verification (Razorpay method only) ───────
      // POST /api/payments/razorpay/verify
      // body: { razorpayOrderId, razorpayPaymentId, razorpaySignature }
      if (paymentForm.method === 'RAZORPAY' && paymentRecord?.gatewayOrderId) {
        await new Promise((resolve, reject) => {
          const options = {
            key: 'rzp_test_YOUR_KEY_HERE', // Replace with actual Razorpay key
            amount: Math.round((paymentRecord.amount || calculateSubtotal()) * 100), // paise
            currency: 'INR',
            name: 'Zentro',
            description: `Order #${placedOrderId}`,
            order_id: paymentRecord.gatewayOrderId,
            handler: async (response) => {
              try {
                // POST /api/payments/razorpay/verify
                await paymentService.verifyRazorpay(
                  response.razorpay_order_id,
                  response.razorpay_payment_id,
                  response.razorpay_signature
                );
                resolve();
              } catch (verifyErr) {
                reject(verifyErr);
              }
            },
            prefill: {
              name: user.fullName || `${user.firstName} ${user.lastName}`.trim(),
              email: user.email,
            },
            theme: { color: '#ffffff' },
            modal: { ondismiss: () => reject(new Error('Payment cancelled by user.')) }
          };
          if (window.Razorpay) {
            const rz = new window.Razorpay(options);
            rz.open();
          } else {
            // Razorpay SDK not loaded — skip verification in dev mode
            console.warn('Razorpay SDK not loaded. Skipping gateway verification.');
            resolve();
          }
        });
      }

      // ── Build invoice ──────────────────────────────────────────────────────
      const subtotal = calculateSubtotal();
      const discount = getCouponDiscount(subtotal);
      const tax = calculateTax(subtotal - discount);
      const total = subtotal - discount + tax;

      const invoiceData = {
        id: `ZNT-ORD-${placedOrderId}`,
        items: [...cartItems],
        subtotal,
        discount,
        tax,
        total,
        address: { ...addressForm },
        paymentMethod: paymentForm.method,
        paymentId: paymentRecord?.paymentId || null,
        paymentStatus: paymentRecord?.paymentStatus || 'PENDING',
        date: new Date().toLocaleDateString('en-US', {
          year: 'numeric', month: 'long', day: 'numeric',
          hour: '2-digit', minute: '2-digit'
        }),
        user: {
          name: user.fullName || `${user.firstName || 'Test'} ${user.lastName || 'User'}`.trim(),
          email: user.email
        }
      };

      setCheckoutData(invoiceData);
      setCartItems([]);
      setAppliedCoupon(null);
      setOrderItemsForReview(
        invoiceData.items.map(item => ({
          productId: item.productId,
          name: item.name,
          thumbnail: item.thumbnail
        }))
      );
      setIsCheckoutModalOpen(false);

      if (onAddOrder) {
        onAddOrder({
          id: invoiceData.id,
          date: invoiceData.date,
          total: invoiceData.total,
          status: 'PROCESSING',
          paymentStatus: invoiceData.paymentStatus,
          items: invoiceData.items.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            productId: item.productId,
            thumbnail: item.thumbnail
          }))
        });
      }

      const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FFFFFF';
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 }, colors: [primaryColor, '#ffffff'] });
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Could not place order: ' + (error.message || error));
    } finally {
      setIsCheckingOut(false);
    }
  };

  const getCouponDiscount = (subtotal) => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percent') {
      return subtotal * (appliedCoupon.discount / 100);
    }
    return appliedCoupon.discount;
  };

  const calculateTax = (taxableAmount) => {
    return taxableAmount * 0.08;
  };

  const toggleFavorite = async (productId) => {
    const userId = user?.userId || user?.id || 1;
    const numericId = Number(productId);
    const isFavorite = favorites.includes(numericId);

    const allProds = products.length > 0 ? products : OFFLINE_PRODUCTS;
    const targetProduct = allProds.find(p => Number(p.id) === numericId || p.id === productId);
    const productName = targetProduct ? (targetProduct.productName || targetProduct.name) : 'Item';

    // Optimistically update UI favorites state
    setFavorites(prev => 
      prev.includes(numericId) 
        ? prev.filter(id => id !== numericId) 
        : [...prev, numericId]
    );

    // Toast notification
    setWishlistToast({
      message: isFavorite ? `Removed "${productName}" from Wishlist` : `Saved "${productName}" to Wishlist`,
      type: isFavorite ? 'remove' : 'add'
    });
    setTimeout(() => setWishlistToast(null), 2500);

    // Trigger 3D animation
    setAnimatingWishlist(prev => ({ ...prev, [productId]: true }));
    setTimeout(() => {
      setAnimatingWishlist(prev => ({ ...prev, [productId]: false }));
    }, 600);

    try {
      if (isFavorite) {
        await wishlistService.removeFromWishlist(userId, numericId);
      } else {
        await wishlistService.addToWishlist(userId, numericId);
      }
    } catch (error) {
      console.warn('Wishlist toggle API warning (persisted locally):', error);
    }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#ffffff', '#a1a1aa', '#71717a']
    });
  };

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistProducts = favorites.map(favId => {
    const numericFavId = Number(favId);
    const matched = products.find(p => Number(p.id) === numericFavId || Number(p.productId) === numericFavId || p.id === String(favId));
    if (matched) {
      const qty = matched.stockQuantity ?? matched.availableQuantity ?? 10;
      return {
        ...matched,
        stockQuantity: qty,
        availableQuantity: qty
      };
    }
    return null;
  }).filter(Boolean);

  // Render Review Modal (only when explicitly triggered from Order History)
  const renderReviewModal = showReviewModal && orderItemsForReview.length > 0 && (
    <ReviewModal
      orderItems={orderItemsForReview}
      onClose={() => setShowReviewModal(false)}
      onSubmit={handleReviewSubmit}
    />
  );

  return (
    <div className={`products-layout-wrapper ecommerce`}>
      
      {/* Section 1: Immersive Apple Featured Hero Banner */}
      <section className="hero-stage-section" id="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} style={{ marginRight: '6px' }} />
            <span>Featured flagship</span>
          </div>
          <h1>Zento Phantom Pro<br />Audio Revolution</h1>
          <p className="hero-subtitle">
            Experience hybrid active noise cancellation, custom acoustic tuning, and 40 hours of pure high-fidelity luxury sound.
          </p>
          <div className="hero-actions">
            <button 
              className="hero-cta-primary"
              onClick={() => setSelectedProduct(OFFLINE_PRODUCTS[0])}
            >
              Discover More
            </button>
            <a href="#products" className="hero-cta-secondary">Shop Catalog</a>
          </div>
        </div>
        
        {/* Showcase Platform */}
        <div className="hero-showcase-platform">
          <div className="stage-glow"></div>
          <img 
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60" 
            alt="Flagship Headphone" 
            className="hero-main-image" 
          />
        </div>
      </section>


      {/* Section 4: Main Catalog grid (Cinematic horizontal scroller) */}
      <section className="catalog-grid-section-main" id="products">
        {/* Category Selection Filter Bar */}
        <div className="category-filter-bar" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {['All', 'Electronics', 'Fashion', 'Accessories', 'Wishlist'].map((cat) => {
            const isWishlistCat = cat === 'Wishlist';
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`category-pill ${isActive ? 'active' : ''} ${isWishlistCat ? 'wishlist-pill' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  border: isActive ? (isWishlistCat ? '1px solid var(--danger, #ff4757)' : '1px solid var(--accent, #6366f1)') : '1px solid rgba(255, 255, 255, 0.08)',
                  background: isActive ? (isWishlistCat ? 'rgba(255, 71, 87, 0.15)' : 'rgba(99, 102, 241, 0.15)') : 'rgba(255, 255, 255, 0.03)',
                  color: isActive ? '#FFFFFF' : 'var(--muted, #a1a1aa)',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {isWishlistCat && <Heart size={14} fill={favorites.length > 0 ? "var(--danger, #ff4757)" : "none"} color={favorites.length > 0 ? "var(--danger, #ff4757)" : "currentColor"} />}
                <span>{cat}</span>
                {isWishlistCat && favorites.length > 0 && (
                  <span className="wishlist-pill-badge" style={{ background: 'var(--danger, #ff4757)', color: '#fff', fontSize: '10px', padding: '1px 6px', borderRadius: '10px', fontWeight: 700 }}>
                    {favorites.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="catalog-header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 className="section-title">
              {activeCategory === 'Wishlist' ? 'Your Wishlist' : 'Featured Creations'}
            </h3>
            <p className="catalog-subtitle" style={{ color: 'var(--muted)', fontSize: '13px' }}>
              {activeCategory === 'Wishlist' 
                ? `Showing ${filteredProducts.length} saved favorites`
                : `Showing ${filteredProducts.length} premium products`}
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {searchQuery && (
              <div className="search-status-tag" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px', fontSize: '12px' }}>
                <span>Search: "{searchQuery}"</span>
                <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', color: '#FFFFFF', display: 'flex', alignItems: 'center', cursor: 'pointer' }}><X size={12} /></button>
              </div>
            )}

            <div className="sorting-controls">
              <button 
                className={`sort-toggle-btn ${sortBy === 'lowToHigh' ? 'active' : ''}`}
                onClick={() => setSortBy(sortBy === 'lowToHigh' ? 'featured' : 'lowToHigh')}
                title="Sort Low to High"
              >
                <ArrowUpDown size={12} />
                <span>Low to High</span>
              </button>
              <button 
                className={`sort-toggle-btn ${sortBy === 'highToLow' ? 'active' : ''}`}
                onClick={() => setSortBy(sortBy === 'highToLow' ? 'featured' : 'highToLow')}
                title="Sort High to Low"
              >
                <ArrowUpDown size={12} />
                <span>High to Low</span>
              </button>
            </div>
          </div>
        </div>

        <div className="ecommerce-main-split">
          <div className="catalog-section" style={{ width: '100%' }}>
            {isLoadingProducts ? (
              <div className="products-loading-state" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: '12px', color: 'var(--muted)' }}>
                <Loader className="loading-spinner" size={36} />
                <p>Loading premium gear...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="products-empty-state" style={{ padding: '60px 0', textAlign: 'center', color: 'var(--muted)' }}>
                {activeCategory === 'Wishlist' ? (
                  <>
                    <Heart size={48} style={{ opacity: 0.2, color: 'var(--danger, #ff4757)', marginBottom: '16px' }} />
                    <h4 style={{ color: '#FFFFFF', marginBottom: '8px', fontSize: '18px' }}>Your Wishlist is Empty</h4>
                    <p style={{ maxWidth: '400px', margin: '0 auto 16px auto', fontSize: '13px' }}>
                      Click the heart icon on any product to save it here for later.
                    </p>
                    <button 
                      onClick={() => setActiveCategory('All')} 
                      className="hero-cta-primary"
                      style={{ padding: '10px 24px', fontSize: '13px' }}
                    >
                      Browse All Products
                    </button>
                  </>
                ) : (
                  <>
                    <p>No products match your criteria.</p>
                    <button 
                      onClick={() => { setSearchQuery(''); setActiveCategory('All'); }} 
                      className="products-retry-btn"
                      style={{ marginTop: '12px', padding: '8px 16px', background: 'var(--surface)', border: '1px solid var(--border)', color: '#FFFFFF', cursor: 'pointer' }}
                    >
                      Reset Filters
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="cinematic-scroll-container">
                <div className="cinematic-products-row">
                  {sortedProducts.map((product) => {
                    const isFavorite = favorites.includes(Number(product.id)) || favorites.includes(product.id) || favorites.includes(String(product.id));
                    const activeVarId = activeVariants[product.id] || (product.variants && product.variants[0]?.id);
                    const activeVar = product.variants?.find(v => v.id === activeVarId);
                    const displayPrice = activeVar ? activeVar.price : product.discountPrice;
                    
                    const isWishlistAnimating = !!animatingWishlist[product.id];
                    const isCartAnimating = !!animatingCart[product.id];

                    return (
                      <div 
                        className={`product-card ecommerce ${isWishlistAnimating ? 'animate-wishlist-3d' : ''} ${isCartAnimating ? 'animate-cart-3d' : ''}`} 
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        style={{ cursor: 'pointer' }}
                      >
                        {/* Heart icon floating top-right */}
                        <button 
                          className={`product-wishlist-btn ${isFavorite ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(product.id);
                          }}
                          title={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                        >
                          <Heart 
                            size={16} 
                            fill={isFavorite ? "var(--danger, #ff4757)" : "none"} 
                            color={isFavorite ? "var(--danger, #ff4757)" : "currentColor"} 
                            stroke={isFavorite ? "var(--danger, #ff4757)" : "currentColor"} 
                          />
                        </button>

                        {/* Badge tags */}
                        {product.badge && (
                          <span className={`stock-badge ${product.badge.toLowerCase() === 'new' ? 'in-stock' : product.badge.toLowerCase() === 'limited' ? 'pre-order' : 'low-stock'}`}>
                            {product.badge}
                          </span>
                        )}

                        {/* Image takes 55% of card height */}
                        <div className="product-image-container">
                          <img src={product.imageUrl} alt={product.productName} className="product-thumb-img" />
                          <span className="nemo-category-badge">
                            {product.category}
                          </span>
                        </div>

                        {/* Card body Details */}
                        <div className="product-card-body">
                          <div className="product-rating-row">
                            <div className="stars">
                              <Star size={12} className="star-iconfilled" />
                              <span>{product.rating || 0}</span>
                            </div>
                            <span className="reviews-count">({product.reviews || 0} reviews)</span>
                          </div>

                          <div className="product-brand-tag" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent)', fontWeight: '700', marginTop: '4px' }}>
                            {product.brandName}
                          </div>
                          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'none' }}>
                            {product.productName}
                          </h3>
                          <p style={{ fontSize: '12.5px', color: 'var(--muted)', lineOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '38px', textTransform: 'none' }}>
                            {product.productDescription}
                          </p>

                          {/* Color variant dots selectors inside card body */}
                          {product.variants && (
                            <div className="product-variants-row" onClick={(e) => e.stopPropagation()}>
                              {product.variants.map(v => (
                                <button
                                  key={v.id}
                                  className={`variant-dot ${activeVarId === v.id ? 'active' : ''}`}
                                  style={{ backgroundColor: v.color }}
                                  onClick={() => setActiveVariants(prev => ({ ...prev, [product.id]: v.id }))}
                                >
                                  <span className="variant-dot-tooltip">{v.label.split(' / ')[0]}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Monospace display price */}
                        <div className="product-card-footer ecommerce">
                          <div className="price-container" style={{ display: 'flex', flexDirection: 'column' }}>
                            <span className="product-price">₹{displayPrice.toFixed(2)}</span>
                            {product.originalPrice > displayPrice && (
                              <span className="original-price" style={{ textDecoration: 'line-through', color: 'var(--muted)', fontSize: '11.5px', fontFamily: 'var(--font-data)' }}>
                                ₹{(product.originalPrice || 0).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Add to Cart button slides up on hover */}
                        <div className="card-slide-cta-wrap" onClick={(e) => e.stopPropagation()}>
                          <button 
                            className="product-cart-add-btn"
                            disabled={product.stockQuantity === 0}
                            onClick={() => addToCart(product, activeVar)}
                            title="Add to bag"
                          >
                            <ShoppingBag size={14} />
                            <span>{product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Bag'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 6: Partner Brands Ribbon */}
      <section className="brands-ribbon-section" id="brands" style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '24px 0', margin: '40px 0' }}>
        <h4 className="section-small-title-centered" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--muted)', letterSpacing: '2px', textAlign: 'center', marginBottom: '16px' }}>Partner Brands</h4>
        <div className="brands-slider-container">
          <div className="brands-slider-track">
            {['Apple', 'Samsung', 'Nike', 'Adidas', 'Sony', 'Puma', 'Lenovo', 'boAt', 'Stanley', 'Chrome'].map((brand, index) => (
              <div key={index} className="brand-logo-card">
                <span>{brand}</span>
              </div>
            ))}
            {['Apple', 'Samsung', 'Nike', 'Adidas', 'Sony', 'Puma', 'Lenovo', 'boAt', 'Stanley', 'Chrome'].map((brand, index) => (
              <div key={index + '-repeat'} className="brand-logo-card">
                <span>{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Section 8: Newsletter Subscription Panel */}
      <section className="newsletter-section">
        <div className="newsletter-panel">
          <div className="newsletter-content">
            <Bell size={24} className="newsletter-icon" />
            <h3>Get Exclusive Offers & Updates</h3>
            <p>Subscribe to our newsletter and receive a 10% discount on your first order. No spam, only premium restocks.</p>
          </div>
          
          {newsletterSubscribed ? (
            <div className="newsletter-success-msg">
              <CheckCircle size={18} />
              <span>Subscribed successfully! Check your inbox for the discount code.</span>
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input 
                type="email" 
                placeholder="Enter your email address" 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="newsletter-input"
              />
              <button type="submit" className="newsletter-btn">
                <span>Subscribe</span>
                <Send size={14} />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Right Side: Shopping Cart & Wishlist Drawer Panels (Portalled to document.body) */}
      {createPortal(
        <>
          <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
            <div className="cart-sidebar-header">
              <div className="cart-header-title-group">
                <ShoppingBag size={18} />
                <h4>Shopping Bag ({totalItemsCount})</h4>
              </div>
              <button 
                className="cart-close-drawer-btn" 
                onClick={() => setIsCartOpen(false)} 
                title="Close Drawer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="cart-items-list">
              {cartItems.length === 0 ? (
                <div className="empty-cart-message">
                  <ShoppingCart size={32} style={{ opacity: 0.15, marginBottom: '12px' }} />
                  <p>Your shopping bag is empty.</p>
                  <span className="empty-sub">Choose premium gear from our new arrivals list.</span>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div className="cart-item-row" key={item.cartItemId}>
                    <img src={item.thumbnail} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-details">
                      <h5>{item.name}</h5>
                      {item.variantLabel && <span className="cart-item-variant">{item.variantLabel}</span>}
                      <span className="cart-item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                      
                      {/* Estimated Delivery Date per item */}
                      <span className="cart-item-delivery">
                        Delivered by {new Date(item.estimatedDelivery).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                      </span>

                      <div className="cart-item-controls">
                        <div className="qty-selectors">
                          <button onClick={() => updateQuantity(item.cartItemId, -1)} className="qty-btn">
                            <Minus size={10} />
                          </button>
                          <span className="qty-number">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.cartItemId, 1)} className="qty-btn">
                            <Plus size={10} />
                          </button>
                        </div>
                        <button onClick={() => removeFromCart(item.cartItemId)} className="cart-remove-btn" title="Remove item">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Move to Wishlist floating icon on hover */}
                    <button 
                      className="cart-save-later-btn"
                      onClick={() => {
                        toggleFavorite(item.productId); // Add to wishlist
                        removeFromCart(item.cartItemId); // Remove from cart
                      }}
                      title="Move to Wishlist"
                    >
                      <Heart size={14} fill={favorites.includes(item.productId) ? "var(--danger)" : "none"} stroke={favorites.includes(item.productId) ? "var(--danger)" : "currentColor"} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Curated Premium Add-ons / Upsells inside Cart */}
            {cartItems.length > 0 && (
              <div className="cart-upsell-container">
                <span className="cart-upsell-title">Upgrade Your Setup</span>
                <div className="cart-upsell-item">
                  <div className="cart-upsell-info">
                    <span className="cart-upsell-name">Braided USB-C Cable</span>
                    <span className="cart-upsell-price">₹19.99</span>
                  </div>
                  <button 
                    className="cart-upsell-add-btn"
                    onClick={() => {
                      const upsellProduct = {
                        id: 'u1',
                        productName: 'Zento Braided USB-C Cable',
                        discountPrice: 19.99,
                        originalPrice: 19.99,
                        imageUrl: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=150&auto=format&fit=crop&q=60',
                        category: 'Accessories',
                        stockQuantity: 100,
                        brandName: 'Zento'
                      };
                      addToCart(upsellProduct);
                    }}
                    title="Add to Cart"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* Promo / Coupon Field */}
            {cartItems.length > 0 && (
              <div className="cart-coupon-container">
                <form className="coupon-input-row" onSubmit={handleApplyCoupon}>
                  <input 
                    type="text" 
                    placeholder="PROMO CODE" 
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="coupon-input"
                  />
                  <button type="submit" className="coupon-apply-btn">Apply</button>
                </form>
                {appliedCoupon && (
                  <div className="coupon-status-msg success">
                    Applied Code: {appliedCoupon.code} (-{appliedCoupon.discount}%)
                  </div>
                )}
                {couponError && (
                  <div className="coupon-status-msg error">
                    {couponError}
                  </div>
                )}
              </div>
            )}

            {/* Cart Pricing Calculations */}
            <div className="cart-totals-panel">
              <div className="total-row">
                <span>Subtotal:</span>
                <strong>₹{calculateSubtotal().toFixed(2)}</strong>
              </div>
              {appliedCoupon && (
                <div className="total-row">
                  <span>Coupon Discount:</span>
                  <strong style={{ color: 'var(--success)' }}>-₹{getCouponDiscount(calculateSubtotal()).toFixed(2)}</strong>
                </div>
              )}
              <div className="total-row tax">
                <span>Tax (8%):</span>
                <strong>₹{calculateTax(calculateSubtotal() - getCouponDiscount(calculateSubtotal())).toFixed(2)}</strong>
              </div>
              <div className="total-row tax">
                <span>Estimated Shipping:</span>
                <span className="text-free">FREE</span>
              </div>
              <div className="total-divider"></div>
              <div className="total-row final-total">
                <span>Order Total:</span>
                <span className="order-final-price">
                  ₹{(calculateSubtotal() - getCouponDiscount(calculateSubtotal()) + calculateTax(calculateSubtotal() - getCouponDiscount(calculateSubtotal()))).toFixed(2)}
                </span>
              </div>

              <button 
                className="checkout-action-btn"
                disabled={cartItems.length === 0}
                onClick={handleCheckout}
              >
                <ShieldCheck size={16} />
                <span>Secure Checkout</span>
              </button>
            </div>
          </div>

          {/* Right Side: Wishlist Drawer Panel */}
          <div className={`wishlist-sidebar ${isWishlistOpen ? 'open' : ''}`}>
            <div className="cart-sidebar-header">
              <div className="cart-header-title-group">
                <Heart size={18} fill="var(--danger, #ff4757)" color="var(--danger, #ff4757)" />
                <h4>Wishlist ({favorites.length})</h4>
              </div>
              <button 
                className="cart-close-drawer-btn" 
                onClick={() => setIsWishlistOpen(false)} 
                title="Close Wishlist"
              >
                <X size={18} />
              </button>
            </div>

            <div className="cart-items-list">
              {wishlistProducts.length === 0 ? (
                <div className="empty-cart-message">
                  <Heart size={36} style={{ opacity: 0.2, color: 'var(--danger, #ff4757)', marginBottom: '12px' }} />
                  <p>Your wishlist is empty.</p>
                  <span className="empty-sub">Tap the heart icon on any product to save it for later.</span>
                  <button 
                    className="wishlist-explore-btn"
                    onClick={() => setIsWishlistOpen(false)}
                    style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '20px', background: 'var(--accent, #6366f1)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                wishlistProducts.map((item) => (
                  <div className="cart-item-row" key={item.id}>
                    <img src={item.imageUrl} alt={item.productName || item.name} className="cart-item-img" />
                    <div className="cart-item-details">
                      <h5>{item.productName || item.name}</h5>
                      <span className="cart-item-variant">{item.brandName || item.category}</span>
                      <span className="cart-item-price">₹{item.discountPrice}</span>
                      
                      <span className="cart-item-delivery" style={{ color: item.stockQuantity > 0 ? 'var(--success, #2ed573)' : 'var(--danger, #ff4757)' }}>
                        {item.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>

                      <div className="cart-item-controls" style={{ marginTop: '8px', gap: '8px', display: 'flex' }}>
                        <button 
                          onClick={() => {
                            addToCart(item);
                            toggleFavorite(item.id);
                          }} 
                          className="wishlist-move-bag-btn"
                          disabled={item.stockQuantity <= 0}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            background: 'var(--accent, #6366f1)',
                            color: '#FFFFFF',
                            border: 'none',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: item.stockQuantity > 0 ? 'pointer' : 'not-allowed',
                            opacity: item.stockQuantity > 0 ? 1 : 0.5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <ShoppingBag size={12} />
                          Move to Bag
                        </button>

                        <button 
                          onClick={() => toggleFavorite(item.id)} 
                          className="cart-remove-btn" 
                          title="Remove from wishlist"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {wishlistProducts.length > 0 && (
              <div className="cart-totals-panel" style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                <button 
                  className="checkout-action-btn"
                  onClick={() => {
                    wishlistProducts.forEach(item => {
                      if (item.stockQuantity > 0) addToCart(item);
                    });
                    favorites.forEach(id => toggleFavorite(id));
                  }}
                  style={{ width: '100%', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <ShoppingBag size={16} />
                  <span>Move All to Shopping Bag</span>
                </button>

                <button 
                  onClick={() => {
                    setFavorites([]);
                    setWishlistToast({ message: 'Wishlist cleared', type: 'remove' });
                    setTimeout(() => setWishlistToast(null), 2500);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    color: 'var(--muted)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 500
                  }}
                >
                  Clear Wishlist
                </button>
              </div>
            )}
          </div>

          {/* Drawer Overlay Backdrop */}
          {(isCartOpen || isWishlistOpen) && (
            <div className="cart-drawer-backdrop" onClick={() => { setIsCartOpen(false); setIsWishlistOpen(false); }}></div>
          )}

          {/* Toast Notification */}
          {wishlistToast && (
            <div className={`wishlist-toast ${wishlistToast.type}`}>
              <Heart size={16} fill="currentColor" />
              <span>{wishlistToast.message}</span>
            </div>
          )}
        </>,
        document.body
      )}

      {/* Custom Checkout Receipt Modal */}
      {checkoutData && (
        <div className="checkout-success-overlay">
          <div className="checkout-success-modal">
            <button className="modal-close-btn" onClick={() => setCheckoutData(null)} title="Close Modal">
              <X size={18} />
            </button>
            <div className="success-badge-container">
              <div className="success-pulse-ring"></div>
              <CheckCircle size={40} className="success-check-icon" />
            </div>
            <h3>Purchase Successful</h3>
            <p className="success-tagline">Thank you for your order, {checkoutData.user.name}.</p>
            
            <div className="receipt-box">
              <div className="receipt-header">
                <div>
                  <span className="receipt-label">Invoice ID</span>
                  <span className="receipt-value">{checkoutData.id}</span>
                </div>
                <div>
                  <span className="receipt-label">Date</span>
                  <span className="receipt-value">{checkoutData.date}</span>
                </div>
              </div>
              
              <div className="receipt-divider"></div>
              
              <div className="receipt-items">
                {checkoutData.items.map(item => (
                  <div className="receipt-item-row" key={item.cartItemId}>
                    <span className="receipt-item-name">{item.name} {item.variantLabel ? `(${item.variantLabel})` : ''} x{item.quantity}</span>
                    <span className="receipt-item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              
              <div className="receipt-divider"></div>
              
              <div className="receipt-footer">
                <div className="receipt-total-row">
                  <span>Subtotal</span>
                  <span>₹{checkoutData.subtotal.toFixed(2)}</span>
                </div>
                {checkoutData.discount > 0 && (
                  <div className="receipt-total-row">
                    <span>Discount</span>
                    <span style={{ color: 'var(--success)' }}>-₹{checkoutData.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="receipt-total-row">
                  <span>Tax (8%)</span>
                  <span>₹{checkoutData.tax.toFixed(2)}</span>
                </div>
                <div className="receipt-total-row">
                  <span>Shipping</span>
                  <span className="free-shipping-text">FREE</span>
                </div>
                <div className="receipt-divider mini"></div>
                <div className="receipt-total-row final">
                  <span>Total Paid</span>
                  <span>₹{checkoutData.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <p className="email-notification-note">
              An invoice and tracking link have been sent to <strong>{checkoutData.user.email}</strong>.
            </p>
            
            <button className="done-btn" onClick={() => setCheckoutData(null)}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* ── Multi-Step Checkout Modal ─────────────────────────────────────── */}
      {isCheckoutModalOpen && (
        <div className="checkout-modal-overlay" onClick={() => setIsCheckoutModalOpen(false)}>
          <div className="checkout-modal-container" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="checkout-modal-header">
              <div className="checkout-modal-steps">
                {['Address', 'Payment', 'Confirm'].map((label, i) => (
                  <div key={i} className={`checkout-step-pill ${checkoutStep === i + 1 ? 'active' : checkoutStep > i + 1 ? 'done' : ''}`}>
                    <span className="step-number">{checkoutStep > i + 1 ? '✓' : i + 1}</span>
                    <span className="step-label">{label}</span>
                  </div>
                ))}
              </div>
              <button className="modal-close-btn" onClick={() => setIsCheckoutModalOpen(false)} title="Close">
                <X size={18} />
              </button>
            </div>

            <div className="checkout-modal-body">

              {/* ── STEP 1: Delivery Address ── */}
              {checkoutStep === 1 && (
                <div className="checkout-step-panel">
                  <h3 className="checkout-step-title">Delivery Address</h3>
                  <p className="checkout-step-sub">Where should we deliver your order?</p>

                  {addressFormError && <div className="checkout-field-error">{addressFormError}</div>}

                  <div className="checkout-address-grid">
                    <div className="checkout-field-group full">
                      <label>Street / House No.</label>
                      <input
                        type="text"
                        placeholder="e.g. 12B, MG Road, Apartment 4"
                        value={addressForm.street}
                        onChange={e => setAddressForm(p => ({ ...p, street: e.target.value }))}
                        className="checkout-input"
                      />
                    </div>
                    <div className="checkout-field-group">
                      <label>City</label>
                      <input
                        type="text"
                        placeholder="City"
                        value={addressForm.city}
                        onChange={e => setAddressForm(p => ({ ...p, city: e.target.value }))}
                        className="checkout-input"
                      />
                    </div>
                    <div className="checkout-field-group">
                      <label>State</label>
                      <input
                        type="text"
                        placeholder="State"
                        value={addressForm.state}
                        onChange={e => setAddressForm(p => ({ ...p, state: e.target.value }))}
                        className="checkout-input"
                      />
                    </div>
                    <div className="checkout-field-group">
                      <label>PIN / ZIP Code</label>
                      <input
                        type="text"
                        placeholder="e.g. 560001"
                        value={addressForm.zipCode}
                        onChange={e => setAddressForm(p => ({ ...p, zipCode: e.target.value }))}
                        className="checkout-input"
                      />
                    </div>
                    <div className="checkout-field-group">
                      <label>Country</label>
                      <select
                        value={addressForm.country}
                        onChange={e => setAddressForm(p => ({ ...p, country: e.target.value }))}
                        className="checkout-input checkout-select"
                      >
                        <option>India</option>
                        <option>USA</option>
                        <option>UK</option>
                        <option>Canada</option>
                        <option>Australia</option>
                        <option>UAE</option>
                      </select>
                    </div>
                  </div>

                  <div className="checkout-step-actions">
                    <button className="checkout-action-btn" onClick={handleAddressNext}>
                      Continue to Payment →
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Payment Method ── */}
              {checkoutStep === 2 && (
                <div className="checkout-step-panel">
                  <h3 className="checkout-step-title">Payment Method</h3>
                  <p className="checkout-step-sub">Choose how you'd like to pay.</p>

                  {paymentFormError && <div className="checkout-field-error">{paymentFormError}</div>}

                  <div className="payment-method-options">
                    {[
                      { value: 'RAZORPAY', label: 'Razorpay', icon: '⚡' },
                      { value: 'CREDIT_CARD', label: 'Credit / Debit Card', icon: '💳' },
                      { value: 'UPI', label: 'UPI', icon: '📱' },
                      { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: '💵' }
                    ].map(opt => (
                      <button
                        key={opt.value}
                        className={`payment-option-btn ${paymentForm.method === opt.value ? 'active' : ''}`}
                        onClick={() => setPaymentForm(p => ({ ...p, method: opt.value }))}
                      >
                        <span className="pay-icon">{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>

                  {paymentForm.method === 'CREDIT_CARD' && (
                    <div className="checkout-address-grid">
                      <div className="checkout-field-group full">
                        <label>Card Number</label>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          value={paymentForm.cardNumber}
                          onChange={e => {
                            const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                            const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw;
                            setPaymentForm(p => ({ ...p, cardNumber: formatted }));
                          }}
                          className="checkout-input"
                        />
                      </div>
                      <div className="checkout-field-group">
                        <label>Expiry (MM/YY)</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={paymentForm.expiry}
                          onChange={e => {
                            let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                            if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
                            setPaymentForm(p => ({ ...p, expiry: v }));
                          }}
                          className="checkout-input"
                        />
                      </div>
                      <div className="checkout-field-group">
                        <label>CVV</label>
                        <input
                          type="password"
                          placeholder="•••"
                          maxLength={4}
                          value={paymentForm.cvv}
                          onChange={e => setPaymentForm(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          className="checkout-input"
                        />
                      </div>
                    </div>
                  )}

                  {paymentForm.method === 'UPI' && (
                    <div className="checkout-field-group full" style={{ marginTop: '16px' }}>
                      <label>UPI ID</label>
                      <input
                        type="text"
                        placeholder="yourname@upi"
                        value={paymentForm.upiId}
                        onChange={e => setPaymentForm(p => ({ ...p, upiId: e.target.value }))}
                        className="checkout-input"
                      />
                    </div>
                  )}

                  {paymentForm.method === 'CASH_ON_DELIVERY' && (
                    <div className="cod-notice">
                      <span>💵</span>
                      <p>Pay in cash when your order arrives. No prepayment needed.</p>
                    </div>
                  )}

                  <div className="checkout-step-actions">
                    <button className="checkout-back-btn" onClick={() => setCheckoutStep(1)}>← Back</button>
                    <button className="checkout-action-btn" onClick={handlePaymentNext}>Review Order →</button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: Confirm Order ── */}
              {checkoutStep === 3 && (
                <div className="checkout-step-panel">
                  <h3 className="checkout-step-title">Confirm Your Order</h3>
                  <p className="checkout-step-sub">Review your details before placing the order.</p>

                  <div className="confirm-summary-grid">
                    <div className="confirm-block">
                      <div className="confirm-block-title">📍 Delivery Address</div>
                      <p>{addressForm.street}, {addressForm.city}</p>
                      <p>{addressForm.state} — {addressForm.zipCode}</p>
                      <p>{addressForm.country}</p>
                    </div>
                    <div className="confirm-block">
                      <div className="confirm-block-title">💳 Payment</div>
                      <p>{
                        paymentForm.method === 'CREDIT_CARD'
                          ? `Card ending in ${(paymentForm.cardNumber.replace(/\s/g,'').slice(-4) || '****')}`
                          : paymentForm.method === 'UPI'
                          ? `UPI: ${paymentForm.upiId}`
                          : 'Cash on Delivery'
                      }</p>
                    </div>
                  </div>

                  <div className="confirm-items-list">
                    <div className="confirm-block-title" style={{ marginBottom: '8px' }}>🛍️ Items</div>
                    {cartItems.map(item => (
                      <div key={item.cartItemId} className="confirm-item-row">
                        <img src={item.thumbnail} alt={item.name} className="confirm-item-thumb" />
                        <div className="confirm-item-info">
                          <span className="confirm-item-name">{item.name}</span>
                          <span className="confirm-item-qty">Qty: {item.quantity}</span>
                        </div>
                        <span className="confirm-item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="confirm-totals">
                    <div className="confirm-total-row">
                      <span>Subtotal</span><span>₹{calculateSubtotal().toFixed(2)}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="confirm-total-row">
                        <span>Discount ({appliedCoupon.code})</span>
                        <span style={{ color: 'var(--success)' }}>-₹{getCouponDiscount(calculateSubtotal()).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="confirm-total-row">
                      <span>Tax (8%)</span><span>₹{calculateTax(calculateSubtotal() - getCouponDiscount(calculateSubtotal())).toFixed(2)}</span>
                    </div>
                    <div className="confirm-total-row">
                      <span>Shipping</span><span className="text-free">FREE</span>
                    </div>
                    <div className="confirm-total-divider"></div>
                    <div className="confirm-total-row final">
                      <span>Total</span>
                      <span>₹{(calculateSubtotal() - getCouponDiscount(calculateSubtotal()) + calculateTax(calculateSubtotal() - getCouponDiscount(calculateSubtotal()))).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="checkout-step-actions">
                    <button className="checkout-back-btn" onClick={() => setCheckoutStep(2)}>← Back</button>
                    <button
                      className="checkout-action-btn place-order-btn"
                      disabled={isCheckingOut}
                      onClick={handlePlaceOrder}
                    >
                      {isCheckingOut ? <div className="loader"></div> : <><ShieldCheck size={16} /><span>Place Order</span></>}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal — triggered only from Order History after delivery */}
      {renderReviewModal}

      {/* Quick-view Modal Drawer overlay */}
      {selectedProduct && (
        <div className="quick-view-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="quick-view-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close-btn" 
              onClick={() => setSelectedProduct(null)}
              title="Close Modal"
            >
              <X size={18} />
            </button>
            
            {/* Left Column: Image */}
            <div className="modal-image-col">
              <img 
                src={selectedProduct.imageUrl} 
                alt={selectedProduct.productName} 
                className="modal-prod-img" 
              />
            </div>
            
            {/* Right Column: Info & Actions */}
            <div className="modal-info-col">
              <span className="modal-category">{selectedProduct.category}</span>
              <h3 className="modal-title">{selectedProduct.productName}</h3>
              <div className="modal-brand">Designed by {selectedProduct.brandName}</div>
              
              <div className="modal-rating-row">
                <div className="stars">
                  <Star size={12} className="star-iconfilled" />
                  <span>{selectedProduct.rating || 0}</span>
                </div>
                <span className="reviews-count">({selectedProduct.reviews || 0} reviews)</span>
              </div>
              
              {/* Dynamic Price based on variant */}
              <div className="modal-price-container">
                <span className="modal-price">
                  ₹{(selectedProduct.variants?.find(v => v.id === (activeVariants[selectedProduct.id] || selectedProduct.variants[0]?.id))?.price || selectedProduct.discountPrice).toFixed(2)}
                </span>
                {selectedProduct.originalPrice > selectedProduct.discountPrice && (
                  <span className="modal-original-price">
                    ₹{selectedProduct.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
              
              <p className="modal-description">{selectedProduct.productDescription}</p>
              
              {/* Specs */}
              <div style={{ marginBottom: '24px' }}>
                <span className="variant-picker-title" style={{ display: 'block', marginBottom: '8px' }}>Specifications</span>
                <ul className="drawer-specs-list" style={{ listStyle: 'none', padding: 0 }}>
                  {getProductSpecs(selectedProduct).map((spec, i) => (
                    <li key={i} style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--accent)', marginRight: '6px' }}>•</span> {spec}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Variant Picker Section */}
              {selectedProduct.variants && (
                <div className="variant-picker-section">
                  <span className="variant-picker-title">Select Edition</span>
                  <div className="variant-options-flex">
                    {selectedProduct.variants.map((v) => {
                      const isActive = (activeVariants[selectedProduct.id] || selectedProduct.variants[0].id) === v.id;
                      return (
                        <button
                          key={v.id}
                          className={`variant-pill-option ${isActive ? 'active' : ''} ${!v.inStock ? 'disabled' : ''}`}
                          onClick={() => {
                            if (v.inStock) {
                              setActiveVariants(prev => ({ ...prev, [selectedProduct.id]: v.id }));
                            }
                          }}
                          disabled={!v.inStock}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              
              <button 
                className="modal-add-btn"
                disabled={selectedProduct.stockQuantity === 0}
                onClick={() => {
                  const chosenVar = selectedProduct.variants?.find(v => v.id === (activeVariants[selectedProduct.id] || selectedProduct.variants[0]?.id));
                  addToCart(selectedProduct, chosenVar);
                  setSelectedProduct(null);
                }}
              >
                <ShoppingCart size={16} />
                <span>
                  {selectedProduct.stockQuantity === 0 
                    ? 'Out of Stock' 
                    : `Add to Bag — ₹${(selectedProduct.variants?.find(v => v.id === (activeVariants[selectedProduct.id] || selectedProduct.variants[0]?.id))?.price || selectedProduct.discountPrice).toFixed(2)}`
                  }
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
