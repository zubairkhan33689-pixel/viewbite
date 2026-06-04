const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    date: { type: Date, default: Date.now },
    totalScans: { type: Number, default: 0 },
    arViews: { type: Number, default: 0 },
    menuViews: { type: Number, default: 0 },
    topItems: [{ item: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }, views: { type: Number, default: 0 } }],
    deviceTypes: { mobile: { type: Number, default: 0 }, desktop: { type: Number, default: 0 }, tablet: { type: Number, default: 0 } },
    countriesData: [{ country: String, count: { type: Number, default: 0 } }],
    hourlyData: [{ hour: Number, scans: { type: Number, default: 0 } }],
  },
  { timestamps: true }
);

analyticsSchema.index({ restaurant: 1, date: -1 });

// --- QR Record Schema ---
const qrRecordSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    scanCount: { type: Number, default: 0 },
    lastScanned: { type: Date },
    ipAddresses: [{ type: String }],
    userAgents: [{ type: String }],
  },
  { timestamps: true }
);

// --- Support Ticket Schema ---
const supportTicketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    replies: [{ sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, message: String, createdAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

// --- Admin Log Schema ---
const adminLogSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetType: { type: String, enum: ['user', 'restaurant', 'subscription', 'ticket', 'system'] },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    details: { type: String },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

// --- AI Recommendation Schema ---
const aiRecommendationSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    sessionId: { type: String },
    preferences: { dietary: [String], allergies: [String], mood: String, budget: Number },
    recommendedItems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }],
    reasoning: { type: String },
    feedback: { type: String, enum: ['positive', 'negative', 'neutral'] },
  },
  { timestamps: true }
);

module.exports = {
  Analytics: mongoose.model('Analytics', analyticsSchema),
  QRRecord: mongoose.model('QRRecord', qrRecordSchema),
  SupportTicket: mongoose.model('SupportTicket', supportTicketSchema),
  AdminLog: mongoose.model('AdminLog', adminLogSchema),
  AIRecommendation: mongoose.model('AIRecommendation', aiRecommendationSchema),
};
