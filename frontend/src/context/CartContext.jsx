import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import api from '../services/api';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'dineease_cart';

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved
        ? JSON.parse(saved)
        : { restaurant: null, items: [], coupon: null };
    } catch {
      return { restaurant: null, items: [], coupon: null };
    }
  });

  // Tracks pending item when user tries to add from a different restaurant
  const [restaurantConflict, setRestaurantConflict] = useState(null);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (foodItem, restaurantInfo, forceReplace = false) => {
    const targetRestaurantId =
      restaurantInfo?._id ||
      foodItem.restaurantId?._id ||
      foodItem.restaurantId;

    const targetRestaurant = {
      _id: targetRestaurantId,
      name:
        restaurantInfo?.name ||
        foodItem.restaurantId?.name ||
        'Selected Restaurant',
      deliveryFee:
        restaurantInfo?.deliveryFee ??
        foodItem.restaurantId?.deliveryFee ??
        35,
      deliveryTime:
        restaurantInfo?.deliveryTime ||
        foodItem.restaurantId?.deliveryTime ||
        '30-40 mins',
    };

    // Enforce single-restaurant cart unless user confirms replacing current cart
    if (
      !forceReplace &&
      cart.items.length > 0 &&
      cart.restaurant &&
      cart.restaurant._id !== targetRestaurantId
    ) {
      setRestaurantConflict({ foodItem, restaurantInfo: targetRestaurant });
      return { conflict: true };
    }

    setCart((prev) => {
      const baseItems = forceReplace ? [] : prev.items;
      const existingIndex = baseItems.findIndex(
        (item) => item._id === foodItem._id
      );

      let updatedItems;
      if (existingIndex > -1) {
        updatedItems = baseItems.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [
          ...baseItems,
          {
            _id: foodItem._id,
            name: foodItem.name,
            price: foodItem.price,
            image: foodItem.image,
            isVegetarian: foodItem.isVegetarian,
            quantity: 1,
          },
        ];
      }

      return {
        restaurant: targetRestaurant,
        items: updatedItems,
        coupon: forceReplace ? null : prev.coupon,
      };
    });

    setRestaurantConflict(null);
    return { conflict: false };
  };

  const confirmReplaceCart = () => {
    if (!restaurantConflict) return;
    addToCart(
      restaurantConflict.foodItem,
      restaurantConflict.restaurantInfo,
      true
    );
  };

  const cancelReplaceCart = () => setRestaurantConflict(null);

  const updateQuantity = (foodId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(foodId);
      return;
    }
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item._id === foodId ? { ...item, quantity: newQty } : item
      ),
    }));
  };

  const removeFromCart = (foodId) => {
    setCart((prev) => {
      const remaining = prev.items.filter((item) => item._id !== foodId);
      return {
        restaurant: remaining.length > 0 ? prev.restaurant : null,
        items: remaining,
        coupon: remaining.length > 0 ? prev.coupon : null,
      };
    });
  };

  const clearCart = () => {
    setCart({ restaurant: null, items: [], coupon: null });
    setRestaurantConflict(null);
  };

  const subtotal = useMemo(
    () =>
      cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart.items]
  );

  const deliveryFee = useMemo(
    () => (cart.items.length > 0 ? cart.restaurant?.deliveryFee ?? 35 : 0),
    [cart.items.length, cart.restaurant]
  );

  const discount = useMemo(() => {
    if (!cart.coupon || cart.items.length === 0) return 0;
    if (cart.coupon.minimumOrderAmount && subtotal < cart.coupon.minimumOrderAmount) {
      return 0;
    }
    if (cart.coupon.discountType === 'percentage') {
      const calc = Math.round((subtotal * cart.coupon.discountValue) / 100);
      return cart.coupon.maxDiscount > 0
        ? Math.min(calc, cart.coupon.maxDiscount, subtotal)
        : Math.min(calc, subtotal);
    }
    return Math.min(cart.coupon.discountValue || cart.coupon.discount || 0, subtotal);
  }, [cart.coupon, cart.items.length, subtotal]);

  const totalAmount = Math.max(0, subtotal + deliveryFee - discount);
  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  );

  const applyCoupon = async (code) => {
    const { data } = await api.post('/coupons/validate', {
      code,
      subtotal,
    });
    setCart((prev) => ({ ...prev, coupon: data.data }));
    return data.data;
  };

  const removeCoupon = () => {
    setCart((prev) => ({ ...prev, coupon: null }));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items,
        restaurant: cart.restaurant,
        coupon: cart.coupon,
        itemCount,
        subtotal,
        deliveryFee,
        discount,
        totalAmount,
        restaurantConflict,
        addToCart,
        confirmReplaceCart,
        cancelReplaceCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
