const Campaign = require('../models/Campaign');
const CampaignLog = require('../models/CampaignLog');
const Customer = require('../models/Customer');
const path = require('path');
const fs = require('fs');

const getCampaigns = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (type && type !== 'all') query.campaignType = type;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Campaign.countDocuments(query);
    const campaigns = await Campaign.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: campaigns,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    res.json({ success: true, data: campaign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCampaign = async (req, res) => {
  try {
    const { campaignName, campaignType, caption, sendType, scheduledAt } = req.body;

    // Determine what was uploaded
    let posterImage = null;
    let videoFile   = null;
    let mediaType   = null;

    if (req.file) {
      if (req.file.mimetype.startsWith('video/')) {
        videoFile = `/uploads/${req.file.filename}`;
        mediaType = 'video';
      } else {
        posterImage = `/uploads/${req.file.filename}`;
        mediaType   = 'image';
      }
    }

    if (sendType === 'schedule' && !scheduledAt) {
      return res.status(400).json({ success: false, message: 'Scheduled date is required for scheduled campaigns' });
    }

    // Get all active customers
    const activeCustomers = await Customer.find({ status: 'active' });

    let campaignStatus = 'draft';
    if (sendType === 'now') campaignStatus = 'sent';
    else if (sendType === 'schedule') campaignStatus = 'scheduled';

    const campaign = await Campaign.create({
      campaignName,
      campaignType,
      caption,
      mediaType,
      posterImage,
      videoFile,
      sendType,
      scheduledAt: sendType === 'schedule' ? new Date(scheduledAt) : null,
      status: campaignStatus,
      recipientCount: activeCustomers.length
    });

    // Simulate sending - create logs for all active customers
    if (activeCustomers.length > 0) {
      const logs = activeCustomers.map(customer => ({
        campaignId: campaign._id,
        customerId: customer._id,
        phone: customer.phone,
        customerName: customer.name,
        status: 'sent',
        timestamp: new Date()
      }));
      await CampaignLog.insertMany(logs);
    }

    res.status(201).json({
      success: true,
      message: `Campaign created and ${sendType === 'now' ? 'sent' : 'scheduled'} to ${activeCustomers.length} customers`,
      data: campaign
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Delete media files if they exist
    const filesToDelete = [campaign.posterImage, campaign.videoFile].filter(Boolean);
    for (const filePath of filesToDelete) {
      const absPath = path.join(__dirname, '..', filePath);
      if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
    }

    await Campaign.findByIdAndDelete(req.params.id);
    await CampaignLog.deleteMany({ campaignId: req.params.id });

    res.json({ success: true, message: 'Campaign deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCampaignLogs = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const logs = await CampaignLog.find({ campaignId })
      .populate('campaignId', 'campaignName campaignType')
      .sort({ timestamp: -1 });

    res.json({ success: true, data: logs, total: logs.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await CampaignLog.countDocuments();
    const logs = await CampaignLog.find()
      .populate('campaignId', 'campaignName campaignType status')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, data: logs, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCampaigns, getCampaignById, createCampaign, deleteCampaign, getCampaignLogs, getAllLogs };
