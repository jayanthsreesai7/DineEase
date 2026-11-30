import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiStar, FiWifi } from 'react-icons/fi';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import OrderProgressTracker from '../components/OrderProgressTracker';

const OrderTrackingPage = () => {
  const { id } = useParams();
  const { socket, connected } = useSocket();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  // Review state after delivery
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 15000);
    return () => clearInterval(interval);
  }, [fetchOrder]);

  useEffect(() => {
    if (!socket) return;
    const handleOrderUpdate = (updated) => {
      if (updated._id === id) {
        setOrder(updated);
        showToast(`Order status updated: ${updated.orderStatus}`, 'info');
      }
    };
    socket.on('order:updated', handleOrderUpdate);
    return () => socket.off('order:updated', handleOrderUpdate);
  }, [socket, id, showToast]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${id}/cancel`);
      setOrder(data.data);
      showToast('Order has been cancelled.');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Unable to cancel order',
        'error'
      );
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        restaurantId: order.restaurantId._id,
        orderId: order._id,
        rating,
        comment,
      });
      setReviewSubmitted(true);
      showToast('Thanks for reviewing your order!');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Could not submit review',
        'error'
      );
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Fetching live order status...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container section">
        <div className="empty-card">
          <h2>Order not found</h2>
          <Link to="/profile" className="btn btn-primary">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  const canCancel = ['Order Placed', 'Order Accepted'].includes(
    order.orderStatus
  );

  return (
    <div className="container section">
      <Link to="/profile" className="back-link">
        <FiArrowLeft /> Back to My Orders
      </Link>

      <div className="page-header">
        <div>
          <span className="section-eyebrow">
            Order #{order._id.slice(-8).toUpperCase()}
          </span>
          <h1>Live Order Tracking</h1>
          <p className="muted-text">
            From <strong>{order.restaurantId?.name}</strong> • Placed on{' '}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="tracking-header-actions">
          <span className={`live-pill ${connected ? 'online' : ''}`}>
            <FiWifi /> {connected ? 'Live Sync Active' : 'Auto-Refreshing'}
          </span>
          {canCancel && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              disabled={cancelling}
              onClick={handleCancelOrder}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* 6-step Progress Indicator */}
      <div className="card-box tracking-box">
        <OrderProgressTracker status={order.orderStatus} />
      </div>

      <div className="tracking-details-grid">
        <div className="card-box">
          <h3>Order Items</h3>
          <div className="checkout-items">
            {order.items.map((item, idx) => (
              <div key={idx} className="checkout-item-row">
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
              <span>₹{order.subtotal}</span>
            </div>
            <div>
              <span>Delivery Fee</span>
              <span>₹{order.deliveryFee}</span>
            </div>
            {order.discount > 0 && (
              <div className="discount-row">
                <span>Discount ({order.couponCode})</span>
                <span>-₹{order.discount}</span>
              </div>
            )}
            <div className="bill-total">
              <strong>Total Amount</strong>
              <strong>₹{order.totalAmount}</strong>
            </div>
          </div>
        </div>

        <div className="card-box">
          <h3>Delivery &amp; Payment Details</h3>
          <div className="info-list">
            <div>
              <span>Recipient</span>
              <strong>
                {order.customerName} ({order.customerPhone})
              </strong>
            </div>
            <div>
              <span>Delivery Address</span>
              <strong>
                {order.deliveryAddress?.street}, {order.deliveryAddress?.city}{' '}
                {order.deliveryAddress?.state} - {order.deliveryAddress?.zipCode}
              </strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>
                {order.paymentMethod} ({order.paymentStatus})
              </strong>
            </div>
            {order.specialInstructions && (
              <div>
                <span>Kitchen Note</span>
                <strong>{order.specialInstructions}</strong>
              </div>
            )}
          </div>

          {order.orderStatus === 'Delivered' && !reviewSubmitted && (
            <form className="order-review-form" onSubmit={handleReviewSubmit}>
              <h4>
                <FiStar /> Rate Your Meal
              </h4>
              <div className="form-group">
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                >
                  <option value={5}>5 ★ — Loved it</option>
                  <option value={4}>4 ★ — Great</option>
                  <option value={3}>3 ★ — Good</option>
                  <option value={2}>2 ★ — Okay</option>
                  <option value={1}>1 ★ — Poor</option>
                </select>
              </div>
              <div className="form-group">
                <textarea
                  rows={2}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share feedback on food quality and delivery..."
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Submit Review
              </button>
            </form>
          )}

          {reviewSubmitted && (
            <p className="success-note">Thank you for submitting your review!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
