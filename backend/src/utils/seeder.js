require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');
const Subscription = require('../models/Subscription');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/viewbite';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected for seeding...');

    // Clear existing
    await Promise.all([
      User.deleteMany({}),
      Restaurant.deleteMany({}),
      MenuItem.deleteMany({}),
      Category.deleteMany({}),
      Subscription.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ─── Users ───────────────────────────────────────────
    const adminUser = await User.create({
      name: 'ViewBite Admin',
      email: 'admin@demo.com',
      password: 'password123',
      role: 'admin',
      isVerified: true,
    });

    const ownerUser = await User.create({
      name: 'Ahmed Al-Rashid',
      email: 'owner@demo.com',
      password: 'password123',
      role: 'owner',
      isVerified: true,
    });

    const owner2User = await User.create({
      name: 'Sarah Johnson',
      email: 'owner2@demo.com',
      password: 'password123',
      role: 'owner',
      isVerified: true,
    });

    console.log('👤 Users created');

    // ─── Restaurant 1 ─────────────────────────────────────
    const restaurant1 = await Restaurant.create({
      owner: ownerUser._id,
      name: 'Spice Garden',
      slug: 'spice-garden-demo',
      description: 'Authentic South Asian cuisine with a modern twist. Experience the rich flavors of the subcontinent.',
      cuisine: ['Indian', 'Pakistani', 'South Asian'],
      location: { address: '42 Curry Lane', city: 'Dubai', country: 'UAE' },
      contactPhone: '+971 50 123 4567',
      contactEmail: 'hello@spicegarden.com',
      hygieneScore: 5,
      kitchenStatus: 'open',
      preparationStatus: 'Accepting Orders — Est. 20-30 min',
      isApproved: true,
      isFeatured: true,
      totalScans: 1842,
      primaryColor: '#f59e0b',
      accentColor: '#ef4444',
    });

    // ─── Subscription for Restaurant 1 ────────────────────
    const sub1 = await Subscription.create({
      restaurant: restaurant1._id,
      plan: 'pro',
      status: 'active',
      limits: { menuItems: 999, models3D: 999, monthlyScans: 10000, categories: 99 },
      usage: { menuItems: 12, models3D: 8, monthlyScans: 1842 },
      planFeatures: { aiWaiter: true, customBranding: true, advancedAnalytics: true, prioritySupport: false },
    });
    await Restaurant.findByIdAndUpdate(restaurant1._id, { subscription: sub1._id });

    // ─── Restaurant 2 ─────────────────────────────────────
    const restaurant2 = await Restaurant.create({
      owner: owner2User._id,
      name: 'Bella Vista',
      slug: 'bella-vista-demo',
      description: 'Fine Italian dining experience with authentic recipes passed down through generations.',
      cuisine: ['Italian', 'Mediterranean'],
      location: { address: '15 Piazza Bella', city: 'London', country: 'UK' },
      contactPhone: '+44 20 7946 0958',
      contactEmail: 'ciao@bellavista.co.uk',
      hygieneScore: 4,
      kitchenStatus: 'busy',
      preparationStatus: 'Slightly Busy — Est. 30-40 min',
      isApproved: true,
      totalScans: 956,
      primaryColor: '#6366f1',
      accentColor: '#ec4899',
    });

    const sub2 = await Subscription.create({
      restaurant: restaurant2._id,
      plan: 'starter',
      status: 'active',
      limits: { menuItems: 50, models3D: 20, monthlyScans: 1000, categories: 20 },
      usage: { menuItems: 8, models3D: 4, monthlyScans: 956 },
      planFeatures: { aiWaiter: false, customBranding: true, advancedAnalytics: false, prioritySupport: false },
    });
    await Restaurant.findByIdAndUpdate(restaurant2._id, { subscription: sub2._id });

    console.log('🏪 Restaurants created');

    // ─── Categories for Restaurant 1 ──────────────────────
    const cats1 = await Category.insertMany([
      { restaurant: restaurant1._id, name: 'Starters', icon: '🥗', order: 1 },
      { restaurant: restaurant1._id, name: 'Main Course', icon: '🍛', order: 2 },
      { restaurant: restaurant1._id, name: 'Breads', icon: '🫓', order: 3 },
      { restaurant: restaurant1._id, name: 'Desserts', icon: '🍮', order: 4 },
      { restaurant: restaurant1._id, name: 'Beverages', icon: '🥤', order: 5 },
    ]);

    // ─── Menu Items for Restaurant 1 ──────────────────────
    await MenuItem.insertMany([
      {
        restaurant: restaurant1._id,
        category: cats1[1]._id,
        name: 'Butter Chicken',
        description: 'Tender chicken pieces in a rich, creamy tomato-based sauce with aromatic spices. A classic North Indian favorite.',
        price: 18.99,
        calories: 420,
        protein: 32,
        carbs: 18,
        fat: 22,
        ingredients: ['Chicken', 'Tomatoes', 'Cream', 'Butter', 'Garam Masala', 'Ginger', 'Garlic'],
        dietaryTags: ['halal', 'gluten-free'],
        allergens: ['dairy'],
        preparationTime: 25,
        isAvailable: true,
        isFeatured: true,
        viewCount: 342,
        arViewCount: 128,
        orderCount: 89,
        spiceLevel: 2,
        customizationGroups: [
          { name: 'Spice Level', type: 'extra', options: [{ label: 'Mild' }, { label: 'Medium' }, { label: 'Hot' }, { label: 'Extra Hot', price: 0.5 }] },
          { name: 'Portion', type: 'size', options: [{ label: 'Half', price: -3 }, { label: 'Full', isDefault: true }] },
        ],
      },
      {
        restaurant: restaurant1._id,
        category: cats1[1]._id,
        name: 'Lamb Biryani',
        description: 'Fragrant basmati rice slow-cooked with tender lamb, caramelized onions, and whole spices. A royal dish.',
        price: 22.50,
        calories: 580,
        protein: 35,
        carbs: 65,
        fat: 18,
        ingredients: ['Basmati Rice', 'Lamb', 'Saffron', 'Caramelized Onions', 'Whole Spices', 'Yogurt', 'Mint'],
        dietaryTags: ['halal'],
        allergens: ['dairy'],
        preparationTime: 35,
        isAvailable: true,
        isFeatured: true,
        viewCount: 289,
        arViewCount: 97,
        orderCount: 67,
        isSpicy: true,
        spiceLevel: 2,
      },
      {
        restaurant: restaurant1._id,
        category: cats1[0]._id,
        name: 'Samosa Chaat',
        description: 'Crispy samosas topped with chickpeas, tangy tamarind chutney, fresh yogurt, and pomegranate seeds.',
        price: 9.99,
        calories: 280,
        protein: 8,
        carbs: 42,
        fat: 12,
        ingredients: ['Samosas', 'Chickpeas', 'Tamarind', 'Yogurt', 'Pomegranate', 'Coriander'],
        dietaryTags: ['vegan', 'vegetarian', 'halal'],
        preparationTime: 10,
        isAvailable: true,
        viewCount: 195,
        arViewCount: 72,
        orderCount: 45,
      },
      {
        restaurant: restaurant1._id,
        category: cats1[1]._id,
        name: 'Dal Makhani',
        description: 'Black lentils slow-cooked overnight with butter and cream. A Punjabi staple that is comfort in a bowl.',
        price: 14.99,
        calories: 320,
        protein: 14,
        carbs: 38,
        fat: 15,
        ingredients: ['Black Lentils', 'Kidney Beans', 'Butter', 'Cream', 'Tomatoes', 'Spices'],
        dietaryTags: ['vegetarian', 'halal', 'gluten-free'],
        allergens: ['dairy'],
        preparationTime: 20,
        isAvailable: true,
        viewCount: 156,
        arViewCount: 48,
        orderCount: 38,
      },
      {
        restaurant: restaurant1._id,
        category: cats1[2]._id,
        name: 'Garlic Naan',
        description: 'Freshly baked leavened bread with garlic and butter, cooked in a traditional tandoor oven.',
        price: 4.99,
        calories: 210,
        protein: 6,
        carbs: 38,
        fat: 6,
        ingredients: ['Flour', 'Garlic', 'Butter', 'Yeast', 'Salt'],
        dietaryTags: ['vegetarian', 'halal'],
        allergens: ['gluten', 'dairy'],
        preparationTime: 8,
        isAvailable: true,
        viewCount: 180,
        orderCount: 120,
      },
      {
        restaurant: restaurant1._id,
        category: cats1[3]._id,
        name: 'Gulab Jamun',
        description: 'Soft milk-solid balls soaked in rose-flavored sugar syrup. A classic South Asian dessert.',
        price: 7.50,
        calories: 380,
        protein: 6,
        carbs: 68,
        fat: 12,
        ingredients: ['Milk Solids', 'Sugar', 'Rose Water', 'Cardamom'],
        dietaryTags: ['vegetarian', 'halal'],
        allergens: ['dairy'],
        preparationTime: 5,
        isAvailable: true,
        viewCount: 120,
        orderCount: 55,
      },
    ]);

    // ─── Categories for Restaurant 2 ──────────────────────
    const cats2 = await Category.insertMany([
      { restaurant: restaurant2._id, name: 'Antipasti', icon: '🫒', order: 1 },
      { restaurant: restaurant2._id, name: 'Pizza', icon: '🍕', order: 2 },
      { restaurant: restaurant2._id, name: 'Pasta', icon: '🍝', order: 3 },
      { restaurant: restaurant2._id, name: 'Dolci', icon: '🍰', order: 4 },
    ]);

    await MenuItem.insertMany([
      {
        restaurant: restaurant2._id,
        category: cats2[1]._id,
        name: 'Margherita Pizza',
        description: 'San Marzano tomato sauce, fresh fior di latte mozzarella, basil leaves, and extra virgin olive oil.',
        price: 16.99,
        calories: 720,
        protein: 28,
        carbs: 95,
        fat: 24,
        ingredients: ['San Marzano Tomatoes', 'Mozzarella', 'Fresh Basil', 'Olive Oil', '00 Flour'],
        dietaryTags: ['vegetarian'],
        allergens: ['gluten', 'dairy'],
        preparationTime: 15,
        isAvailable: true,
        isFeatured: true,
        viewCount: 245,
        arViewCount: 89,
        model3D: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
        orderCount: 78,
      },
      {
        restaurant: restaurant2._id,
        category: cats2[2]._id,
        name: 'Carbonara',
        description: 'Classic Roman pasta with guanciale, Pecorino Romano, eggs, and black pepper. No cream — ever.',
        price: 19.99,
        calories: 650,
        protein: 30,
        carbs: 75,
        fat: 26,
        ingredients: ['Spaghetti', 'Guanciale', 'Pecorino Romano', 'Eggs', 'Black Pepper'],
        dietaryTags: [],
        allergens: ['gluten', 'eggs', 'dairy'],
        preparationTime: 20,
        isAvailable: true,
        viewCount: 198,
        arViewCount: 65,
        orderCount: 54,
      },
      {
        restaurant: restaurant2._id,
        category: cats2[3]._id,
        name: 'Tiramisu',
        description: 'Classic Italian dessert with layers of espresso-soaked ladyfingers and mascarpone cream.',
        price: 9.99,
        calories: 420,
        protein: 8,
        carbs: 52,
        fat: 22,
        ingredients: ['Mascarpone', 'Espresso', 'Ladyfingers', 'Eggs', 'Cocoa'],
        dietaryTags: ['vegetarian'],
        allergens: ['gluten', 'eggs', 'dairy'],
        preparationTime: 5,
        isAvailable: true,
        viewCount: 145,
        orderCount: 43,
      },
    ]);

    console.log('🍽️  Menu items seeded');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Sample public menus:');
    console.log(`  Spice Garden: http://localhost:3000/menu/${restaurant1._id}`);
    console.log(`  Bella Vista: http://localhost:3000/menu/${restaurant2._id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Demo credentials:');
    console.log('  Admin:  admin@demo.com / password123');
    console.log('  Owner1: owner@demo.com / password123  (Spice Garden - Pro Plan)');
    console.log('  Owner2: owner2@demo.com / password123 (Bella Vista - Starter Plan)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder error:', err.message);
    process.exit(1);
  }
};

seed();
