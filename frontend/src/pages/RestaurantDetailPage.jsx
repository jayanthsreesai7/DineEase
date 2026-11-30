import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiClock,
  FiMapPin,
  FiSearch,
  FiStar,
  FiTruck,
} from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import FoodItemCard from '../components/FoodItemCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  'All',
  'Starters',
  'Main Course',
  'Biryani',
  'Desserts',
  'Beverages',
];

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadRestaurant = async () => {
    try {
      const [restRes, revRes] = await Promise.all([
        api.get(`/restaurants/${id}`),
        api.get(`/reviews/${id}`),
      ]);
      const data = restRes.data.data;
      setRestaurant(data);
      setMenu(data.menu || []);
      setReviews(revRes.data.data || []);
    } catch (error) {
      console.error('Failed to load restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurant();
  }, [id]);

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (vegOnly && !item.isVegetarian) return false;
      if (
        searchTerm.trim() &&
        !item.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) &&
        !item.description.toLowerCase().includes(searchTerm.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [menu, category, vegOnly, searchTerm]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        restaurantId: id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      showToast('Thank you! Your review has been published.');
      loadRestaurant();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Could not submit review',
        'error'
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Loading menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container section">
        <div className="empty-card">
          <h2>Restaurant not found</h2>
          <Link to="/restaurants" className="btn btn-primary">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="restaurant-detail-page">
      {/* Restaurant Hero Banner */}
      <section className="restaurant-banner">
        <div className="container">
          <Link to="/restaurants" className="back-link">
            <FiArrowLeft /> All Restaurants
          </Link>

          <div className="banner-card">
            <img
              src={resolveImageUrl(restaurant.image)}
              alt={restaurant.name}
              className="banner-img"
            />
            <div className="banner-info">
              <div className="banner-badges">
                <span
                  className={`status-pill ${
                    restaurant.isOpen ? 'status-open' : 'status-closed'
                  }`}
                >
                  {restaurant.isOpen ? 'Open for Orders' : 'Currently Closed'}
                </span>
                <span className="rating-badge">
                  <FiStar /> {Number(restaurant.rating || 4.5).toFixed(1)} (
                  {restaurant.numReviews || reviews.length} reviews)
                </span>
              </div>

              <h1>{restaurant.name}</h1>
              <p className="cuisine-text">{restaurant.cuisine}</p>
              <p className="banner-desc">{restaurant.description}</p>

              <div className="banner-meta">
                <span>
                  <FiMapPin /> {restaurant.address}
                </span>
                <span>
                  <FiClock /> {restaurant.deliveryTime}
                </span>
                <span>
                  <FiTruck /> Delivery ₹{restaurant.deliveryFee}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Controls */}
      <section className="container section">
        <div className="menu-controls">
          <div className="category-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`tab-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-right-filters">
            <div className="search-input-box compact">
              <FiSearch />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search menu..."
              />
            </div>

            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
              />
              <span>Veg Only</span>
            </label>
          </div>
        </div>

        {filteredMenu.length === 0 ? (
          <div className="empty-card">
            <h3>No dishes found</h3>
            <p>Try switching categories or clearing your search filter.</p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredMenu.map((item) => (
              <FoodItemCard
                key={item._id}
                item={item}
                restaurantInfo={restaurant}
              />
            ))}
          </div>
        )}
      </section>

      {/* Reviews Section */}
      <section className="section section-tinted">
        <div className="container reviews-layout">
          <div>
            <h2>Customer Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="muted-text">
                No reviews yet. Be the first to share your experience!
              </p>
            ) : (
              <div className="reviews-stack">
                {reviews.map((rev) => (
                  <div key={rev._id} className="review-card">
                    <div className="review-stars">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <FiStar key={idx} className="star-filled" />
                      ))}
                    </div>
                    <p className="review-comment">“{rev.comment}”</p>
                    <div className="review-author">
                      <strong>{rev.customerId?.name || 'Customer'}</strong>
                      <span>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-box">
            <h3>Leave a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit}>
                <div className="form-group">
                  <label>Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars — Outstanding</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Work</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Your Feedback</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="How were the flavors, packaging, and delivery?"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingReview}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <p className="muted-text">
                <Link to="/login">Log in</Link> to share a review for{' '}
                {restaurant.name}.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default RestaurantDetailPage;
