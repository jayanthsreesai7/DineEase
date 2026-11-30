import { useEffect, useState, useCallback } from 'react';
import {
  FiCheck,
  FiClock,
  FiCoffee,
  FiPackage,
  FiRefreshCw,
  FiTruck,
  FiWifi,
} from 'react-icons/fi';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';

const KitchenDashboardPage = () => {
  const { socket, connected } = useSocket();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchKitchenOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data.data || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch kitchen orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKitchenOrders();
    // Reliable periodic refresh every 15 seconds alongside Socket.IO
    const interval = setInterval(fetchKitchenOrders, 15000);
    return () => clearInterval(interval);
  }, [fetchKitchenOrders]);

  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (newOrder) => {
      setOrders((prev) => {
        if (prev.some((o) => o._id === newOrder._id)) return prev;
        return [newOrder, ...prev];
      });
      showToast(
        `New kitchen order #${newOrder._id.slice(-6).toUpperCase()} received!`,
        'info'
      );
    };

    const handleUpdatedOrder = (updated) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:updated', handleUpdatedOrder);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:updated', handleUpdatedOrder);
    };
  }, [socket, showToast]);

  const updateStatus = async (orderId, nextStatus) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.data : o))
      );
      showToast(`Order moved to ${nextStatus}`);
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Could not update status',
        'error'
      );
    }
  };

  // Organize active kitchen tickets into 3 columns
  const newOrders = orders.filter((o) => o.orderStatus === 'Order Placed');
  const preparingOrders = orders.filter((o) =>
    ['Order Accepted', 'Preparing'].includes(o.orderStatus)
  );
  const readyOrders = orders.filter(
    (o) => o.orderStatus === 'Ready for Pickup'
  );

  const renderTicket = (order) => (
    <div key={order._id} className="kitchen-ticket">
      <div className="ticket-header">
        <div>
          <code>#{order._id.slice(-6).toUpperCase()}</code>
          <strong>{order.restaurantId?.name}</strong>
        </div>
        <span className="ticket-time">
          <FiClock />{' '}
          {new Date(order.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      <div className="ticket-customer">
        Customer: <strong>{order.customerName}</strong>
      </div>

      <ul className="ticket-items">
        {order.items.map((item, idx) => (
          <li key={idx}>
            <span className="ticket-qty">{item.quantity}×</span>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>

      {order.specialInstructions && (
        <div className="ticket-note">
          <strong>Note:</strong> {order.specialInstructions}
        </div>
      )}

      <div className="ticket-actions">
        {order.orderStatus === 'Order Placed' && (
          <>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => updateStatus(order._id, 'Order Accepted')}
            >
              <FiCheck /> Accept Order
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-xs"
              onClick={() => updateStatus(order._id, 'Rejected')}
            >
              Reject
            </button>
          </>
        )}

        {order.orderStatus === 'Order Accepted' && (
          <button
            type="button"
            className="btn btn-primary btn-sm btn-block"
            onClick={() => updateStatus(order._id, 'Preparing')}
          >
            <FiCoffee /> Start Preparing
          </button>
        )}

        {order.orderStatus === 'Preparing' && (
          <button
            type="button"
            className="btn btn-success btn-sm btn-block"
            onClick={() => updateStatus(order._id, 'Ready for Pickup')}
          >
            <FiPackage /> Mark as Ready
          </button>
        )}

        {order.orderStatus === 'Ready for Pickup' && (
          <button
            type="button"
            className="btn btn-outline btn-sm btn-block"
            onClick={() => updateStatus(order._id, 'Out for Delivery')}
          >
            <FiTruck /> Dispatch Out for Delivery
          </button>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Connecting to Kitchen Display...</p>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Kitchen Display System</span>
          <h1>Live Kitchen Queue</h1>
          <p className="muted-text">
            Last synced at {lastUpdated.toLocaleTimeString()}
          </p>
        </div>

        <div className="tracking-header-actions">
          <span className={`live-pill ${connected ? 'online' : ''}`}>
            <FiWifi /> {connected ? 'Socket.IO Live' : '15s Auto-Refresh'}
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={fetchKitchenOrders}
          >
            <FiRefreshCw /> Refresh
          </button>
        </div>
      </div>

      <div className="kitchen-board">
        {/* Column 1: New Orders */}
        <div className="kitchen-col">
          <div className="kitchen-col-header col-new">
            <h3>New Orders</h3>
            <span className="col-count">{newOrders.length}</span>
          </div>
          <div className="kitchen-col-body">
            {newOrders.length === 0 ? (
              <p className="col-empty">No new incoming orders.</p>
            ) : (
              newOrders.map(renderTicket)
            )}
          </div>
        </div>

        {/* Column 2: Preparing */}
        <div className="kitchen-col">
          <div className="kitchen-col-header col-prep">
            <h3>Preparing</h3>
            <span className="col-count">{preparingOrders.length}</span>
          </div>
          <div className="kitchen-col-body">
            {preparingOrders.length === 0 ? (
              <p className="col-empty">No orders currently on the stove.</p>
            ) : (
              preparingOrders.map(renderTicket)
            )}
          </div>
        </div>

        {/* Column 3: Ready */}
        <div className="kitchen-col">
          <div className="kitchen-col-header col-ready">
            <h3>Ready</h3>
            <span className="col-count">{readyOrders.length}</span>
          </div>
          <div className="kitchen-col-body">
            {readyOrders.length === 0 ? (
              <p className="col-empty">No orders awaiting pickup.</p>
            ) : (
              readyOrders.map(renderTicket)
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KitchenDashboardPage;
