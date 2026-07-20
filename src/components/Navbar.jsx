import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, Heart, User, Sun, Moon, ShoppingBag } from 'lucide-react';

export default function Navbar({ onReset, cartItems = [], user = null, onCartClick, searchQuery = '', setSearchQuery = () => {}, onProfileClick, darkMode = true, onToggleDark = () => {} }) {
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (totalItemsCount > 0) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timer);
    }
  }, [totalItemsCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <a href="#hero" className="logo">
        <div className="logo-icon">Z</div>
        <span className="logo-text">ZENTRO</span>
      </a>

      {/* Main navigation links */}
      <nav className="nav-links">
        <a href="#hero" className="nav-link">Home</a>
        <a href="#deals" className="nav-link">Deals</a>
        <a href="#products" className="nav-link">New Arrivals</a>
        <a href="#brands" className="nav-link">Brands</a>
      </nav>

      {/* Right control block */}
      <div className="nav-controls">
        {/* Search Bar */}
        <div className="nav-search-bar">
          <Search size={14} className="nav-search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="nav-search-input"
          />
        </div>

        {/* Dark / Light Mode Toggle */}
        <button
          className="nav-icon-btn dark-toggle-btn"
          onClick={onToggleDark}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle dark/light mode"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Wishlist */}
        <button className="nav-icon-btn" title="Wishlist">
          <Heart size={16} />
        </button>

        {/* Cart */}
        <button
          className={`nav-cart-btn ${isAnimating ? 'cart-bounce-shake' : ''}`}
          title="Shopping Bag"
          onClick={onCartClick}
        >
          <ShoppingBag size={16} />
          {totalItemsCount > 0 && (
            <span className="nav-cart-count">{totalItemsCount}</span>
          )}
        </button>

        {/* User Profile */}
        {user && (
          <button
            className="nav-user-btn"
            title={`${user.firstName} (${user.email})`}
            onClick={onProfileClick}
          >
            <div className="nav-avatar">
              {user.firstName ? user.firstName.charAt(0).toUpperCase() : <User size={13} />}
            </div>
            <span className="nav-username">{user.firstName}</span>
          </button>
        )}

        {!user && (
          <button className="nav-cta" onClick={onReset}>Reset Demo</button>
        )}
      </div>
    </header>
  );
}
