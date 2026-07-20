import React from 'react';

export default function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="footer-container">
        <div className="footer-grid">
          
          {/* Column 1: ZENTO Brand Details */}
          <div className="footer-logo-col">
            <a href="#hero" className="logo" style={{ fontSize: '22px', fontWeight: '900', letterSpacing: '1px' }}>
              <div className="logo-icon" style={{ width: '28px', height: '28px', fontSize: '14px', borderRadius: '0px' }}>Z</div>
              <span className="logo-text">ZENTO</span>
            </a>
            <p className="footer-desc">
              Premium storefront for cutting-edge electronics, smart wearables, developer accessories, and high-performance equipment. Engineered for modern lifestyles.
            </p>
            <span className="footer-support-email">support@zento.store</span>
          </div>

          {/* Column 2: Shop Links */}
          <div>
            <h4 className="footer-title">Shop</h4>
            <ul className="footer-links">
              <li><a href="#products" className="footer-link">All Products</a></li>
              <li><a href="#categories" className="footer-link">Categories</a></li>
              <li><a href="#deals" className="footer-link">Deals</a></li>
              <li><a href="#products" className="footer-link">New Arrivals</a></li>
              <li><a href="#products" className="footer-link">Best Sellers</a></li>
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div>
            <h4 className="footer-title">Customer Service</h4>
            <ul className="footer-links">
              <li><a href="#help" className="footer-link">Help Center</a></li>
              <li><a href="#track" className="footer-link">Track Order</a></li>
              <li><a href="#returns" className="footer-link">Returns & Refunds</a></li>
              <li><a href="#shipping" className="footer-link">Shipping Info</a></li>
              <li><a href="#contact" className="footer-link">Contact Us</a></li>
            </ul>
          </div>

          {/* Column 4: Company Info */}
          <div>
            <h4 className="footer-title">Company</h4>
            <ul className="footer-links">
              <li><a href="#about" className="footer-link">About Us</a></li>
              <li><a href="#careers" className="footer-link">Careers</a></li>
              <li><a href="#testimonials" className="footer-link">Blog</a></li>
              <li><a href="#affiliates" className="footer-link">Affiliates</a></li>
              <li><a href="#press" className="footer-link">Press Kit</a></li>
            </ul>
          </div>

          {/* Column 5: Policies */}
          <div>
            <h4 className="footer-title">Policies</h4>
            <ul className="footer-links">
              <li><a href="#privacy" className="footer-link">Privacy Policy</a></li>
              <li><a href="#terms" className="footer-link">Terms & Conditions</a></li>
              <li><a href="#refund" className="footer-link">Refund Policy</a></li>
              <li><a href="#shipping-policy" className="footer-link">Shipping Policy</a></li>
            </ul>
          </div>

        </div>

        <div className="footer-divider-middle"></div>

        {/* Bottom Bar: Downloads, Socials, Payments, Copyright */}
        <div className="footer-bottom-flex">
          <div className="footer-download-app">
            <span className="section-small-title">Download App</span>
            <div className="app-download-buttons">
              <a href="#appstore" className="download-btn-link" aria-label="Download from App Store">
                <span className="btn-subtitle">Download on the</span>
                <span className="btn-title">App Store</span>
              </a>
              <a href="#googleplay" className="download-btn-link" aria-label="Get it on Google Play">
                <span className="btn-subtitle">Get it on</span>
                <span className="btn-title">Google Play</span>
              </a>
            </div>
          </div>

          <div className="footer-payments">
            <span className="section-small-title">Secure Payments</span>
            <div className="payment-badges-strip">
              {/* Visa SVG */}
              <div className="payment-badge" title="Visa">
                <svg viewBox="0 0 24 15" width="34" height="20" fill="currentColor">
                  <path d="M12.5 1h-2.1L8.8 8.8l-1-5.1C7.6 2.3 6.4 1 5.1 1H1.5L1 1.5c1.6.4 3 1.2 4 2.3L7 11.2l2.3-7.5 1.5 5.3 2.1-8H12.5zm4.8 6.4c0-2-1.3-2.6-2.5-3-.9-.3-1.2-.6-1.2-1 0-.4.4-.7 1.1-.7.8 0 1.4.2 1.8.4l.2.1.3-1.6c-.4-.2-1.2-.4-2.1-.4-2 0-3.3 1-3.3 2.6 0 1.9 1.4 2.5 2.5 2.9.8.3 1.1.6 1.1.9 0 .4-.5.8-1.3.8-1 0-1.7-.3-2.1-.5l-.2-.1-.4 1.7c.6.3 1.6.5 2.7.5 2.1-.1 3.4-1.2 3.4-2.9zm5.7-6.4h-1.8L20 8.8 19 1H17.2l3 10.2h1.9l3.1-10.2z" />
                </svg>
              </div>
              {/* Mastercard SVG */}
              <div className="payment-badge" title="Mastercard">
                <svg viewBox="0 0 24 15" width="34" height="20" fill="currentColor">
                  <circle cx="9" cy="7.5" r="6" fillOpacity="0.8" />
                  <circle cx="15" cy="7.5" r="6" fillOpacity="0.8" />
                </svg>
              </div>
              {/* Apple Pay / Generic Pay */}
              <div className="payment-badge" title="Apple Pay">
                <span className="badge-text-logo">PAY</span>
              </div>
              {/* UPI Icon */}
              <div className="payment-badge" title="UPI">
                <span className="badge-text-logo">UPI</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom-credits">
          <p className="copyright-text">&copy; {new Date().getFullYear()} ZENTO. All transactions are securely encrypted. Connection active.</p>
          <div className="social-links">
            <a href="https://github.com" className="social-icon" target="_blank" rel="noreferrer" aria-label="Github Link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg>
            </a>
            <a href="https://twitter.com" className="social-icon" target="_blank" rel="noreferrer" aria-label="Twitter Link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
            </a>
            <a href="https://slack.com" className="social-icon" target="_blank" rel="noreferrer" aria-label="Slack Link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

