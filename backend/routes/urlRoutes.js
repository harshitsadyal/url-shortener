const express = require('express');
const router = express.Router();
const {
    shortenUrl,
    getMyUrls,
    deleteUrl,
    getUrlAnalytics
} = require('../controllers/urlController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.post('/shorten', optionalAuth, shortenUrl);
router.get('/my-urls', protect, getMyUrls);
router.delete('/:code', protect, deleteUrl);
router.get('/analytics/:code', getUrlAnalytics);

module.exports = router;
