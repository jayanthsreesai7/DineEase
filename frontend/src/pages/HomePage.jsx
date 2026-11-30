import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiTag,
  FiCopy,
  FiStar,
  FiArrowRight,
  FiAward,
  FiClock,
  FiShield,
} from 'react-icons/fi';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import FoodItemCard from '../components/FoodItemCard';
import { useToast } from '../context/ToastContext';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [popularFoods, setPopularFoods] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const [restRes, foodRes, couponRes, reviewRes] = await Promise.all([
          api.get('/restaurants?featured=true'),
          api.get('/food?popular=true'),
          api.get('/coupons'),
          api.get('/reviews'),
        ]);
        setFeaturedRestaurants(restRes.data.data || []);
        setPopularFoods((foodRes.data.data || []).slice(0, 6));
        setCoupons(couponRes.data.data || []);
        setReviews(reviewRes.data.data || []);
      } catch (error) {
        console.error('Error loading homepage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomepageData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/restaurants?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/restaurants');
    }
  };

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Copied coupon code ${code}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="hero-badge">Fresh from top neighborhood kitchens</span>
            <h1>
              Craving something extraordinary?{' '}
              <span className="accent-serif">Order with DineEase.</span>
            </h1>
            <p className="hero-subtitle">
              Explore curated restaurants, customize your meal, apply instant
              offers, and follow every kitchen milestone live to your doorstep.
            </p>

            <form className="hero-search" onSubmit={handleSearchSubmit}>
              <FiSearch className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, biryanis, pizzas, cuisines..."
              />
              <button type="submit" className="btn btn-primary">
                Find Food
              </button>
            </form>

            <div className="hero-stats">
              <div>
                <strong>30 min</strong>
                <span>Avg Delivery</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Live Kitchen Sync</span>
              </div>
              <div>
                <strong>4.8★</strong>
                <span>Customer Rating</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"
                alt="Gourmet restaurant spread"
              />
            </div>
            <div className="hero-float-card">
              <FiClock />
              <div>
                <strong>Real-Time Kitchen</strong>
                <span>Watch your dish go from pan to doorstep</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="section container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Curated Picks</span>
            <h2>Featured Restaurants</h2>
          </div>
          <Link to="/restaurants" className="link-arrow">
            View All Restaurants <FiArrowRight />
          </Link>
        </div>

        {loading ? (
          <div className="grid-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card" />
            ))}
          </div>
        ) : (
          <div className="grid-3">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Food Items */}
      <section className="section section-tinted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Crowd Favorites</span>
              <h2>Popular Dishes Today</h2>
            </div>
            <Link to="/restaurants" className="link-arrow">
              Explore Full Menus <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-card" />
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {popularFoods.map((item) => (
                <FoodItemCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Special Offers & Coupons */}
      <section className="section container" id="offers">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Save More</span>
            <h2>Special Offers &amp; Coupons</h2>
          </div>
        </div>

        {coupons.length === 0 ? (
          <p className="muted-text">No active coupons right now. Check back soon!</p>
        ) : (
          <div className="grid-3">
            {coupons.map((coupon) => (
              <div key={coupon._id} className="offer-card">
                <div className="offer-top">
                  <span className="offer-tag">
                    <FiTag />
                    {coupon.discountType === 'percentage'
                      ? `${coupon.discountValue}% OFF`
                      : `₹${coupon.discountValue} OFF`}
                  </span>
                  <span className="offer-min">
                    Min order ₹{coupon.minimumOrderAmount}
                  </span>
                </div>
                <p className="offer-desc">
                  {coupon.description ||
                    `Use code ${coupon.code} at checkout to save instantly.`}
                </p>
                <div className="offer-footer">
                  <code className="coupon-pill">{coupon.code}</code>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleCopyCoupon(coupon.code)}
                  >
                    <FiCopy /> Copy Code
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customer Reviews */}
      <section className="section section-tinted" id="reviews">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Verified Diners</span>
              <h2>What Our Customers Say</h2>
            </div>
          </div>

          <div className="grid-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="review-card">
                <div className="review-stars">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <FiStar key={idx} className="star-filled" />
                  ))}
                </div>
                <p className="review-comment">“{rev.comment}”</p>
                <div className="review-author">
                  <strong>{rev.customerId?.name || 'DineEase Diner'}</strong>
                  <span>{rev.restaurantId?.name || 'Featured Kitchen'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="section container" id="about">
        <div className="about-banner">
          <div className="about-copy">
            <span className="section-eyebrow">Why DineEase</span>
            <h2>Built for Food Lovers, Chefs &amp; Restaurant Teams</h2>
            <p>
              DineEase connects hungry diners directly with restaurant kitchens
              through a unified ordering, kitchen display, and management platform.
              Every order flows straight to the chef’s screen with zero delays.
            </p>
          </div>
          <div className="about-pillars">
            <div className="pillar-card">
              <FiAward />
              <h4>Curated Kitchens</h4>
              <p>Handpicked menus with clear veg/non-veg badges and live availability.</p>
            </div>
            <div className="pillar-card">
              <FiClock />
              <h4>Live Status Sync</h4>
              <p>Socket-powered progress updates from acceptance to delivery.</p>
            </div>
            <div className="pillar-card">
              <FiShield />
              <h4>Secure &amp; Transparent</h4>
              <p>Server-verified pricing, coupons, and protected role-based dashboards.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
