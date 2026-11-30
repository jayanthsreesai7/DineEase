import { Link } from 'react-router-dom';
import { FiClock, FiStar, FiTruck } from 'react-icons/fi';
import { resolveImageUrl } from '../services/api';

const RestaurantCard = ({ restaurant }) => {
  return (
    <Link to={`/restaurants/${restaurant._id}`} className="restaurant-card">
      <div className="restaurant-card-media">
        <img
          src={resolveImageUrl(restaurant.image)}
          alt={restaurant.name}
          loading="lazy"
        />
        <span
          className={`status-pill ${
            restaurant.isOpen ? 'status-open' : 'status-closed'
          }`}
        >
          {restaurant.isOpen ? 'Open Now' : 'Closed'}
        </span>
        {restaurant.isFeatured && (
          <span className="featured-pill">Featured</span>
        )}
      </div>

      <div className="restaurant-card-body">
        <div className="restaurant-card-header">
          <h3>{restaurant.name}</h3>
          <span className="rating-badge">
            <FiStar /> {Number(restaurant.rating || 4.5).toFixed(1)}
          </span>
        </div>
        <p className="cuisine-text">{restaurant.cuisine}</p>
        <p className="restaurant-desc">{restaurant.description}</p>
        <div className="restaurant-meta">
          <span>
            <FiClock /> {restaurant.deliveryTime || '30-40 mins'}
          </span>
          <span>
            <FiTruck /> ₹{restaurant.deliveryFee ?? 35} delivery
          </span>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
