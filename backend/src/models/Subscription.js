const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, unique: true },
    plan: { type: String, enum: ['free', 'starter', 'pro', 'enterprise'], default: 'free' },
    status: { type: String, enum: ['active', 'inactive', 'canceled', 'past_due', 'trialing'], default: 'active' },
    stripeSubscriptionId: { type: String, default: '' },
    stripeCustomerId: { type: String, default: '' },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    limits: {
      menuItems: { type: Number, default: 10 },
      models3D: { type: Number, default: 3 },
      monthlyScans: { type: Number, default: 100 },
      categories: { type: Number, default: 5 },
    },
    usage: {
      menuItems: { type: Number, default: 0 },
      models3D: { type: Number, default: 0 },
      monthlyScans: { type: Number, default: 0 },
    },
    planFeatures: {
      aiWaiter: { type: Boolean, default: false },
      customBranding: { type: Boolean, default: false },
      advancedAnalytics: { type: Boolean, default: false },
      prioritySupport: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
