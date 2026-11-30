const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');

/**
 * Populates the database with realistic restaurants, menu items,
 * coupons, demo accounts (customer, admin, kitchen), orders, and reviews
 * if no users exist yet. Safe to call on startup.
 */
const seedIfEmpty = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return false;
  }

  console.log('Seeding DineEase initial sample data...');

  const [customer, customer2, admin, kitchen] = await User.create([
    {
      name: 'Aarav Sharma',
      email: 'customer@dineease.com',
      password: 'password123',
      phone: '+91 98765 43210',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          street: '42 Maple Residency, Indiranagar 12th Main',
          city: 'Bengaluru',
          state: 'Karnataka',
          zipCode: '560038',
          isDefault: true,
        },
        {
          label: 'Work',
          street: 'Tower B, 5th Floor, Tech Park Outer Ring Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          zipCode: '560103',
          isDefault: false,
        },
      ],
    },
    {
      name: 'Meera Nair',
      email: 'meera@dineease.com',
      password: 'password123',
      phone: '+91 98221 11440',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          street: '18 Palm Grove Apartments, Koramangala',
          city: 'Bengaluru',
          state: 'Karnataka',
          zipCode: '560034',
          isDefault: true,
        },
      ],
    },
    {
      name: 'Vikram Kapoor',
      email: 'admin@dineease.com',
      password: 'password123',
      phone: '+91 99001 22334',
      role: 'admin',
    },
    {
      name: 'Chef Riya Verma',
      email: 'kitchen@dineease.com',
      password: 'password123',
      phone: '+91 99112 33445',
      role: 'kitchen',
    },
  ]);

  const restaurants = await Restaurant.create([
    {
      name: 'Saffron & Clay',
      description:
        'Authentic royal North Indian & slow-cooked Mughlai specialties crafted with hand-ground spices and clay-oven tandoor breads.',
      image:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80',
      cuisine: 'North Indian, Mughlai',
      rating: 4.8,
      numReviews: 2,
      deliveryTime: '25-35 mins',
      deliveryFee: 35,
      address: '100 Feet Road, Indiranagar, Bengaluru',
      isOpen: true,
      isFeatured: true,
      createdBy: admin._id,
    },
    {
      name: 'Nizam Heritage Biryani',
      description:
        'Slow-dum Hyderabadi biryanis sealed in brass handis, paired with smoked kebabs and cooling burani raita.',
      image:
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
      cuisine: 'Biryani, Hyderabadi',
      rating: 4.7,
      numReviews: 1,
      deliveryTime: '30-40 mins',
      deliveryFee: 30,
      address: '80 Feet Road, Koramangala 4th Block, Bengaluru',
      isOpen: true,
      isFeatured: true,
      createdBy: admin._id,
    },
    {
      name: 'Bella Napoli Trattoria',
      description:
        'Wood-fired artisanal pizzas, silky handmade pastas, and classic Italian tiramisu made fresh to order.',
      image:
        'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1000&q=80',
      cuisine: 'Italian, Continental',
      rating: 4.6,
      numReviews: 1,
      deliveryTime: '30-45 mins',
      deliveryFee: 45,
      address: 'Church Street, MG Road, Bengaluru',
      isOpen: true,
      isFeatured: true,
      createdBy: admin._id,
    },
    {
      name: 'Dakshin Spice Kitchen',
      description:
        'Vibrant coastal & South Indian comfort food featuring crispy ghee roast dosas, Chettinad curries, and filter coffee.',
      image:
        'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80',
      cuisine: 'South Indian, Coastal',
      rating: 4.5,
      numReviews: 0,
      deliveryTime: '20-30 mins',
      deliveryFee: 25,
      address: 'Jayanagar 3rd Block, Bengaluru',
      isOpen: true,
      isFeatured: false,
      createdBy: admin._id,
    },
  ]);

  const [r1, r2, r3, r4] = restaurants;

  const foodItems = await FoodItem.create([
    // Saffron & Clay
    {
      name: 'Paneer Tikka Angara',
      description:
        'Char-grilled cottage cheese cubes marinated in hung curd, Kashmiri chili, and roasted cumin.',
      price: 260,
      image:
        'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
      category: 'Starters',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r1._id,
    },
    {
      name: 'Murgh Malai Kebab',
      description:
        'Melt-in-mouth chicken morsels infused with cream cheese, cardamom, and white pepper.',
      price: 320,
      image:
        'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
      category: 'Starters',
      isVegetarian: false,
      isAvailable: true,
      isPopular: false,
      restaurantId: r1._id,
    },
    {
      name: 'Old Delhi Butter Chicken',
      description:
        'Tandoor-roasted chicken simmered in velvety tomato-fenugreek makhani gravy with garlic naan.',
      price: 380,
      image:
        'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
      category: 'Main Course',
      isVegetarian: false,
      isAvailable: true,
      isPopular: true,
      restaurantId: r1._id,
    },
    {
      name: 'Dal Makhani Reserve',
      description:
        'Black lentils slow-simmered for 18 hours with butter, cream, and smoky charcoal aroma.',
      price: 290,
      image:
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      category: 'Main Course',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r1._id,
    },
    {
      name: 'Saffron Gulab Jamun',
      description:
        'Warm khoya dumplings soaked in rose-cardamom syrup, garnished with toasted pistachios.',
      price: 150,
      image:
        'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80',
      category: 'Desserts',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r1._id,
    },
    {
      name: 'Salted Mint Chaas',
      description:
        'Refreshing spiced buttermilk churned with fresh coriander, mint, and roasted jeera.',
      price: 95,
      image:
        'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
      category: 'Beverages',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r1._id,
    },

    // Nizam Heritage Biryani
    {
      name: 'Royal Hyderabadi Chicken Dum Biryani',
      description:
        'Long-grain aged basmati layered with saffron, crispy birista onions, and tender spiced chicken.',
      price: 360,
      image:
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
      category: 'Biryani',
      isVegetarian: false,
      isAvailable: true,
      isPopular: true,
      restaurantId: r2._id,
    },
    {
      name: 'Subz Zafrani Dum Biryani',
      description:
        'Seasonal garden vegetables and paneer slow-cooked on dum with aromatic whole spices and mint.',
      price: 295,
      image:
        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
      category: 'Biryani',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r2._id,
    },
    {
      name: 'Mutton Seekh Platter',
      description:
        'Juicy minced lamb skewers grilled over live charcoal, served with mint chutney and pickled onions.',
      price: 390,
      image:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      category: 'Starters',
      isVegetarian: false,
      isAvailable: true,
      isPopular: false,
      restaurantId: r2._id,
    },
    {
      name: 'Shahi Double Ka Meetha',
      description:
        'Rich Hyderabadi bread pudding steeped in saffron milk, rabri, and slivered almonds.',
      price: 170,
      image:
        'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80',
      category: 'Desserts',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r2._id,
    },
    {
      name: 'Kesar Badam Lassi',
      description:
        'Thick chilled yogurt smoothie blended with Kashmiri saffron strands and roasted almonds.',
      price: 130,
      image:
        'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80',
      category: 'Beverages',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r2._id,
    },

    // Bella Napoli Trattoria
    {
      name: 'Wood-Fired Truffle Mushroom Pizza',
      description:
        '48-hour fermented sourdough crust topped with roasted cremini, mozzarella fior di latte, and truffle oil.',
      price: 440,
      image:
        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
      category: 'Main Course',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r3._id,
    },
    {
      name: 'Pesto Burrata Bruschetta',
      description:
        'Toasted ciabatta rubbed with roasted garlic, creamy burrata, basil pesto, and blistered cherry tomatoes.',
      price: 280,
      image:
        'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80',
      category: 'Starters',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r3._id,
    },
    {
      name: 'Classic Espresso Tiramisu',
      description:
        'Savoiardi biscuits soaked in dark roast espresso, layered with whipped mascarpone and cocoa.',
      price: 240,
      image:
        'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
      category: 'Desserts',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r3._id,
    },
    {
      name: 'Sparkling Peach Iced Tea',
      description:
        'Cold-brewed Assam tea infused with ripe white peach puree and sparkling soda.',
      price: 140,
      image:
        'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
      category: 'Beverages',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r3._id,
    },

    // Dakshin Spice Kitchen
    {
      name: 'Ghee Roast Masala Dosa',
      description:
        'Golden crisp fermented crepe roasted in pure cow ghee with spiced potato masala and three chutneys.',
      price: 185,
      image:
        'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80',
      category: 'Main Course',
      isVegetarian: true,
      isAvailable: true,
      isPopular: true,
      restaurantId: r4._id,
    },
    {
      name: 'Pepper Chicken Roast',
      description:
        'Fiery Tellicherry black pepper chicken tossed with curry leaves and caramelized shallots.',
      price: 310,
      image:
        'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80',
      category: 'Starters',
      isVegetarian: false,
      isAvailable: true,
      isPopular: false,
      restaurantId: r4._id,
    },
    {
      name: 'Madras Filter Coffee',
      description:
        'Traditional brass-davarah frothed chicory coffee decoction with farm-fresh milk.',
      price: 80,
      image:
        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
      category: 'Beverages',
      isVegetarian: true,
      isAvailable: true,
      isPopular: false,
      restaurantId: r4._id,
    },
  ]);

  // Active discount coupons
  const futureDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  await Coupon.create([
    {
      code: 'WELCOME20',
      description: '20% off up to ₹150 on orders above ₹299',
      discountType: 'percentage',
      discountValue: 20,
      minimumOrderAmount: 299,
      maxDiscount: 150,
      expiryDate: futureDate,
      isActive: true,
    },
    {
      code: 'FEAST100',
      description: 'Flat ₹100 instant discount on orders above ₹499',
      discountType: 'fixed',
      discountValue: 100,
      minimumOrderAmount: 499,
      maxDiscount: 0,
      expiryDate: futureDate,
      isActive: true,
    },
    {
      code: 'BIRYANI50',
      description: 'Flat ₹50 off on orders above ₹249',
      discountType: 'fixed',
      discountValue: 50,
      minimumOrderAmount: 249,
      maxDiscount: 0,
      expiryDate: futureDate,
      isActive: true,
    },
  ]);

  // Sample historical + active orders for realistic Admin & Kitchen dashboards
  const butterChicken = foodItems.find((f) => f.name === 'Old Delhi Butter Chicken');
  const paneerTikka = foodItems.find((f) => f.name === 'Paneer Tikka Angara');
  const chickenBiryani = foodItems.find(
    (f) => f.name === 'Royal Hyderabadi Chicken Dum Biryani'
  );
  const trufflePizza = foodItems.find(
    (f) => f.name === 'Wood-Fired Truffle Mushroom Pizza'
  );

  const now = Date.now();
  const sampleOrders = await Order.create([
    {
      customerId: customer._id,
      restaurantId: r1._id,
      customerName: customer.name,
      customerPhone: customer.phone,
      items: [
        {
          foodItem: butterChicken._id,
          name: butterChicken.name,
          price: butterChicken.price,
          quantity: 1,
          image: butterChicken.image,
          isVegetarian: false,
        },
        {
          foodItem: paneerTikka._id,
          name: paneerTikka.name,
          price: paneerTikka.price,
          quantity: 1,
          image: paneerTikka.image,
          isVegetarian: true,
        },
      ],
      deliveryAddress: customer.addresses[0],
      subtotal: 640,
      deliveryFee: 35,
      discount: 100,
      couponCode: 'FEAST100',
      totalAmount: 575,
      paymentMethod: 'COD',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      specialInstructions: 'Less spicy please, include extra mint chutney.',
      statusHistory: [
        { status: 'Order Placed', timestamp: new Date(now - 2 * 86400000) },
        { status: 'Order Accepted', timestamp: new Date(now - 2 * 86400000 + 300000) },
        { status: 'Preparing', timestamp: new Date(now - 2 * 86400000 + 600000) },
        { status: 'Ready for Pickup', timestamp: new Date(now - 2 * 86400000 + 1500000) },
        { status: 'Out for Delivery', timestamp: new Date(now - 2 * 86400000 + 1800000) },
        { status: 'Delivered', timestamp: new Date(now - 2 * 86400000 + 2700000) },
      ],
      createdAt: new Date(now - 2 * 86400000),
    },
    {
      customerId: customer2._id,
      restaurantId: r2._id,
      customerName: customer2.name,
      customerPhone: customer2.phone,
      items: [
        {
          foodItem: chickenBiryani._id,
          name: chickenBiryani.name,
          price: chickenBiryani.price,
          quantity: 2,
          image: chickenBiryani.image,
          isVegetarian: false,
        },
      ],
      deliveryAddress: customer2.addresses[0],
      subtotal: 720,
      deliveryFee: 30,
      discount: 144,
      couponCode: 'WELCOME20',
      totalAmount: 606,
      paymentMethod: 'COD',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      specialInstructions: 'Ring the doorbell twice.',
      statusHistory: [
        { status: 'Order Placed', timestamp: new Date(now - 1 * 86400000) },
        { status: 'Delivered', timestamp: new Date(now - 1 * 86400000 + 2400000) },
      ],
      createdAt: new Date(now - 1 * 86400000),
    },
    {
      customerId: customer._id,
      restaurantId: r3._id,
      customerName: customer.name,
      customerPhone: customer.phone,
      items: [
        {
          foodItem: trufflePizza._id,
          name: trufflePizza.name,
          price: trufflePizza.price,
          quantity: 1,
          image: trufflePizza.image,
          isVegetarian: true,
        },
      ],
      deliveryAddress: customer.addresses[0],
      subtotal: 440,
      deliveryFee: 45,
      discount: 0,
      couponCode: '',
      totalAmount: 485,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Preparing',
      specialInstructions: 'Extra chili flakes and oregano packets.',
      statusHistory: [
        { status: 'Order Placed', timestamp: new Date(now - 1800000) },
        { status: 'Order Accepted', timestamp: new Date(now - 1500000) },
        { status: 'Preparing', timestamp: new Date(now - 900000) },
      ],
      createdAt: new Date(now - 1800000),
    },
    {
      customerId: customer2._id,
      restaurantId: r1._id,
      customerName: customer2.name,
      customerPhone: customer2.phone,
      items: [
        {
          foodItem: paneerTikka._id,
          name: paneerTikka.name,
          price: paneerTikka.price,
          quantity: 2,
          image: paneerTikka.image,
          isVegetarian: true,
        },
      ],
      deliveryAddress: customer2.addresses[0],
      subtotal: 520,
      deliveryFee: 35,
      discount: 100,
      couponCode: 'FEAST100',
      totalAmount: 455,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Order Placed',
      specialInstructions: 'Pack mint chutney separately.',
      statusHistory: [{ status: 'Order Placed', timestamp: new Date(now - 300000) }],
      createdAt: new Date(now - 300000),
    },
  ]);

  // Sample customer reviews
  await Review.create([
    {
      customerId: customer._id,
      restaurantId: r1._id,
      orderId: sampleOrders[0]._id,
      rating: 5,
      comment:
        'The Old Delhi Butter Chicken and Paneer Tikka arrived piping hot! Packaging was spill-proof and flavors were authentic.',
    },
    {
      customerId: customer2._id,
      restaurantId: r2._id,
      orderId: sampleOrders[1]._id,
      rating: 5,
      comment:
        'True Hyderabadi dum aroma right when you open the box. Generous portions and super fast delivery.',
    },
    {
      customerId: customer._id,
      restaurantId: r3._id,
      rating: 4,
      comment:
        'Loved the sourdough crust on the truffle mushroom pizza. Tiramisu is a must-try!',
    },
  ]);

  console.log('Seed completed successfully.');
  return true;
};

// Allow running directly via `npm run seed`
if (require.main === module) {
  require('dotenv').config();
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedIfEmpty())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
