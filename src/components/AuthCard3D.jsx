import React, { useRef, useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthCard3D({
  activeTab,
  onTabChange,
  values,
  errors,
  onChange,
  onSubmit,
  isLoading,
  showPassword,
  onTogglePassword
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const isFlipped = activeTab === 'register';

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    // Tilt angle calculations (max 15 degrees for sleek movement)
    const rotateX = ((yc - y) / yc) * 15;
    const rotateY = ((x - xc) / xc) * 15;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Flip rotation base: Front is 0deg, Back is 180deg
  const flipRotation = isFlipped ? 180 : 0;
  
  // Combine 3D rotation from tilt and flip.
  // Note: on the back face (flipped), the Y tilt direction is inverted relative to mouse.
  const finalRotateY = flipRotation + (isFlipped ? -tilt.y : tilt.y);
  
  const transformStyle = {
    transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${finalRotateY}deg)`,
  };

  return (
    <div className="auth-card-3d-scene">
      <div 
        ref={cardRef}
        className={`auth-card-3d-inner ${isFlipped ? 'flipped' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={transformStyle}
      >
        {/* Front Face: Login Form */}
        <div className="auth-card-face auth-card-front">
          <div className="auth-card-content">
            <div className="auth-header">
              <h2>Welcome Back</h2>
              <p>Sign in to access your luxury experience</p>
            </div>
            
            <LoginForm 
              values={values}
              errors={errors}
              onChange={onChange}
              onSubmit={onSubmit}
              isLoading={isLoading}
              showPassword={showPassword}
              onTogglePassword={onTogglePassword}
            />
            
            <div className="auth-footer-toggle">
              <p>
                Don't have an account?{' '}
                <button 
                  className="toggle-tab-link-btn" 
                  onClick={() => onTabChange('register')} 
                  type="button"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Back Face: Register Form */}
        <div className="auth-card-face auth-card-back">
          <div className="auth-card-content">
            <div className="auth-header">
              <h2>Create Account</h2>
              <p>Fill in the details to start your journey</p>
            </div>
            
            <RegisterForm 
              values={values}
              errors={errors}
              onChange={onChange}
              onSubmit={onSubmit}
              isLoading={isLoading}
              showPassword={showPassword}
              onTogglePassword={onTogglePassword}
            />
            
            <div className="auth-footer-toggle">
              <p>
                Already have an account?{' '}
                <button 
                  className="toggle-tab-link-btn" 
                  onClick={() => onTabChange('login')} 
                  type="button"
                >
                  Sign In
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
