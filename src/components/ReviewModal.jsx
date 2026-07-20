import React, { useState } from 'react';
import { X, Star } from 'lucide-react';

// Simple star rating component
const StarRating = ({ rating, setRating }) => {
  const handleClick = (value) => {
    setRating(value);
  };
  return (
    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={20}
          fill={value <= rating ? 'var(--accent)' : 'none'}
          stroke={value <= rating ? 'var(--accent)' : 'currentColor'}
          onClick={() => handleClick(value)}
          style={{ cursor: 'pointer' }}
        />
      ))}
    </div>
  );
};

export const ReviewModal = ({ orderItems, onClose, onSubmit }) => {
  const initialState = orderItems.reduce((acc, item) => {
    acc[item.productId] = { rating: 0, comment: '' };
    return acc;
  }, {});
  const [reviews, setReviews] = useState(initialState);

  const handleChange = (productId, field, value) => {
    setReviews((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));
  };

  const handleSubmit = (productId) => {
    const { rating, comment } = reviews[productId];
    if (rating < 1) {
      alert('Please select a rating before submitting.');
      return;
    }
    onSubmit(productId, rating, comment);
  };

  return (
    <div className="review-modal-overlay" style={overlayStyle}>
      <div className="review-modal" style={modalStyle}>
        <button className="close-btn" onClick={onClose} style={closeBtnStyle} title="Close">
          <X size={20} />
        </button>
        <h2 style={{ marginBottom: '16px' }}>Leave a Review</h2>
        {orderItems.map((item) => (
          <div key={item.productId} className="review-card" style={cardStyle}>
            <img src={item.thumbnail} alt={item.name} style={thumbStyle} />
            <div style={{ flex: 1, marginLeft: '12px' }}>
              <h4 style={{ margin: '0 0 4px' }}>{item.name}</h4>
              <StarRating
                rating={reviews[item.productId]?.rating || 0}
                setRating={(val) => handleChange(item.productId, 'rating', val)}
              />
              <textarea
                placeholder="Write your review..."
                rows={3}
                style={textareaStyle}
                value={reviews[item.productId]?.comment || ''}
                onChange={(e) => handleChange(item.productId, 'comment', e.target.value)}
              />
              <button
                onClick={() => handleSubmit(item.productId)}
                style={submitBtnStyle}
              >
                Submit Review
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Inline styles for premium look (you can extract to CSS later)
const overlayStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const modalStyle = {
  background: 'rgba(30,30,30,0.93)',
  backdropFilter: 'blur(12px)',
  borderRadius: '12px',
  padding: '24px',
  width: '90%',
  maxWidth: '560px',
  maxHeight: '80vh',
  overflowY: 'auto',
  color: '#fff',
  position: 'relative',
};

const closeBtnStyle = {
  position: 'absolute',
  top: '12px',
  right: '12px',
  background: 'none',
  border: 'none',
  color: '#fff',
  cursor: 'pointer',
};

const cardStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  background: 'rgba(255,255,255,0.05)',
  borderRadius: '8px',
  padding: '12px',
  marginBottom: '16px',
};

const thumbStyle = {
  width: '80px',
  height: '80px',
  objectFit: 'cover',
  borderRadius: '6px',
};

const textareaStyle = {
  width: '100%',
  marginTop: '8px',
  padding: '8px',
  borderRadius: '4px',
  border: '1px solid var(--border)',
  background: 'rgba(255,255,255,0.1)',
  color: '#fff',
  resize: 'vertical',
};

const submitBtnStyle = {
  marginTop: '8px',
  padding: '8px 16px',
  background: 'var(--accent)',
  color: '#fff',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
};
