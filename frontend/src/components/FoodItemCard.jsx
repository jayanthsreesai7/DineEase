import { FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { resolveImageUrl } from '../services/api';

const FoodItemCard = ({ item, restaurantInfo }) => {
  const { items, addToCart, updateQuantity } = useCart();
  const { showToast } = useToast();

  const cartItem = items.find((c) => c._id === item._id);
  const restaurantOpen =
    restaurantInfo?.isOpen !== undefined
      ? restaurantInfo.isOpen
      : item.restaurantId?.isOpen ?? true;

  const canOrder = item.isAvailable && restaurantOpen;

  const handleAdd = () => {
    const res = addToCart(item, restaurantInfo || item.restaurantId);
    if (!res.conflict) {
      showToast(`Added ${item.name} to your cart`);
    }
  };

  return (
    <div className={`food-card ${!item.isAvailable ? 'food-unavailable' : ''}`}>
      <div className="food-card-media">
        <img
          src={resolveImageUrl(item.image)}
          alt={item.name}
          loading="lazy"
        />
        <span
          className={`veg-badge ${item.isVegetarian ? 'veg' : 'non-veg'}`}
          title={item.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          <span className="veg-dot" />
        </span>
        {!item.isAvailable && (
          <div className="unavailable-overlay">Currently Unavailable</div>
        )}
      </div>

      <div className="food-card-body">
        <div className="food-card-top">
          <span className="category-chip">{item.category}</span>
          {item.isPopular && <span className="popular-chip">Bestseller</span>}
        </div>
        <h4>{item.name}</h4>
        {item.restaurantId?.name && !restaurantInfo && (
          <p className="food-restaurant-name">by {item.restaurantId.name}</p>
        )}
        <p className="food-desc">{item.description}</p>

        <div className="food-card-footer">
          <span className="food-price">₹{item.price}</span>

          {!canOrder ? (
            <button type="button" className="btn btn-disabled btn-sm" disabled>
              {!item.isAvailable ? 'Unavailable' : 'Closed'}
            </button>
          ) : cartItem ? (
            <div className="qty-control">
              <button
                type="button"
                onClick={() => updateQuantity(item._id, cartItem.quantity - 1)}
                aria-label="Decrease quantity"
              >
                <FiMinus />
              </button>
              <span>{cartItem.quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(item._id, cartItem.quantity + 1)}
                aria-label="Increase quantity"
              >
                <FiPlus />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleAdd}
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodItemCard;
