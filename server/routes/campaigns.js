const express = require('express');
const router = express.Router();
const {
  getCampaigns,
  getCampaignById,
  createCampaign,
  deleteCampaign,
  getCampaignLogs,
  getAllLogs
} = require('../controllers/campaignController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/', getCampaigns);
router.get('/logs', getAllLogs);
router.get('/:id', getCampaignById);
router.post('/', upload.single('posterImage'), createCampaign);
router.delete('/:id', deleteCampaign);
router.get('/:campaignId/logs', getCampaignLogs);

module.exports = router;
