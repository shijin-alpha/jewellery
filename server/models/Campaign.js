const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  campaignName: {
    type: String,
    required: [true, 'Campaign name is required'],
    trim: true
  },
  campaignType: {
    type: String,
    enum: ['GoldRate', 'Festival', 'NewDesign', 'Event', 'Quick'],
    required: [true, 'Campaign type is required']
  },
  caption: {
    type: String,
    required: [true, 'Caption is required'],
    trim: true
  },
  // 'image' | 'video' | null
  mediaType: {
    type: String,
    enum: ['image', 'video', null],
    default: null
  },
  // stores image path (kept for backward compat)
  posterImage: {
    type: String,
    default: null
  },
  // stores video path
  videoFile: {
    type: String,
    default: null
  },
  sendType: {
    type: String,
    enum: ['now', 'schedule'],
    required: true
  },
  scheduledAt: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'scheduled'],
    default: 'draft'
  },
  recipientCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
