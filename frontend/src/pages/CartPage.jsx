import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiTag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { resolveImageUrl } from '../services/api';

const CartPage = () => {
  const {
    items,
    restaurant,
    coupon,
    subtotal,
    deliveryFee,
    discount,
    totalAmount,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    api
      .get('/coupons')
      .then((res) => setAvailableCoupons(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async (codeToApply) => {
    const code = (codeToApply || couponInput).trim();
    if (!code) return;
    setApplying(true);
    try {
      const applied = await applyCoupon(code);
      setCouponInput('');
      showToast(`Coupon ${applied.code} applied! Saved ₹${applied.discount}`);
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Invalid coupon code',
        'error'
      );
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="empty-card">
          <h2>Your Cart is Empty</h2>
          <p>
            Looks like you haven’t added any delicious dishes yet. Explore our
            featured restaurants to get started.
          </p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Your Order</span>
          <h1>Shopping Cart</h1>
          {restaurant && (
            <p className="muted-text">
              Ordering from{' '}
              <Link to={`/restaurants/${restaurant._id}`}>
                <strong>{restaurant.name}</strong>
              </Link>
            </p>
          )}
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        {/* Cart Items */}
        <div className="cart-items-list">
          {items.map((item) => (
            <div key={item._id} className="cart-item-card">
              <img src={resolveImageUrl(item.image)} alt={item.name} />
              <div className="cart-item-info">
                <div className="cart-item-title">
                  <span
                    className={`veg-badge inline ${
                      item.isVegetarian ? 'veg' : 'non-veg'
                    }`}
                  >
                    <span className="veg-dot" />
                  </span>
                  <h4>{item.name}</h4>
                </div>
                <span className="cart-unit-price">₹{item.price} each</span>
              </div>

              <div className="qty-control">
                <button
                  type="button"
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                  aria-label="Decrease quantity"
                >
                  <FiMinus />
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  aria-label="Increase quantity"
                >
                  <FiPlus />
                </button>
              </div>

              <div className="cart-item-total">
                <strong>₹{item.price * item.quantity}</strong>
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => removeFromCart(item._id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Coupons */}
        <aside className="card-box summary-box">
          <h3>Bill Summary</h3>

          <div className="coupon-box">
            <label>Have a discount coupon?</label>
            <div className="coupon-input-row">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. WELCOME20)"
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={applying}
                onClick={() => handleApplyCoupon()}
              >
                {applying ? '...' : 'Apply'}
              </button>
            </div>

            {coupon && (
              <div className="applied-coupon">
                <span>
                  <FiTag /> <strong>{coupon.code}</strong> applied (-₹{discount})
                </span>
                <button type="button" onClick={removeCoupon}>
                  Remove
                </button>
              </div>
            )}

            {availableCoupons.length > 0 && !coupon && (
              <div className="available-coupons">
                <span>Available offers:</span>
                <div className="coupon-chips">
                  {availableCoupons.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      className="coupon-chip-btn"
                      onClick={() => handleApplyCoupon(c.code)}
                      title={c.description}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bill-rows">
            <div>
              <span>Item Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div>
              <span>Delivery Fee</span>
              <span>₹{deliveryFee}</span>
            </div>
            {discount > 0 && (
              <div className="discount-row">
                <span>Coupon Discount</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="bill-total">
              <strong>Total Amount</strong>
              <strong>₹{totalAmount}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <FiArrowRight />
          </button>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
