import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { X } from 'lucide-react';
import { animate, splitText, stagger } from 'animejs';

import Slideshow from './components/Slideshow';
import Navbar from './components/Navbar';
import AuthCard3D from './components/AuthCard3D';
import ProductShowcase3D from './components/ProductShowcase3D';
import ProductsPage from './components/ProductsPage';
import Footer from './components/Footer';
import UserProfileSidebar from './components/UserProfileSidebar';
import { userService } from './services/api';

import './App.css';


const FALLBACK_PRODUCTS = [
  { id: 'headphones', productName: 'Zento Phantom Pro', productDescription: 'Premium sound experience', brandName: 'Zento', originalPrice: 399.99, discountPrice: 349.99, stockQuantity: 10, categoryId: 1, imageUrl: '/assets/headphones.png' },
  { id: 'keyboard', productName: 'Zento Carbon Keyboard', productDescription: 'Dynamic mechanical typing', brandName: 'Zento', originalPrice: 199.50, discountPrice: 189.50, stockQuantity: 5, categoryId: 2, imageUrl: '/assets/keyboard.png' },
  { id: 'smartwatch', productName: 'Zento Onyx Watch', productDescription: 'AMOLED fitness assistant', brandName: 'Zento', originalPrice: 299.00, discountPrice: 299.00, stockQuantity: 15, categoryId: 3, imageUrl: '/assets/smartwatch.png' },
  { id: 'monitor', productName: 'Zento Prism Display', productDescription: '4K professional monitor', brandName: 'Zento', originalPrice: 999.99, discountPrice: 899.99, stockQuantity: 0, categoryId: 4, imageUrl: '/assets/monitor.png' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('login');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [orders, setOrders] = useState([
    {
      id: "ZNT-829148",
      date: "June 20, 2026",
      total: 377.99,
      status: 'DELIVERED',
      items: [
        { name: "Zento Phantom Pro Wireless ANC Headphones", quantity: 1, price: 349.99, productId: 1, thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150' }
      ]
    }
  ]);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Dark / Light mode — replaces old theme selector
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('zento-dark-mode');
    return stored !== null ? stored === 'true' : true; // default dark
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('zento-dark-mode', String(darkMode));
  }, [darkMode]);

  const [registeredUsers, setRegisteredUsers] = useState([
    {
      email: 'test@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
      phone: '1234567890',
      id: 1
    }
  ]);


  // Offline mode uses fallback/local products directly without server call

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const taglineRef = useRef(null);

  useEffect(() => {
    if (successData) return;
    
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePosition({ x, y });
      
      // Update document-level CSS variables for the interactive spotlight
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [successData]);

  // Tagline text splitting animation with Anime.js v4
  useEffect(() => {
    if (successData || !taglineRef.current) return;

    try {
      // Split by lines and characters
      const split = splitText(taglineRef.current, { lines: true, chars: true });

      // Animate split character elements via split.addEffect() to prevent layout freeze / stop on resize
      split.addEffect(({ chars }) => {
        return animate(chars, {
          opacity: [0, 1],
          y: [12, 0],
          delay: stagger(15, { start: 150 }),
          duration: 500,
          easing: 'outQuad'
        });
      });

      return () => {
        split.revert();
      };
    } catch (e) {
      console.warn("Anime.js splitText error:", e);
    }
  }, [successData, activeTab]);
  
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    rememberMe: false
  });
  
  const [errors, setErrors] = useState({});

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrors({});
    setShowPassword(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormValues(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formValues.email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formValues.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formValues.password) {
      newErrors.password = 'Password is required';
    } else if (formValues.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (activeTab === 'register') {
      if (!formValues.firstName.trim()) {
        newErrors.firstName = 'First name is required';
      }
      if (!formValues.lastName.trim()) {
        newErrors.lastName = 'Last name is required';
      }
      if (!formValues.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^\+?[0-9]{10,14}$/.test(formValues.phone.replace(/[\s()-]/g, ''))) {
        newErrors.phone = 'Please enter a valid phone number';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsLoading(true);
    setErrors({});
    
    try {
      if (activeTab === 'login') {
        const email = formValues.email.trim().toLowerCase();
        const password = formValues.password;
        
        console.log("[POST /api/users/login] Sending payload:", { email, password });
        
        const response = await userService.login(email, password);
        console.log("[POST /api/users/login] Success response:", response);

        const mappedUser = {
          userId: response.userId,
          id: response.userId.toString(),
          firstName: response.firstName,
          lastName: response.lastName,
          fullName: `${response.firstName || ''} ${response.lastName || ''}`.trim(),
          email: response.email,
          mobileNumber: response.mobileNumber,
          role: response.role,
          avatar: null,
          memberTier: response.role === 'ADMIN' ? "Platinum" : "Silver",
          cartCount: cartItems.length,
          wishlistCount: 0
        };

        setIsLoading(false);

        // Store session info
        document.cookie = `session_token=mock_jwt_access_token_zento; path=/; max-age=${formValues.rememberMe ? 604800 : 3600}; SameSite=Strict; Secure`;

        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: darkMode ? ['#ffffff', '#8E8E93', '#333333'] : ['#18181B', '#52525B', '#d4d4d8']
        });
        
        setSuccessData(mappedUser);
      } else {
        // Register
        const registerPayload = {
          firstName: formValues.firstName.trim(),
          lastName: formValues.lastName.trim(),
          email: formValues.email.trim().toLowerCase(),
          mobileNumber: formValues.phone,
          password: formValues.password
        };

        console.log("[POST /api/users/register] Sending payload:", registerPayload);

        const response = await userService.register(registerPayload);
        console.log("[POST /api/users/register] Success response:", response);

        const mappedUser = {
          userId: response.userId,
          id: response.userId.toString(),
          firstName: response.firstName,
          lastName: response.lastName,
          fullName: `${response.firstName || ''} ${response.lastName || ''}`.trim(),
          email: response.email,
          mobileNumber: response.mobileNumber,
          role: response.role,
          avatar: null,
          memberTier: response.role === 'ADMIN' ? "Platinum" : "Silver",
          cartCount: 0,
          wishlistCount: 0
        };

        setIsLoading(false);
        
        document.cookie = `session_token=mock_jwt_access_token_zento; path=/; max-age=3600; SameSite=Strict; Secure`;

        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: darkMode ? ['#ffffff', '#8E8E93', '#333333'] : ['#18181B', '#52525B', '#d4d4d8']
        });
        
        setSuccessData(mappedUser);
      }
    } catch (err) {
      setIsLoading(false);
      setErrors({
        submit: err.message
      });
    }
  };

  const handleReset = () => {
    document.cookie = "session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setSuccessData(null);
    setFormValues({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      rememberMe: false
    });
    setErrors({});
    setCartItems([]);
    setIsCartOpen(false);
    setIsProfileOpen(false);
  };

  const handleToggleCart = () => {
    setIsCartOpen(prev => {
      const next = !prev;
      if (next) {
        setIsWishlistOpen(false);
        setIsProfileOpen(false);
      }
      return next;
    });
  };

  const handleToggleWishlist = () => {
    setIsWishlistOpen(prev => {
      const next = !prev;
      if (next) {
        setIsCartOpen(false);
        setIsProfileOpen(false);
      }
      return next;
    });
  };

  const handleToggleProfile = () => {
    setIsProfileOpen(prev => {
      const next = !prev;
      if (next) {
        setIsCartOpen(false);
        setIsWishlistOpen(false);
      }
      return next;
    });
  };

  const openAuthModal = (tab) => {
    handleTabChange(tab);
    setIsAuthModalOpen(true);
    // Focus email input after transition completes
    setTimeout(() => {
      const emailInput = document.getElementById('email');
      if (emailInput) {
        emailInput.focus();
      }
    }, 550);
  };

  return (
    <div className={`app-container ${successData ? 'store-view' : 'auth-view'}`}>
      {/* Background Slideshow & Drifting Orbs */}
      {successData && <Slideshow />}
      {successData && <div className="orb orb-indigo"></div>}
      {successData && <div className="orb orb-cyan"></div>}

      {/* Navigation Header */}
      {successData && (
        <Navbar 
          onReset={handleReset} 
          cartItems={cartItems} 
          user={successData} 
          onCartClick={handleToggleCart}
          wishlistCount={wishlistCount}
          onWishlistClick={handleToggleWishlist}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onProfileClick={handleToggleProfile}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(d => !d)}
        />
      )}

      {successData ? (
        /* Products Page Panel Dashboard */
        <main className="main-content">
          <ProductsPage 
            user={successData} 
            onLogout={handleReset} 
            cartItems={cartItems} 
            setCartItems={setCartItems} 
            isCartOpen={isCartOpen}
            setIsCartOpen={setIsCartOpen}
            isWishlistOpen={isWishlistOpen}
            setIsWishlistOpen={setIsWishlistOpen}
            onWishlistCountChange={setWishlistCount}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onAddOrder={(newOrder) => setOrders(prev => [newOrder, ...prev])}
          />
        </main>
      ) : (
        <div className="auth-centered-wrapper">
          <div className="auth-ambient-bg"></div>
          <div className="auth-ambient-orb"></div>
          
          <header className="auth-header-bar">
            <div className="logo">
              <div className="logo-icon">Z</div>
              <span className="logo-text" style={{ fontWeight: 900, letterSpacing: '1px' }}>ZENTRO</span>
            </div>
            <div className="auth-header-actions" style={{ display: 'flex', gap: '12px' }}>
              <button className="auth-nav-signin-btn" onClick={() => openAuthModal('login')}>
                Sign In
              </button>
              <button className="auth-nav-signup-btn" onClick={() => openAuthModal('register')}>
                Sign Up
              </button>
            </div>
          </header>

          <div className="auth-landing-split">
            {/* Centered 3D Product Showcase */}
            <ProductShowcase3D openAuth={openAuthModal} />
          </div>

          {/* Auth Modal Overlay */}
          {isAuthModalOpen && (
            <div className="auth-modal-overlay" onClick={() => setIsAuthModalOpen(false)}>
              <div className="auth-modal-container" onClick={(e) => e.stopPropagation()}>
                <button className="auth-modal-close-btn" onClick={() => setIsAuthModalOpen(false)} title="Close Modal">
                  <X size={18} />
                </button>
                <AuthCard3D 
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  values={formValues}
                  errors={errors}
                  onChange={handleInputChange}
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Directory Footer */}
      <Footer />

      {/* Account Profile Sidebar Drawer */}
      <UserProfileSidebar 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)}
        user={successData}
        orders={orders}
        onSignOut={handleReset}
        onUserUpdate={async (updatedUser) => {
          const response = await userService.updateUser(successData.userId || successData.id, {
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            email: updatedUser.email,
            mobileNumber: updatedUser.mobileNumber,
            password: updatedUser.password
          });
          setSuccessData(prev => ({
            ...prev,
            firstName: response.firstName,
            lastName: response.lastName,
            fullName: `${response.firstName || ''} ${response.lastName || ''}`.trim(),
            email: response.email,
            mobileNumber: response.mobileNumber,
            role: response.role,
            memberTier: response.role === 'ADMIN' ? "Platinum" : "Silver"
          }));
          return response;
        }}
        onDeleteUser={async (userId) => {
          await userService.deleteUser(userId);
          if (successData && successData.userId.toString() === userId.toString()) {
            handleReset();
          }
        }}
        onChangePassword={async (userId, password) => {
          await userService.changePassword(userId, password);
        }}
        onGetAllUsers={async () => {
          return await userService.getAllUsers();
        }}
        onGetUserById={async (userId) => {
          return await userService.getUserById(userId);
        }}
      />

    </div>
  );
}
