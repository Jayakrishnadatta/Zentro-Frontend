import React, { useRef, useState, useEffect } from 'react';
import { Shield, Sparkles, Cpu, Headphones, Watch, Keyboard } from 'lucide-react';
import { animate, splitText, stagger } from 'animejs';

export default function ProductShowcase3D({ openAuth }) {
  const titleRef = useRef(null);

  const products = [
    {
      id: 'headphones',
      name: 'Zento Phantom Pro',
      category: 'Audio',
      price: '₹349.99',
      image: '/assets/headphones.png',
      icon: <Headphones size={20} />,
      color: 'linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.01) 100%)',
      glow: 'rgba(255, 255, 255, 0.06)',
      floatClass: 'float-1'
    },
    {
      id: 'smartwatch',
      name: 'Zento Onyx Watch',
      category: 'Wearables',
      price: '₹299.00',
      image: '/assets/smartwatch.png',
      icon: <Watch size={20} />,
      color: 'linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.01) 100%)',
      glow: 'rgba(255, 255, 255, 0.06)',
      floatClass: 'float-2'
    },
    {
      id: 'keyboard',
      name: 'Zento Carbon Board',
      category: 'Peripherals',
      price: '₹189.50',
      image: '/assets/keyboard.png',
      icon: <Keyboard size={20} />,
      color: 'linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0.01) 100%)',
      glow: 'rgba(255, 255, 255, 0.06)',
      floatClass: 'float-3'
    }
  ];

  useEffect(() => {
    if (!titleRef.current) return;
    try {
      const split = splitText(titleRef.current, { lines: true, chars: true });
      split.addEffect(({ chars }) => {
        return animate(chars, {
          opacity: [0, 1],
          y: [12, 0],
          delay: stagger(15, { start: 100 }),
          duration: 500,
          easing: 'outQuad'
        });
      });
      return () => {
        split.revert();
      };
    } catch (e) {
      console.warn("Anime.js splitText error in ProductShowcase3D:", e);
    }
  }, []);

  return (
    <div className="showcase-3d-container">
      <div className="showcase-3d-header">
        <div className="showcase-badge">
          <Sparkles size={14} className="badge-icon-glow" />
          <span>Zento E-Commerce Experience</span>
        </div>
        <h1 ref={titleRef} className="showcase-title">
          Experience the <span className="gradient-text">Future</span> of Commerce
        </h1>
        <p className="showcase-subtitle">
          Explore a curated ecosystem of high-performance devices. Sign in or register to unlock personalized pricing, members-only loyalty tiers, and seamless checkout.
        </p>
      </div>

      <div className="showcase-3d-grid">
        {products.map((product) => (
          <ShowcaseCard key={product.id} product={product} openAuth={openAuth} />
        ))}
      </div>

      <div className="showcase-footer-highlights">
        <div className="highlight-item">
          <Shield size={16} className="highlight-icon" />
          <span>Secured Authentication & Session Management</span>
        </div>
        <div className="highlight-item">
          <Cpu size={16} className="highlight-icon" />
          <span>Interactive 3D Hardware Simulation</span>
        </div>
      </div>
    </div>
  );
}

function ShowcaseCard({ product, openAuth }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    // Tilt calculations (subtle 3D angle range)
    const rotateX = ((yc - y) / yc) * 12;
    const rotateY = ((x - xc) / xc) * 12;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const cardStyle = {
    transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
    background: product.color,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  };

  return (
    <div 
      ref={cardRef}
      className={`showcase-3d-card ${product.floatClass}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={cardStyle}
      onClick={() => openAuth && openAuth('register')}
    >
      <div className="card-ambient-glow" style={{ background: product.glow }}></div>
      <div className="showcase-card-header">
        <span className="showcase-card-category">{product.category}</span>
        <span className="showcase-card-icon">{product.icon}</span>
      </div>
      
      <div className="showcase-card-image-wrap">
        <img src={product.image} alt={product.name} className="showcase-card-image" />
      </div>

      <div className="showcase-card-body">
        <h4 className="showcase-card-title">{product.name}</h4>
        <div className="showcase-card-footer">
          <span className="showcase-card-price">{product.price}</span>
          <span className="showcase-card-badge">Exclusive</span>
        </div>
      </div>
    </div>
  );
}
