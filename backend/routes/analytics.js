const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
    getAnalytics,
    trackEvent,
    getUserAnalytics,
    getProjectAnalytics
} = require('../controllers/analyticsController');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', authorize('admin'), getAnalytics);
router.post('/track', trackEvent);
router.get('/user', getUserAnalytics);
router.get('/project/:id', getProjectAnalytics);

module.exports = router; 