import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiCreditCard, FiDollarSign, FiMapPin } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const CheckoutPage = () => {
  const { user } = useAuth();
  const {
    items,
    restaurant,
    coupon,
    subtotal,
    deliveryFee,
    discount,
    totalAmount,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [selectedAddressId, setSelectedAddressId] = useState('custom');
  const [address, setAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerPhone((prev) => prev || user.phone || '');
      if (user.addresses && user.addresses.length > 0) {
        const def =
          user.addresses.find((a) => a.isDefault) || user.addresses[0];
        setSelectedAddressId(def._id);
        setAddress({
          label: def.label || 'Home',
          street: def.street,
          city: def.city,
          state: def.state || '',
          zipCode: def.zipCode,
        });
      }
    }
  }, [user]);

  useEffect(() => {
    api
      .get('/payments/config')
      .then((res) => setRazorpayEnabled(Boolean(res.data.data?.razorpayEnabled)))
      .catch(() => setRazorpayEnabled(false));
  }, []);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setAddress({
      label: addr.label || 'Home',
      street: addr.street,
      city: addr.city,
      state: addr.state || '',
      zipCode: addr.zipCode,
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      showToast('Please enter your name and phone number.', 'error');
      return;
    }
    if (!address.street.trim() || !address.city.trim() || !address.zipCode.trim()) {
      showToast('Please fill in your street, city, and ZIP code.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        restaurantId: restaurant._id,
        items: items.map((i) => ({
          foodItem: i._id,
          quantity: i.quantity,
        })),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: address,
        paymentMethod,
        couponCode: coupon?.code || '',
        specialInstructions: specialInstructions.trim(),
      };

      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data.data);
      clearCart();
      showToast('Order placed successfully!');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Failed to place order',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container section">
        <div className="confirmation-card">
          <div className="confirm-icon">
            <FiCheckCircle />
          </div>
          <h1>Order Confirmed!</h1>
          <p>
            Thank you, <strong>{placedOrder.customerName}</strong>. Your order
            from <strong>{placedOrder.restaurantId?.name}</strong> has been sent
            to the kitchen.
          </p>
          <div className="confirm-meta">
            <div>
              <span>Order ID</span>
              <code>#{placedOrder._id.slice(-8).toUpperCase()}</code>
            </div>
            <div>
              <span>Total Paid / Due</span>
              <strong>₹{placedOrder.totalAmount}</strong>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>{placedOrder.paymentMethod}</strong>
            </div>
          </div>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/orders/${placedOrder._id}`)}
            >
              Track Order Live
            </button>
            <Link to="/restaurants" className="btn btn-outline">
              Browse More Food
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="empty-card">
          <h2>Nothing to checkout</h2>
          <p>Add food items to your cart before proceeding to checkout.</p>
          <Link to="/restaurants" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Almost There</span>
          <h1>Checkout</h1>
          <p className="muted-text">
            Completing your order from <strong>{restaurant?.name}</strong>
          </p>
        </div>
      </div>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-forms">
          {/* Contact Details */}
          <div className="card-box">
            <h3>1. Contact Information</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="card-box">
            <h3>2. Delivery Address</h3>

            {user?.addresses && user.addresses.length > 0 && (
              <div className="saved-address-list">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    className={`saved-addr-card ${
                      selectedAddressId === addr._id ? 'selected' : ''
                    }`}
                    onClick={() => handleSelectSavedAddress(addr)}
                  >
                    <FiMapPin />
                    <div>
                      <strong>{addr.label}</strong>
                      <span>
                        {addr.street}, {addr.city} - {addr.zipCode}
                      </span>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  className={`saved-addr-card ${
                    selectedAddressId === 'custom' ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setSelectedAddressId('custom');
                    setAddress({
                      label: 'Other',
                      street: '',
                      city: '',
                      state: '',
                      zipCode: '',
                    });
                  }}
                >
                  <span>+ Use a different address</span>
                </button>
              </div>
            )}

            <div className="form-group">
              <label>Street Address / Apartment *</label>
              <input
                type="text"
                required
                value={address.street}
                onChange={(e) =>
                  setAddress({ ...address, street: e.target.value })
                }
                placeholder="House no., Street, Landmark"
              />
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) =>
                    setAddress({ ...address, state: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>ZIP / Postal Code *</label>
                <input
                  type="text"
                  required
                  value={address.zipCode}
                  onChange={(e) =>
                    setAddress({ ...address, zipCode: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label>Special Instructions for the Kitchen (Optional)</label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="E.g. Extra spicy, ring doorbell once, no cutlery..."
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-box">
            <h3>3. Payment Method</h3>
            <div className="payment-options">
              <label
                className={`payment-option ${
                  paymentMethod === 'COD' ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                />
                <FiDollarSign />
                <div>
                  <strong>Cash on Delivery (COD)</strong>
                  <span>Pay via cash or UPI when your order arrives</span>
                </div>
              </label>

              <label
                className={`payment-option ${
                  paymentMethod === 'Razorpay' ? 'selected' : ''
                } ${!razorpayEnabled ? 'option-muted' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Razorpay"
                  disabled={!razorpayEnabled}
                  checked={paymentMethod === 'Razorpay'}
                  onChange={() => setPaymentMethod('Razorpay')}
                />
                <FiCreditCard />
                <div>
                  <strong>Razorpay Online Payment</strong>
                  <span>
                    {razorpayEnabled
                      ? 'Cards, UPI, NetBanking & Wallets'
                      : 'Add RAZORPAY_KEY_ID in backend .env to enable online payments'}
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="card-box summary-box">
          <h3>Order Summary</h3>
          <div className="checkout-items">
            {items.map((item) => (
              <div key={item._id} className="checkout-item-row">
                <span>
                  {item.quantity} × {item.name}
                </span>
                <strong>₹{item.price * item.quantity}</strong>
              </div>
            ))}
          </div>

          <div className="bill-rows">
            <div>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div>
              <span>Delivery Fee</span>
              <span>₹{deliveryFee}</span>
            </div>
            {discount > 0 && (
              <div className="discount-row">
                <span>Coupon ({coupon?.code})</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="bill-total">
              <strong>Total Payable</strong>
              <strong>₹{totalAmount}</strong>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Placing Order...' : `Place Order • ₹${totalAmount}`}
          </button>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
