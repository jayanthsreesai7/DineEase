import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter } from 'react-icons/fi';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import FoodItemCard from '../components/FoodItemCard';

const CUISINES = [
  'All',
  'North Indian',
  'Biryani',
  'Italian',
  'South Indian',
  'Mughlai',
  'Continental',
];

const RestaurantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState('All');
  const [minRating, setMinRating] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);

  const [restaurants, setRestaurants] = useState([]);
  const [matchingDishes, setMatchingDishes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.append('search', search.trim());
        if (cuisine !== 'All') params.append('cuisine', cuisine);
        if (minRating) params.append('minRating', minRating);
        if (onlyOpen) params.append('isOpen', 'true');

        const restRes = await api.get(`/restaurants?${params.toString()}`);
        setRestaurants(restRes.data.data || []);

        if (search.trim()) {
          const foodRes = await api.get(
            `/food?search=${encodeURIComponent(search.trim())}`
          );
          setMatchingDishes(foodRes.data.data || []);
        } else {
          setMatchingDishes([]);
        }
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, 250);
    return () => clearTimeout(timer);
  }, [search, cuisine, minRating, onlyOpen]);

  const handleSearchChange = (val) => {
    setSearch(val);
    if (val.trim()) {
      setSearchParams({ search: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Discover</span>
          <h1>Restaurants Near You</h1>
          <p className="muted-text">
            Filter by cuisine, rating, or search directly for your favorite dish.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-panel">
        <div className="search-input-box">
          <FiSearch />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search restaurants or dishes..."
          />
        </div>

        <div className="filter-controls">
          <div className="filter-item">
            <FiFilter />
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              aria-label="Filter by cuisine"
            >
              {CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cuisines' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              aria-label="Filter by minimum rating"
            >
              <option value="">Any Rating</option>
              <option value="4">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>

          <label className="checkbox-pill">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(e) => setOnlyOpen(e.target.checked)}
            />
            <span>Open Now</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="grid-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card" />
          ))}
        </div>
      ) : (
        <>
          {restaurants.length === 0 ? (
            <div className="empty-card">
              <h3>No restaurants matched your filters</h3>
              <p>Try clearing your search term or selecting All Cuisines.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSearch('');
                  setCuisine('All');
                  setMinRating('');
                  setOnlyOpen(false);
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
          )}

          {matchingDishes.length > 0 && (
            <div className="section-sub">
              <h2>Matching Dishes for “{search}”</h2>
              <div className="grid-3">
                {matchingDishes.map((dish) => (
                  <FoodItemCard key={dish._id} item={dish} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RestaurantsPage;
