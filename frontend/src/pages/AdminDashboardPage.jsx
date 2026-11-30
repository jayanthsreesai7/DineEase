import { useEffect, useState, useCallback } from 'react';
import {
  FiBarChart2,
  FiCheckSquare,
  FiCoffee,
  FiDollarSign,
  FiEdit2,
  FiEye,
  FiHome,
  FiPackage,
  FiPlus,
  FiRefreshCw,
  FiTag,
  FiTrash2,
  FiUsers,
} from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import SalesChart from '../components/SalesChart';
import ImageUploadInput from '../components/ImageUploadInput';

const FOOD_CATEGORIES = [
  'Starters',
  'Main Course',
  'Biryani',
  'Desserts',
  'Beverages',
];

const ORDER_STATUSES = [
  'All',
  'Order Placed',
  'Order Accepted',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Rejected',
  'Cancelled',
];

const AdminDashboardPage = () => {
  const { showToast } = useToast();
  const { socket } = useSocket();

  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Order filters
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderDateFilter, setOrderDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Restaurant Form
  const [editingRestId, setEditingRestId] = useState(null);
  const [restForm, setRestForm] = useState({
    name: '',
    description: '',
    image: '',
    cuisine: '',
    address: '',
    deliveryTime: '30-40 mins',
    deliveryFee: 35,
    isOpen: true,
    isFeatured: false,
  });

  // Food Form
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: 'Main Course',
    restaurantId: '',
    isVegetarian: true,
    isAvailable: true,
    isPopular: false,
  });

  // Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minimumOrderAmount: 0,
    maxDiscount: 0,
    expiryDate: '',
    isActive: true,
  });

  const loadAllData = useCallback(async () => {
    try {
      const orderParams = new URLSearchParams();
      if (orderStatusFilter !== 'All') {
        orderParams.append('status', orderStatusFilter);
      }
      if (orderDateFilter) {
        orderParams.append('date', orderDateFilter);
      }

      const [statsRes, restRes, foodRes, ordRes, coupRes] = await Promise.all([
        api.get('/orders/analytics/summary'),
        api.get('/restaurants'),
        api.get('/food'),
        api.get(`/orders?${orderParams.toString()}`),
        api.get('/coupons?all=true'),
      ]);

      setAnalytics(statsRes.data.data);
      const restList = restRes.data.data || [];
      setRestaurants(restList);
      setFoods(foodRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setCoupons(coupRes.data.data || []);

      if (restList.length > 0 && !foodForm.restaurantId) {
        setFoodForm((prev) => ({ ...prev, restaurantId: restList[0]._id }));
      }
    } catch (error) {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [orderStatusFilter, orderDateFilter, showToast]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  useEffect(() => {
    if (!socket) return;
    const onOrderEvent = () => {
      loadAllData();
    };
    socket.on('order:new', onOrderEvent);
    socket.on('order:updated', onOrderEvent);
    return () => {
      socket.off('order:new', onOrderEvent);
      socket.off('order:updated', onOrderEvent);
    };
  }, [socket, loadAllData]);

  // --- Restaurant CRUD ---
  const resetRestForm = () => {
    setEditingRestId(null);
    setRestForm({
      name: '',
      description: '',
      image: '',
      cuisine: '',
      address: '',
      deliveryTime: '30-40 mins',
      deliveryFee: 35,
      isOpen: true,
      isFeatured: false,
    });
  };

  const handleSaveRestaurant = async (e) => {
    e.preventDefault();
    try {
      if (editingRestId) {
        await api.put(`/restaurants/${editingRestId}`, restForm);
        showToast('Restaurant updated!');
      } else {
        await api.post('/restaurants', restForm);
        showToast('Restaurant created!');
      }
      resetRestForm();
      loadAllData();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Error saving restaurant',
        'error'
      );
    }
  };

  const handleToggleRestaurantOpen = async (rest) => {
    try {
      await api.put(`/restaurants/${rest._id}`, { isOpen: !rest.isOpen });
      showToast(`${rest.name} marked as ${!rest.isOpen ? 'Open' : 'Closed'}`);
      loadAllData();
    } catch {
      showToast('Failed to toggle availability', 'error');
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm('Delete this restaurant and all of its food items?')) {
      return;
    }
    try {
      await api.delete(`/restaurants/${id}`);
      showToast('Restaurant deleted');
      loadAllData();
    } catch {
      showToast('Failed to delete restaurant', 'error');
    }
  };

  // --- Food CRUD ---
  const resetFoodForm = () => {
    setEditingFoodId(null);
    setFoodForm({
      name: '',
      description: '',
      price: '',
      image: '',
      category: 'Main Course',
      restaurantId: restaurants[0]?._id || '',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
    });
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    try {
      if (editingFoodId) {
        await api.put(`/food/${editingFoodId}`, foodForm);
        showToast('Food item updated!');
      } else {
        await api.post('/food', foodForm);
        showToast('Food item added to menu!');
      }
      resetFoodForm();
      loadAllData();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Error saving food item',
        'error'
      );
    }
  };

  const handleToggleFoodAvailability = async (food) => {
    try {
      await api.put(`/food/${food._id}`, { isAvailable: !food.isAvailable });
      showToast(
        `${food.name} marked ${!food.isAvailable ? 'Available' : 'Unavailable'}`
      );
      loadAllData();
    } catch {
      showToast('Failed to update food status', 'error');
    }
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    try {
      await api.delete(`/food/${id}`);
      showToast('Food item deleted');
      loadAllData();
    } catch {
      showToast('Failed to delete food item', 'error');
    }
  };

  // --- Order Status ---
  const handleUpdateOrderStatus = async (orderId, orderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      showToast(`Order updated to ${orderStatus}`);
      loadAllData();
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, orderStatus }));
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Could not update order',
        'error'
      );
    }
  };

  // --- Coupons ---
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', couponForm);
      showToast('Coupon created!');
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: '',
        minimumOrderAmount: 0,
        maxDiscount: 0,
        expiryDate: '',
        isActive: true,
      });
      loadAllData();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Failed to create coupon',
        'error'
      );
    }
  };

  const handleToggleCoupon = async (c) => {
    try {
      await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
      showToast(`Coupon ${c.code} ${!c.isActive ? 'enabled' : 'disabled'}`);
      loadAllData();
    } catch {
      showToast('Could not update coupon', 'error');
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      showToast('Coupon deleted');
      loadAllData();
    } catch {
      showToast('Could not delete coupon', 'error');
    }
  };

  if (loading && !analytics) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Management Portal</span>
          <h1>Restaurant Admin Dashboard</h1>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={loadAllData}
        >
          <FiRefreshCw /> Refresh Data
        </button>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="admin-tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FiBarChart2 /> Overview
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <FiPackage /> Orders ({orders.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'restaurants' ? 'active' : ''}`}
          onClick={() => setActiveTab('restaurants')}
        >
          <FiHome /> Restaurants ({restaurants.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'food' ? 'active' : ''}`}
          onClick={() => setActiveTab('food')}
        >
          <FiCoffee /> Food Menu ({foods.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'coupons' ? 'active' : ''}`}
          onClick={() => setActiveTab('coupons')}
        >
          <FiTag /> Coupons ({coupons.length})
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && analytics && (
        <div className="admin-section">
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon kpi-orange">
                <FiDollarSign />
              </div>
              <div>
                <span>Total Revenue</span>
                <strong>₹{analytics.totalRevenue.toLocaleString()}</strong>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-blue">
                <FiPackage />
              </div>
              <div>
                <span>Total Orders</span>
                <strong>{analytics.totalOrders}</strong>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-amber">
                <FiRefreshCw />
              </div>
              <div>
                <span>Pending Orders</span>
                <strong>{analytics.pendingOrders}</strong>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-green">
                <FiCheckSquare />
              </div>
              <div>
                <span>Completed Orders</span>
                <strong>{analytics.completedOrders}</strong>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-purple">
                <FiCoffee />
              </div>
              <div>
                <span>Total Food Items</span>
                <strong>{analytics.totalFoodItems}</strong>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-teal">
                <FiUsers />
              </div>
              <div>
                <span>Total Customers</span>
                <strong>{analytics.totalCustomers}</strong>
              </div>
            </div>
          </div>

          <div className="overview-grid">
            <div className="card-box">
              <h3>7-Day Sales Overview</h3>
              <SalesChart dailySales={analytics.dailySales} />
            </div>

            <div className="card-box">
              <h3>Recent Orders</h3>
              {analytics.recentOrders.length === 0 ? (
                <p className="muted-text">No orders placed yet.</p>
              ) : (
                <div className="recent-orders-list">
                  {analytics.recentOrders.map((ord) => (
                    <div key={ord._id} className="recent-order-row">
                      <div>
                        <strong>#{ord._id.slice(-6).toUpperCase()}</strong>
                        <span>
                          {ord.customerName} • {ord.restaurantId?.name}
                        </span>
                      </div>
                      <div className="recent-order-right">
                        <strong>₹{ord.totalAmount}</strong>
                        <span
                          className={`order-badge badge-${ord.orderStatus
                            .toLowerCase()
                            .replace(/\s+/g, '-')}`}
                        >
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="admin-section">
          <div className="filter-panel">
            <div className="filter-controls">
              <div className="filter-item">
                <label>Status:</label>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-item">
                <label>Date:</label>
                <input
                  type="date"
                  value={orderDateFilter}
                  onChange={(e) => setOrderDateFilter(e.target.value)}
                />
              </div>
              {orderDateFilter && (
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => setOrderDateFilter('')}
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>

          <div className="table-wrap card-box">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td>
                      <code>#{ord._id.slice(-6).toUpperCase()}</code>
                    </td>
                    <td>
                      <strong>{ord.customerName}</strong>
                      <div className="sub-cell">{ord.customerPhone}</div>
                    </td>
                    <td>{ord.restaurantId?.name}</td>
                    <td>
                      <strong>₹{ord.totalAmount}</strong>
                      <div className="sub-cell">{ord.paymentMethod}</div>
                    </td>
                    <td>
                      <span
                        className={`order-badge badge-${ord.orderStatus
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td>
                      <div className="inline-actions">
                        {ord.orderStatus === 'Order Placed' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-xs"
                              onClick={() =>
                                handleUpdateOrderStatus(
                                  ord._id,
                                  'Order Accepted'
                                )
                              }
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-xs"
                              onClick={() =>
                                handleUpdateOrderStatus(ord._id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            handleUpdateOrderStatus(ord._id, e.target.value)
                          }
                        >
                          {ORDER_STATUSES.filter((s) => s !== 'All').map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-xs"
                        onClick={() => setSelectedOrder(ord)}
                      >
                        <FiEye /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedOrder && (
            <div className="modal-backdrop" role="dialog">
              <div className="modal-card modal-wide">
                <h3>
                  Order #{selectedOrder._id.slice(-8).toUpperCase()} Details
                </h3>
                <p>
                  <strong>Customer:</strong> {selectedOrder.customerName} (
                  {selectedOrder.customerPhone}) —{' '}
                  {selectedOrder.customerId?.email}
                </p>
                <p>
                  <strong>Address:</strong>{' '}
                  {selectedOrder.deliveryAddress?.street},{' '}
                  {selectedOrder.deliveryAddress?.city} -{' '}
                  {selectedOrder.deliveryAddress?.zipCode}
                </p>
                {selectedOrder.specialInstructions && (
                  <p>
                    <strong>Instructions:</strong>{' '}
                    {selectedOrder.specialInstructions}
                  </p>
                )}
                <div className="checkout-items">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="checkout-item-row">
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <strong>₹{item.price * item.quantity}</strong>
                    </div>
                  ))}
                </div>
                <p>
                  <strong>Total:</strong> ₹{selectedOrder.totalAmount} (
                  {selectedOrder.paymentMethod} • {selectedOrder.paymentStatus})
                </p>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RESTAURANTS TAB */}
      {activeTab === 'restaurants' && (
        <div className="admin-two-col">
          <div className="card-box">
            <h3>
              {editingRestId ? 'Edit Restaurant' : 'Add New Restaurant'}
            </h3>
            <form onSubmit={handleSaveRestaurant}>
              <div className="form-group">
                <label>Restaurant Name *</label>
                <input
                  type="text"
                  required
                  value={restForm.name}
                  onChange={(e) =>
                    setRestForm({ ...restForm, name: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Cuisine *</label>
                <input
                  type="text"
                  required
                  value={restForm.cuisine}
                  onChange={(e) =>
                    setRestForm({ ...restForm, cuisine: e.target.value })
                  }
                  placeholder="e.g. North Indian, Biryani"
                />
              </div>
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  required
                  value={restForm.address}
                  onChange={(e) =>
                    setRestForm({ ...restForm, address: e.target.value })
                  }
                />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Delivery Time</label>
                  <input
                    type="text"
                    value={restForm.deliveryTime}
                    onChange={(e) =>
                      setRestForm({ ...restForm, deliveryTime: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Delivery Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={restForm.deliveryFee}
                    onChange={(e) =>
                      setRestForm({ ...restForm, deliveryFee: e.target.value })
                    }
                  />
                </div>
              </div>
              <ImageUploadInput
                label="Restaurant Image"
                value={restForm.image}
                onChange={(url) => setRestForm({ ...restForm, image: url })}
              />
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows={3}
                  required
                  value={restForm.description}
                  onChange={(e) =>
                    setRestForm({ ...restForm, description: e.target.value })
                  }
                />
              </div>
              <div className="checkbox-row">
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={restForm.isOpen}
                    onChange={(e) =>
                      setRestForm({ ...restForm, isOpen: e.target.checked })
                    }
                  />
                  <span>Open for Orders</span>
                </label>
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={restForm.isFeatured}
                    onChange={(e) =>
                      setRestForm({ ...restForm, isFeatured: e.target.checked })
                    }
                  />
                  <span>Featured</span>
                </label>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  <FiPlus />{' '}
                  {editingRestId ? 'Update Restaurant' : 'Create Restaurant'}
                </button>
                {editingRestId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetRestForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-list-stack">
            {restaurants.map((rest) => (
              <div key={rest._id} className="admin-item-card">
                <img src={resolveImageUrl(rest.image)} alt={rest.name} />
                <div className="admin-item-info">
                  <div className="admin-item-title">
                    <h4>{rest.name}</h4>
                    <span
                      className={`status-pill ${
                        rest.isOpen ? 'status-open' : 'status-closed'
                      }`}
                    >
                      {rest.isOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  <p>{rest.cuisine}</p>
                  <small className="muted-text">{rest.address}</small>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => handleToggleRestaurantOpen(rest)}
                  >
                    {rest.isOpen ? 'Close' : 'Open'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setEditingRestId(rest._id);
                      setRestForm({
                        name: rest.name,
                        description: rest.description,
                        image: rest.image,
                        cuisine: rest.cuisine,
                        address: rest.address,
                        deliveryTime: rest.deliveryTime,
                        deliveryFee: rest.deliveryFee,
                        isOpen: rest.isOpen,
                        isFeatured: rest.isFeatured,
                      });
                    }}
                    aria-label="Edit restaurant"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => handleDeleteRestaurant(rest._id)}
                    aria-label="Delete restaurant"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOD MENU TAB */}
      {activeTab === 'food' && (
        <div className="admin-two-col">
          <div className="card-box">
            <h3>{editingFoodId ? 'Edit Food Item' : 'Add New Food Item'}</h3>
            <form onSubmit={handleSaveFood}>
              <div className="form-group">
                <label>Restaurant *</label>
                <select
                  required
                  value={foodForm.restaurantId}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, restaurantId: e.target.value })
                  }
                >
                  <option value="">Select restaurant</option>
                  {restaurants.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Dish Name *</label>
                <input
                  type="text"
                  required
                  value={foodForm.name}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, name: e.target.value })
                  }
                />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={foodForm.category}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, category: e.target.value })
                    }
                  >
                    {FOOD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={foodForm.price}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, price: e.target.value })
                    }
                  />
                </div>
              </div>
              <ImageUploadInput
                label="Dish Image"
                value={foodForm.image}
                onChange={(url) => setFoodForm({ ...foodForm, image: url })}
              />
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows={3}
                  required
                  value={foodForm.description}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, description: e.target.value })
                  }
                />
              </div>
              <div className="checkbox-row">
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={foodForm.isVegetarian}
                    onChange={(e) =>
                      setFoodForm({
                        ...foodForm,
                        isVegetarian: e.target.checked,
                      })
                    }
                  />
                  <span>Vegetarian</span>
                </label>
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={foodForm.isAvailable}
                    onChange={(e) =>
                      setFoodForm({
                        ...foodForm,
                        isAvailable: e.target.checked,
                      })
                    }
                  />
                  <span>Available</span>
                </label>
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={foodForm.isPopular}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, isPopular: e.target.checked })
                    }
                  />
                  <span>Popular</span>
                </label>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  <FiPlus /> {editingFoodId ? 'Update Dish' : 'Add Dish'}
                </button>
                {editingFoodId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={resetFoodForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-list-stack">
            {foods.map((food) => (
              <div key={food._id} className="admin-item-card">
                <img src={resolveImageUrl(food.image)} alt={food.name} />
                <div className="admin-item-info">
                  <div className="admin-item-title">
                    <h4>{food.name}</h4>
                    <strong>₹{food.price}</strong>
                  </div>
                  <p>
                    {food.category} • {food.restaurantId?.name} •{' '}
                    {food.isVegetarian ? 'Veg' : 'Non-Veg'}
                  </p>
                  <span
                    className={`status-pill ${
                      food.isAvailable ? 'status-open' : 'status-closed'
                    }`}
                  >
                    {food.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => handleToggleFoodAvailability(food)}
                  >
                    {food.isAvailable ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setEditingFoodId(food._id);
                      setFoodForm({
                        name: food.name,
                        description: food.description,
                        price: food.price,
                        image: food.image,
                        category: food.category,
                        restaurantId:
                          food.restaurantId?._id || food.restaurantId,
                        isVegetarian: food.isVegetarian,
                        isAvailable: food.isAvailable,
                        isPopular: food.isPopular,
                      });
                    }}
                    aria-label="Edit food item"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => handleDeleteFood(food._id)}
                    aria-label="Delete food item"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {activeTab === 'coupons' && (
        <div className="admin-two-col">
          <div className="card-box">
            <h3>Create Discount Coupon</h3>
            <form onSubmit={handleCreateCoupon}>
              <div className="form-group">
                <label>Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="e.g. SAVE25"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={couponForm.description}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="25% off on weekend orders"
                />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Discount Type *</label>
                  <select
                    value={couponForm.discountType}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        discountType: e.target.value,
                      })
                    }
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Discount Value *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={couponForm.discountValue}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        discountValue: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Minimum Order (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.minimumOrderAmount}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        minimumOrderAmount: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={couponForm.expiryDate}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        expiryDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                <FiPlus /> Create Coupon
              </button>
            </form>
          </div>

          <div className="admin-list-stack">
            {coupons.map((c) => (
              <div key={c._id} className="admin-item-card">
                <div className="admin-item-info">
                  <div className="admin-item-title">
                    <code className="coupon-pill">{c.code}</code>
                    <span
                      className={`status-pill ${
                        c.isActive ? 'status-open' : 'status-closed'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p>
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}% off`
                      : `₹${c.discountValue} off`}{' '}
                    • Min order ₹{c.minimumOrderAmount}
                  </p>
                  <small className="muted-text">
                    Expires: {new Date(c.expiryDate).toLocaleDateString()}
                  </small>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => handleToggleCoupon(c)}
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => handleDeleteCoupon(c._id)}
                    aria-label="Delete coupon"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
