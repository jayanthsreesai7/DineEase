import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiPackage, FiPlus, FiTrash2, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const ProfilePage = () => {
  const { user, updateProfile, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [addingAddr, setAddingAddr] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const loadOrders = async () => {
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.data || []);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name,
        phone,
        ...(password.trim().length >= 6 ? { password } : {}),
      });
      setPassword('');
      showToast('Profile updated successfully!');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Failed to update profile',
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    try {
      await api.post('/auth/addresses', newAddress);
      await refreshUser();
      setNewAddress({ label: 'Home', street: '', city: '', state: '', zipCode: '' });
      showToast('Delivery address saved!');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Could not add address',
        'error'
      );
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      await api.delete(`/auth/addresses/${addrId}`);
      await refreshUser();
      showToast('Address removed');
    } catch (error) {
      showToast('Failed to delete address', 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      showToast('Order cancelled');
      loadOrders();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Cannot cancel order',
        'error'
      );
    }
  };

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Account</span>
          <h1>Welcome, {user?.name}</h1>
          <p className="muted-text">
            Role: <strong className="capitalize">{user?.role}</strong> •{' '}
            {user?.email}
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Profile Info */}
        <div className="card-box">
          <h3>
            <FiUser /> Profile Details
          </h3>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="form-group">
              <label>New Password (leave blank to keep current)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingProfile}
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Saved Addresses */}
        <div className="card-box">
          <h3>
            <FiMapPin /> Saved Delivery Addresses
          </h3>
          {user?.addresses && user.addresses.length > 0 ? (
            <div className="address-list">
              {user.addresses.map((addr) => (
                <div key={addr._id} className="address-item">
                  <div>
                    <strong>{addr.label}</strong>
                    <p>
                      {addr.street}, {addr.city}{' '}
                      {addr.state ? `, ${addr.state}` : ''} - {addr.zipCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => handleDeleteAddress(addr._id)}
                    aria-label="Delete address"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-text">No saved addresses yet.</p>
          )}

          <form className="sub-form" onSubmit={handleAddAddress}>
            <h4>
              <FiPlus /> Add New Address
            </h4>
            <div className="form-grid-2">
              <div className="form-group">
                <input
                  type="text"
                  value={newAddress.label}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, label: e.target.value })
                  }
                  placeholder="Label (Home, Work)"
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  required
                  value={newAddress.zipCode}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, zipCode: e.target.value })
                  }
                  placeholder="ZIP Code *"
                />
              </div>
            </div>
            <div className="form-group">
              <input
                type="text"
                required
                value={newAddress.street}
                onChange={(e) =>
                  setNewAddress({ ...newAddress, street: e.target.value })
                }
                placeholder="Street Address *"
              />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <input
                  type="text"
                  required
                  value={newAddress.city}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, city: e.target.value })
                  }
                  placeholder="City *"
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  value={newAddress.state}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, state: e.target.value })
                  }
                  placeholder="State"
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-outline btn-sm"
              disabled={addingAddr}
            >
              {addingAddr ? 'Adding...' : 'Add Address'}
            </button>
          </form>
        </div>
      </div>

      {/* Order History */}
      <div className="card-box section-sub">
        <h3>
          <FiPackage /> Order History ({orders.length})
        </h3>
        {loadingOrders ? (
          <p className="muted-text">Loading order history...</p>
        ) : orders.length === 0 ? (
          <div className="empty-inline">
            <p className="muted-text">You haven’t placed any orders yet.</p>
            <Link to="/restaurants" className="btn btn-primary btn-sm">
              Order Now
            </Link>
          </div>
        ) : (
          <div className="order-history-list">
            {orders.map((order) => {
              const canCancel = ['Order Placed', 'Order Accepted'].includes(
                order.orderStatus
              );
              return (
                <div key={order._id} className="order-history-card">
                  <div className="order-history-main">
                    <div>
                      <div className="order-id-row">
                        <code>#{order._id.slice(-8).toUpperCase()}</code>
                        <span
                          className={`order-badge badge-${order.orderStatus
                            .toLowerCase()
                            .replace(/\s+/g, '-')}`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <h4>{order.restaurantId?.name || 'Restaurant'}</h4>
                      <p className="muted-text">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.name}`)
                          .join(', ')}
                      </p>
                      <small className="muted-text">
                        {new Date(order.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <div className="order-history-right">
                      <strong className="order-amount">
                        ₹{order.totalAmount}
                      </strong>
                      <div className="order-actions-row">
                        <Link
                          to={`/orders/${order._id}`}
                          className="btn btn-primary btn-sm"
                        >
                          {order.orderStatus === 'Delivered'
                            ? 'Details / Review'
                            : 'Track Order'}
                        </Link>
                        {canCancel && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => handleCancelOrder(order._id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
