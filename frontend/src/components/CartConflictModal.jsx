import { FiAlertTriangle } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const CartConflictModal = () => {
  const {
    restaurantConflict,
    restaurant,
    confirmReplaceCart,
    cancelReplaceCart,
  } = useCart();
  const { showToast } = useToast();

  if (!restaurantConflict) return null;

  const handleConfirm = () => {
    confirmReplaceCart();
    showToast(
      `Started a new cart from ${restaurantConflict.restaurantInfo.name}`
    );
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-icon-warn">
          <FiAlertTriangle />
        </div>
        <h3>Replace items already in cart?</h3>
        <p>
          Your cart currently contains items from{' '}
          <strong>{restaurant?.name}</strong>. DineEase orders from one
          restaurant at a time so food arrives hot and together.
        </p>
        <p>
          Do you want to clear your current cart and add{' '}
          <strong>{restaurantConflict.foodItem.name}</strong> from{' '}
          <strong>{restaurantConflict.restaurantInfo.name}</strong>?
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={cancelReplaceCart}
          >
            Keep Current Cart
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirm}
          >
            Yes, Start Fresh
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartConflictModal;
