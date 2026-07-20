import React from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginForm({ 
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

      {/* Remember Me and Forgot Password */}
      <div className="form-actions-row">
        <label className="remember-me-checkbox">
          <input 
            type="checkbox" 
            name="rememberMe"
            checked={!!values.rememberMe}
            onChange={onChange}
          />
          <span className="checkbox-custom"></span>
          <span className="checkbox-label">Remember Me</span>
        </label>
        <a href="#forgot" className="forgot-password-link">Forgot?</a>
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
          <span>Sign In →</span>
        )}
      </button>
    </form>
  );
}
