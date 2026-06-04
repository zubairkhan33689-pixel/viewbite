const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: [true, 'Restaurant name is required'], trim: true, maxlength: 100 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    description: { type: String, maxlength: 500, default: '' },
    cuisine: [{ type: String }],
    location: {
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      country: { type: String, default: '' },
    },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    website: { type: String, default: '' },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
    },
    hygieneScore: { type: Number, min: 1, max: 5, default: 4 },
    kitchenStatus: { type: String, enum: ['open', 'busy', 'closed'], default: 'open' },
    preparationStatus: { type: String, default: 'Accepting Orders' },
    isApproved: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
    qrCodeUrl: { type: String, default: '' },
    qrCodePublicId: { type: String, default: '' },
    totalScans: { type: Number, default: 0 },
    primaryColor: { type: String, default: '#6366f1' },
    accentColor: { type: String, default: '#f59e0b' },
  },
  { timestamps: true }
);

// Auto-generate slug from name
restaurantSchema.pre('save', function () {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
