import React from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';

export default function RegisterForm({
  values,
  errors,
  onChange,
  onSubmit,
  isLoading,
  showPassword,
  onTogglePassword
}) {
  return (
    <form onSubmit={onSubmit} className="auth-form" noValidate>
      {errors.submit && (
        <div className="error-banner">
          {errors.submit}
        </div>
      )}

      {/* Grid for First Name and Last Name */}
      <div className="form-grid-2">
        {/* First Name */}
        <div className="form-group">
          <label htmlFor="firstName" className="auth-field-label">First Name</label>
          <div className="input-container">
            <input 
              type="text" 
              name="firstName" 
              id="firstName"
              value={values.firstName}
              onChange={onChange}
              className="input-field" 
              placeholder="John"
              disabled={isLoading}
            />
            <User className="input-icon-left" size={16} />
          </div>
          {errors.firstName && <span className="error-msg">{errors.firstName}</span>}
        </div>

        {/* Last Name */}
        <div className="form-group">
          <label htmlFor="lastName" className="auth-field-label">Last Name</label>
          <div className="input-container">
            <input 
              type="text" 
              name="lastName" 
              id="lastName"
              value={values.lastName}
              onChange={onChange}
              className="input-field" 
              placeholder="Doe"
              disabled={isLoading}
            />
            <User className="input-icon-left" size={16} />
          </div>
          {errors.lastName && <span className="error-msg">{errors.lastName}</span>}
        </div>
      </div>

      {/* Grid for Email and Phone */}
      <div className="form-grid-2">
        {/* Email Address */}
        <div className="form-group">
          <label htmlFor="email" className="auth-field-label">Email Address</label>
          <div className="input-container">
            <input 
              type="email" 
              name="email" 
              id="email"
              value={values.email}
              onChange={onChange}
              className="input-field" 
              placeholder="name@example.com"
              disabled={isLoading}
            />
            <Mail className="input-icon-left" size={16} />
          </div>
          {errors.email && <span className="error-msg">{errors.email}</span>}
        </div>

        {/* Phone Number */}
        <div className="form-group">
          <label htmlFor="phone" className="auth-field-label">Phone Number</label>
          <div className="input-container">
            <input 
              type="tel" 
              name="phone" 
              id="phone"
              value={values.phone}
              onChange={onChange}
              className="input-field" 
              placeholder="Phone number"
              disabled={isLoading}
            />
            <Phone className="input-icon-left" size={16} />
          </div>
          {errors.phone && <span className="error-msg">{errors.phone}</span>}
        </div>
      </div>

      {/* Password */}
      <div className="form-group">
        <label htmlFor="password" className="auth-field-label">Password</label>
        <div className="input-container">
          <input 
            type={showPassword ? "text" : "password"} 
            name="password" 
            id="password"
            value={values.password}
            onChange={onChange}
            className="input-field" 
            placeholder="••••••••"
            disabled={isLoading}
          />
          <Lock className="input-icon-left" size={16} />
          <button 
            type="button" 
            className="input-icon-right"
            onClick={onTogglePassword}
            disabled={isLoading}
            tabIndex="-1"
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && <span className="error-msg">{errors.password}</span>}
      </div>

      {/* Submit Button */}
      <button 
        type="submit" 
        className="auth-gradient-btn" 
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="loader"></div>
        ) : (
          <span>Sign Up →</span>
        )}
      </button>
    </form>
  );
}
