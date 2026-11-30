import {
  FiCheck,
  FiClipboard,
  FiCoffee,
  FiPackage,
  FiTruck,
  FiHome,
  FiXCircle,
} from 'react-icons/fi';

const STEPS = [
  { key: 'Order Placed', label: 'Order Placed', icon: FiClipboard },
  { key: 'Order Accepted', label: 'Order Accepted', icon: FiCheck },
  { key: 'Preparing', label: 'Preparing', icon: FiCoffee },
  { key: 'Ready for Pickup', label: 'Ready for Pickup', icon: FiPackage },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: FiTruck },
  { key: 'Delivered', label: 'Delivered', icon: FiHome },
];

const OrderProgressTracker = ({ status }) => {
  if (status === 'Cancelled' || status === 'Rejected') {
    return (
      <div className="tracker-terminated">
        <FiXCircle />
        <div>
          <strong>Order {status}</strong>
          <p>
            {status === 'Cancelled'
              ? 'This order was cancelled before preparation began.'
              : 'Unfortunately the restaurant could not accept this order.'}
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="progress-tracker">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isCompleted = index < currentIdx || status === 'Delivered';
        const isActive = index === currentIdx && status !== 'Delivered';

        return (
          <div
            key={step.key}
            className={`tracker-step ${isCompleted ? 'completed' : ''} ${
              isActive ? 'active' : ''
            }`}
          >
            <div className="tracker-node">
              <Icon />
            </div>
            <span className="tracker-label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default OrderProgressTracker;
