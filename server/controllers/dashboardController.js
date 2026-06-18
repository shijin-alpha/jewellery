const Customer = require('../models/Customer');
const Campaign = require('../models/Campaign');
const CampaignLog = require('../models/CampaignLog');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalCustomers,
      activeCustomers,
      totalCampaigns,
      sentCampaigns,
      scheduledCampaigns,
      totalMessagesSent,
      recentCampaigns
    ] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ status: 'active' }),
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: 'sent' }),
      Campaign.countDocuments({ status: 'scheduled' }),
      CampaignLog.countDocuments({ status: 'sent' }),
      Campaign.find().sort({ createdAt: -1 }).limit(5)
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        activeCustomers,
        totalCampaigns,
        sentCampaigns,
        scheduledCampaigns,
        totalMessagesSent,
        recentCampaigns
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats };
