import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  ShieldCheck, 
  LogOut, 
  Package, 
  Calendar,
  Edit3,
  Key,
  Trash2,
  Users,
  ArrowLeft,
  RefreshCw,
  Search,
  Eye,
  EyeOff,
  Phone,
  Mail,
  Lock,
  Star,
  MapPin,
  Plus,
  Save
} from 'lucide-react';
import { ReviewModal } from './ReviewModal';
import { reviewService, addressService } from '../services/api';

export default function UserProfileSidebar({ 
  isOpen, 
  onClose, 
  user, 
  orders = [], 
  onSignOut,
  onUserUpdate,
  onDeleteUser,
  onChangePassword,
  onGetAllUsers,
  onGetUserById
}) {
  const [sidebarView, setSidebarView] = useState('main'); // 'main', 'edit-profile', 'change-password', 'admin-panel', 'delete-confirm'
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Profile Edit State
  const [editValues, setEditValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    password: ''
  });

  // Change Password State
  const [passwordValues, setPasswordValues] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  // Admin Panel State
  const [allUsers, setAllUsers] = useState([]);
  const [adminSearch, setAdminSearch] = useState('');
  const [isRefreshingUsers, setIsRefreshingUsers] = useState(false);
  const [inspectingUserId, setInspectingUserId] = useState(null);
  const [inspectedUserDetails, setInspectedUserDetails] = useState(null);
  const [isLoadingInspected, setIsLoadingInspected] = useState(false);

  // Delete Confirm State
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Review Modal State (triggered from delivered orders)
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewOrderItems, setReviewOrderItems] = useState([]);

  // Address Management State
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null); // null = not editing, object = editing
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressFormData, setAddressFormData] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India'
  });
  const [addressFormError, setAddressFormError] = useState('');

  const loadAddresses = async () => {
    if (!user) return;
    const userId = user.userId || user.id;
    setIsLoadingAddresses(true);
    try {
      const data = await addressService.getAddressesByUserId(userId);
      setAddresses(data || []);
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
      setAddresses([]);
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  const handleSaveAddress = async () => {
    const { street, city, state, zipCode, country } = addressFormData;
    if (!street.trim() || !city.trim() || !state.trim() || !zipCode.trim()) {
      setAddressFormError('All fields are required.');
      return;
    }
    const userId = user.userId || user.id;
    setIsLoading(true);
    setAddressFormError('');
    try {
      await addressService.addAddress(userId, { street, city, state, zipCode, country });
      setIsAddingAddress(false);
      setAddressFormData({ street: '', city: '', state: '', zipCode: '', country: 'India' });
      setSuccessMsg('Address saved successfully!');
      loadAddresses();
    } catch (err) {
      setAddressFormError(err.message || 'Failed to save address.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEditAddress = (addr) => {
    setEditingAddress(addr.addressId);
    setAddressFormData({
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      zipCode: addr.zipCode || '',
      country: addr.country || 'India'
    });
    setAddressFormError('');
  };

  const handleOpenReview = (order) => {
    const items = (order.items || []).map(item => ({
      productId: item.productId || item.id || String(Math.random()),
      name: item.name || item.productName || 'Product',
      thumbnail: item.thumbnail || item.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150'
    }));
    setReviewOrderItems(items);
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (productId, rating, comment) => {
    try {
      if (user) {
        const userId = user.userId || user.id;
        await reviewService.addReview(userId, { productId, rating, reviewComment: comment });
      }
      setShowReviewModal(false);
      setSuccessMsg('Review submitted! Thank you for your feedback.');
    } catch (err) {
      console.error('Review submit error:', err);
    }
  };

  // Reset views on drawer open/close
  useEffect(() => {
    if (!isOpen) {
      setSidebarView('main');
      setErrorMsg('');
      setSuccessMsg('');
      setInspectingUserId(null);
      setInspectedUserDetails(null);
      setDeleteConfirmText('');
      setIsAddingAddress(false);
      setEditingAddress(null);
    } else if (isOpen && sidebarView === 'addresses') {
      loadAddresses();
    }
  }, [isOpen]);

  useEffect(() => {
    if (sidebarView === 'admin-panel') {
      loadAllUsers();
    }
  }, [sidebarView]);

  if (!user) return null;

  const loadAllUsers = async () => {
    setIsRefreshingUsers(true);
    setErrorMsg('');
    try {
      if (onGetAllUsers) {
        const users = await onGetAllUsers();
        setAllUsers(users || []);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch user directory.');
    } finally {
      setIsRefreshingUsers(false);
    }
  };

  const handleStartEditProfile = () => {
    setEditValues({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      mobileNumber: user.mobileNumber || '',
      password: '' // require entering password to complete the PUT constraints
    });
    setErrorMsg('');
    setSuccessMsg('');
    setSidebarView('edit-profile');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!editValues.firstName.trim() || !editValues.lastName.trim() || !editValues.email.trim() || !editValues.mobileNumber.trim()) {
      setErrorMsg('All details are required.');
      return;
    }

    if (!editValues.password) {
      setErrorMsg('Please enter your password to authorize updates.');
      return;
    }

    setIsLoading(true);
    try {
      if (onUserUpdate) {
        await onUserUpdate(editValues);
        setSuccessMsg('Profile updated successfully!');
        setEditValues(prev => ({ ...prev, password: '' }));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChangePassword = () => {
    setPasswordValues({
      newPassword: '',
      confirmPassword: ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setSidebarView('change-password');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!passwordValues.newPassword) {
      setErrorMsg('Password is required.');
      return;
    }

    if (passwordValues.newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (passwordValues.newPassword !== passwordValues.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      if (onChangePassword) {
        await onChangePassword(user.userId || user.id, passwordValues.newPassword);
        setSuccessMsg('Password updated successfully!');
        setPasswordValues({ newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSelf = async () => {
    setErrorMsg('');
    if (deleteConfirmText.toLowerCase() !== 'delete') {
      setErrorMsg('Please type DELETE to confirm.');
      return;
    }

    setIsLoading(true);
    try {
      if (onDeleteUser) {
        await onDeleteUser(user.userId || user.id);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete account.');
      setIsLoading(false);
    }
  };

  const handleDeleteOtherUser = async (targetUserId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setErrorMsg('');
    try {
      if (onDeleteUser) {
        await onDeleteUser(targetUserId);
        loadAllUsers();
        if (inspectingUserId === targetUserId) {
          setInspectingUserId(null);
          setInspectedUserDetails(null);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete user.');
    }
  };

  const handleInspectUser = async (targetUserId) => {
    if (inspectingUserId === targetUserId) {
      setInspectingUserId(null);
      setInspectedUserDetails(null);
      return;
    }

    setInspectingUserId(targetUserId);
    setInspectedUserDetails(null);
    setIsLoadingInspected(true);
    try {
      if (onGetUserById) {
        const details = await onGetUserById(targetUserId);
        setInspectedUserDetails(details);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch user details.');
      setInspectingUserId(null);
    } finally {
      setIsLoadingInspected(false);
    }
  };

  const filteredUsers = allUsers.filter(u => {
    const query = adminSearch.toLowerCase();
    const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    return fullName.includes(query) || email.includes(query);
  });

  return (
    <>
      <div className={`profile-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="profile-sidebar-header">
          <div className="profile-header-title-group">
            {sidebarView !== 'main' ? (
              <button className="sidebar-back-btn" onClick={() => setSidebarView('main')} title="Go Back">
                <ArrowLeft size={16} />
              </button>
            ) : (
              <User size={18} />
            )}
        <h4>
              {sidebarView === 'main' && 'Account Profile'}
              {sidebarView === 'edit-profile' && 'Edit Profile'}
              {sidebarView === 'change-password' && 'Change Password'}
              {sidebarView === 'delete-confirm' && 'Delete Account'}
              {sidebarView === 'admin-panel' && 'User Directory'}
              {sidebarView === 'addresses' && 'My Addresses'}
            </h4>
          </div>
          <button 
            className="profile-close-drawer-btn" 
            onClick={onClose} 
            title="Close Profile"
          >
            <X size={18} />
          </button>
        </div>

        <div className="profile-sidebar-body">
          {/* Main Error / Success banner */}
          {errorMsg && <div className="error-banner style-sidebar">{errorMsg}</div>}
          {successMsg && <div className="success-banner style-sidebar">{successMsg}</div>}

          {sidebarView === 'main' && (
            <>
              {/* User profile info card */}
              <div className="profile-info-card">
                <div className="profile-large-avatar">
                  {user.fullName ? user.fullName.charAt(0) : (user.firstName ? user.firstName.charAt(0) : 'U')}
                </div>
                <div className="profile-info-details">
                  <h5>{user.fullName || `${user.firstName || 'User'} ${user.lastName || ''}`}</h5>
                  <span className="profile-email">{user.email}</span>
                  <div className="profile-badges-row">
                    <span className="profile-tier-badge">
                      {user.memberTier || "Silver"} Tier
                    </span>
                    {user.role === 'ADMIN' && (
                      <span className="profile-role-badge">
                        Admin
                      </span>
                    )}
                    <span className="profile-verified-badge">
                      <ShieldCheck size={10} style={{ marginRight: '3px' }} />
                      Verified
                    </span>
                  </div>
                </div>
              </div>

              {/* API CRUD Quick Action Panels */}
              <div className="sidebar-actions-grid">
                <button className="sidebar-action-tile" onClick={handleStartEditProfile}>
                  <Edit3 size={16} />
                  <span>Edit Profile</span>
                </button>
                
                <button className="sidebar-action-tile" onClick={handleStartChangePassword}>
                  <Key size={16} />
                  <span>Password</span>
                </button>

                <button className="sidebar-action-tile" onClick={() => { setSidebarView('addresses'); loadAddresses(); setSuccessMsg(''); setErrorMsg(''); }}>
                  <MapPin size={16} />
                  <span>Addresses</span>
                </button>

                <button className="sidebar-action-tile tile-danger" onClick={() => setSidebarView('delete-confirm')}>
                  <Trash2 size={16} />
                  <span>Delete Account</span>
                </button>

                {user.role === 'ADMIN' && (
                  <button className="sidebar-action-tile tile-admin" onClick={() => setSidebarView('admin-panel')}>
                    <Users size={16} />
                    <span>Manage Users</span>
                  </button>
                )}
              </div>

              {/* Quick Actions (Sign Out) */}
              <div className="profile-quick-actions">
                <button className="profile-signout-btn" onClick={() => { onSignOut(); onClose(); }}>
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="profile-section-divider"></div>

              {/* Orders Section */}
              <div className="profile-orders-section">
                <div className="profile-section-header">
                  <Package size={16} />
                  <h5>Order History ({orders.length})</h5>
                </div>

                <div className="orders-list">
                  {orders.length === 0 ? (
                    <div className="empty-orders-message">
                      <Package size={24} style={{ opacity: 0.15, marginBottom: '8px' }} />
                      <p>No orders placed yet.</p>
                      <span className="empty-sub">Your purchases will appear here.</span>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div className="profile-order-card" key={order.id}>
                        <div className="order-card-header">
                          <span className="order-id">{order.id}</span>
                          <span className="order-date">
                            <Calendar size={10} style={{ marginRight: '4px' }} />
                            {order.date}
                          </span>
                        </div>

                        {/* Order Status Badge */}
                        {order.status && (
                          <div className="order-status-row">
                            <span className={`order-status-badge ${(order.status || '').toLowerCase()}`}>
                              {order.status === 'DELIVERED' ? '✓ Delivered' :
                               order.status === 'PROCESSING' ? '⏳ Processing' :
                               order.status === 'SHIPPED' ? '🚚 Shipped' :
                               order.status === 'CANCELLED' ? '✗ Cancelled' :
                               order.status}
                            </span>
                          </div>
                        )}

                        <div className="order-card-items">
                          {order.items.map((item, idx) => (
                            <div className="order-item-row" key={idx}>
                              <span className="order-item-name">{item.name || item.productName}</span>
                              <span className="order-item-qty">x{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <div className="order-card-footer">
                          <span>Total Paid:</span>
                          <strong className="order-total-price">₹{order.total.toFixed(2)}</strong>
                        </div>

                        {/* Write a Review — only if order is DELIVERED */}
                        {order.status === 'DELIVERED' && (
                          <button
                            className="order-review-btn"
                            onClick={() => handleOpenReview(order)}
                          >
                            <Star size={13} />
                            <span>Write a Review</span>
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {sidebarView === 'edit-profile' && (
            <form onSubmit={handleProfileSubmit} className="sidebar-form" noValidate>
              <p className="sidebar-view-description">Update your personal profile details in the user repository database.</p>
              
              <div className="form-group">
                <label className="auth-field-label">First Name</label>
                <div className="input-container">
                  <input 
                    type="text" 
                    value={editValues.firstName}
                    onChange={(e) => setEditValues(prev => ({ ...prev, firstName: e.target.value }))}
                    className="input-field" 
                    placeholder="First name"
                    disabled={isLoading}
                  />
                  <User className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Last Name</label>
                <div className="input-container">
                  <input 
                    type="text" 
                    value={editValues.lastName}
                    onChange={(e) => setEditValues(prev => ({ ...prev, lastName: e.target.value }))}
                    className="input-field" 
                    placeholder="Last name"
                    disabled={isLoading}
                  />
                  <User className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Email Address</label>
                <div className="input-container">
                  <input 
                    type="email" 
                    value={editValues.email}
                    onChange={(e) => setEditValues(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field" 
                    placeholder="email@example.com"
                    disabled={isLoading}
                  />
                  <Mail className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Mobile Number</label>
                <div className="input-container">
                  <input 
                    type="tel" 
                    value={editValues.mobileNumber}
                    onChange={(e) => setEditValues(prev => ({ ...prev, mobileNumber: e.target.value }))}
                    className="input-field" 
                    placeholder="Mobile number"
                    disabled={isLoading}
                  />
                  <Phone className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Confirm Password</label>
                <div className="input-container">
                  <input 
                    type="password" 
                    value={editValues.password}
                    onChange={(e) => setEditValues(prev => ({ ...prev, password: e.target.value }))}
                    className="input-field" 
                    placeholder="Enter password to save changes"
                    disabled={isLoading}
                  />
                  <Lock className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="sidebar-form-actions">
                <button type="submit" className="auth-gradient-btn" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="sidebar-cancel-btn" onClick={() => setSidebarView('main')} disabled={isLoading}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {sidebarView === 'change-password' && (
            <form onSubmit={handlePasswordSubmit} className="sidebar-form" noValidate>
              <p className="sidebar-view-description">Modify your account authorization credentials. This fires a PATCH request.</p>

              <div className="form-group">
                <label className="auth-field-label">New Password</label>
                <div className="input-container">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={passwordValues.newPassword}
                    onChange={(e) => setPasswordValues(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="input-field" 
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                  <Lock className="input-icon-left" size={16} />
                  <button 
                    type="button" 
                    className="input-icon-right"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Confirm New Password</label>
                <div className="input-container">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={passwordValues.confirmPassword}
                    onChange={(e) => setPasswordValues(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="input-field" 
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                  <Lock className="input-icon-left" size={16} />
                </div>
              </div>

              <div className="sidebar-form-actions">
                <button type="submit" className="auth-gradient-btn" disabled={isLoading}>
                  {isLoading ? 'Updating...' : 'Change Password'}
                </button>
                <button type="button" className="sidebar-cancel-btn" onClick={() => setSidebarView('main')} disabled={isLoading}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {sidebarView === 'delete-confirm' && (
            <div className="sidebar-delete-panel">
              <div className="delete-warning-card">
                <Trash2 size={36} className="warning-icon" />
                <h5>Permanent Account Deletion</h5>
                <p>Warning: This triggers a DELETE call to the backend repository server. All user logs and records will be deleted permanently.</p>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Type "DELETE" to confirm:</label>
                <input 
                  type="text" 
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="input-field delete-typing-field"
                  placeholder="DELETE"
                  disabled={isLoading}
                />
              </div>

              <div className="sidebar-form-actions">
                <button 
                  type="button" 
                  className="delete-action-confirm-btn" 
                  onClick={handleDeleteSelf}
                  disabled={isLoading || deleteConfirmText.toLowerCase() !== 'delete'}
                >
                  {isLoading ? 'Deleting...' : 'Delete Account Record'}
                </button>
                <button 
                  type="button" 
                  className="sidebar-cancel-btn" 
                  onClick={() => setSidebarView('main')} 
                  disabled={isLoading}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {sidebarView === 'admin-panel' && (
            <div className="sidebar-admin-directory">
              <p className="sidebar-view-description">View, inspect, and delete users from the central database.</p>

              <div className="admin-search-row">
                <div className="search-input-wrap">
                  <Search size={14} className="search-icon" />
                  <input 
                    type="text" 
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="admin-search-input"
                  />
                </div>
                <button 
                  className="admin-refresh-btn" 
                  onClick={loadAllUsers} 
                  disabled={isRefreshingUsers}
                  title="Reload Users"
                >
                  <RefreshCw size={14} className={isRefreshingUsers ? 'spin' : ''} />
                </button>
              </div>

              <div className="admin-user-list">
                {isRefreshingUsers && allUsers.length === 0 ? (
                  <div className="admin-loader-container">
                    <div className="loader"></div>
                    <span>Fetching user list...</span>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="admin-empty-state">
                    <span>No records found.</span>
                  </div>
                ) : (
                  filteredUsers.map((item) => {
                    const isInspecting = inspectingUserId === item.userId || inspectingUserId === item.id;
                    const itemUserId = item.userId || item.id;
                    
                    return (
                      <div key={itemUserId} className={`admin-user-row-card ${isInspecting ? 'inspecting' : ''}`}>
                        <div className="user-row-summary" onClick={() => handleInspectUser(itemUserId)}>
                          <div className="user-row-avatar">
                            {item.firstName ? item.firstName.charAt(0) : 'U'}
                          </div>
                          <div className="user-row-desc">
                            <h6>{`${item.firstName || ''} ${item.lastName || ''}`.trim() || 'User'}</h6>
                            <span>{item.email}</span>
                          </div>
                          <div className="user-row-actions" onClick={(e) => e.stopPropagation()}>
                            <button 
                              className="user-row-delete-btn" 
                              onClick={() => handleDeleteOtherUser(itemUserId)}
                              title="Delete Record"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {isInspecting && (
                          <div className="user-row-details-expanded">
                            {isLoadingInspected ? (
                              <div className="details-loader">
                                <RefreshCw size={12} className="spin" />
                                <span>Querying ID {itemUserId}...</span>
                              </div>
                            ) : inspectedUserDetails ? (
                              <div className="details-grid">
                                <div className="detail-item">
                                  <strong>ID:</strong>
                                  <span>{inspectedUserDetails.userId || inspectedUserDetails.id}</span>
                                </div>
                                <div className="detail-item">
                                  <strong>Name:</strong>
                                  <span>{inspectedUserDetails.firstName} {inspectedUserDetails.lastName}</span>
                                </div>
                                <div className="detail-item">
                                  <strong>Email:</strong>
                                  <span>{inspectedUserDetails.email}</span>
                                </div>
                                <div className="detail-item">
                                  <strong>Phone:</strong>
                                  <span>{inspectedUserDetails.mobileNumber || inspectedUserDetails.phone || 'N/A'}</span>
                                </div>
                                <div className="detail-item">
                                  <strong>Role:</strong>
                                  <span className={`role-text-badge ${inspectedUserDetails.role === 'ADMIN' ? 'admin' : ''}`}>
                                    {inspectedUserDetails.role || 'USER'}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="details-error">
                                <span>Failed to fetch details.</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ── MY ADDRESSES VIEW ────────────────────────────────── */}
          {sidebarView === 'addresses' && (
            <div className="sidebar-addresses-view">
              <p className="sidebar-view-description">Manage your delivery addresses.</p>

              {/* Error / Success */}
              {addressFormError && (
                <div className="sidebar-error-msg" style={{ marginBottom: '12px' }}>{addressFormError}</div>
              )}

              {/* Address List */}
              {isLoadingAddresses ? (
                <div className="admin-loader-container">
                  <div className="loader" />
                  <span>Loading addresses…</span>
                </div>
              ) : addresses.length === 0 && !isAddingAddress ? (
                <div className="address-empty-state">
                  <MapPin size={28} style={{ opacity: 0.2, marginBottom: 8 }} />
                  <p>No saved addresses.</p>
                  <span>Add your first delivery address below.</span>
                </div>
              ) : (
                addresses.map(addr => (
                  <div key={addr.addressId} className="address-card">
                    {editingAddress === addr.addressId ? (
                      /* Inline Edit Form */
                      <div className="address-inline-form">
                        <div className="addr-form-grid">
                          {[
                            { key: 'street', label: 'Street', full: true },
                            { key: 'city',   label: 'City' },
                            { key: 'state',  label: 'State' },
                            { key: 'zipCode',label: 'ZIP Code' },
                            { key: 'country',label: 'Country' },
                          ].map(f => (
                            <div key={f.key} className={`addr-field ${f.full ? 'full' : ''}`}>
                              <label>{f.label}</label>
                              <input
                                className="addr-input"
                                value={addressFormData[f.key] || ''}
                                onChange={e => setAddressFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="addr-form-actions">
                          <button
                            className="addr-save-btn"
                            disabled={isLoading}
                            onClick={async () => {
                              const { street, city, state, zipCode, country } = addressFormData;
                              if (!street.trim() || !city.trim() || !state.trim() || !zipCode.trim()) {
                                setAddressFormError('All fields are required.'); return;
                              }
                              setAddressFormError('');
                              setIsLoading(true);
                              try {
                                await addressService.updateAddress(addr.addressId, { street, city, state, zipCode, country });
                                setEditingAddress(null);
                                setSuccessMsg('Address updated!');
                                loadAddresses();
                              } catch (e) {
                                setAddressFormError(e.message || 'Update failed.');
                              } finally { setIsLoading(false); }
                            }}
                          >
                            <Save size={13} /> Save
                          </button>
                          <button className="addr-cancel-btn" onClick={() => { setEditingAddress(null); setAddressFormError(''); }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Address Display */
                      <>
                        <div className="address-card-body">
                          <MapPin size={13} className="addr-pin-icon" />
                          <div className="address-card-text">
                            <p className="addr-line1">{addr.street}</p>
                            <p className="addr-line2">{addr.city}, {addr.state} {addr.zipCode}</p>
                            <p className="addr-line3">{addr.country}</p>
                          </div>
                        </div>
                        <div className="address-card-actions">
                          <button className="addr-edit-btn" onClick={() => handleStartEditAddress(addr)}>
                            <Edit3 size={12} /> Edit
                          </button>
                          <button
                            className="addr-delete-btn"
                            onClick={async () => {
                              if (!window.confirm('Delete this address?')) return;
                              try {
                                await addressService.deleteAddress(addr.addressId);
                                setSuccessMsg('Address deleted.');
                                loadAddresses();
                              } catch (e) {
                                setAddressFormError('Delete failed.');
                              }
                            }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}

              {/* Add New Address Form */}
              {isAddingAddress ? (
                <div className="address-add-form">
                  <h6 className="addr-add-title">New Address</h6>
                  <div className="addr-form-grid">
                    {[
                      { key: 'street', label: 'Street', full: true },
                      { key: 'city',   label: 'City' },
                      { key: 'state',  label: 'State' },
                      { key: 'zipCode',label: 'ZIP Code' },
                      { key: 'country',label: 'Country' },
                    ].map(f => (
                      <div key={f.key} className={`addr-field ${f.full ? 'full' : ''}`}>
                        <label>{f.label}</label>
                        <input
                          className="addr-input"
                          value={addressFormData[f.key] || ''}
                          onChange={e => setAddressFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="addr-form-actions">
                    <button className="addr-save-btn" disabled={isLoading} onClick={handleSaveAddress}>
                      <Save size={13} /> Save Address
                    </button>
                    <button className="addr-cancel-btn" onClick={() => { setIsAddingAddress(false); setAddressFormData({ street: '', city: '', state: '', zipCode: '', country: 'India' }); setAddressFormError(''); }}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="addr-add-new-btn"
                  onClick={() => { setIsAddingAddress(true); setAddressFormData({ street: '', city: '', state: '', zipCode: '', country: 'India' }); setAddressFormError(''); }}
                >
                  <Plus size={14} /> Add New Address
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Drawer Overlay Backdrop */}
      {isOpen && (
        <div className="profile-drawer-backdrop" onClick={onClose}></div>
      )}

      {/* Review Modal — rendered outside sidebar so it overlays everything */}
      {showReviewModal && reviewOrderItems.length > 0 && (
        <ReviewModal
          orderItems={reviewOrderItems}
          onClose={() => setShowReviewModal(false)}
          onSubmit={handleReviewSubmit}
        />
      )}
    </>
  );
}
