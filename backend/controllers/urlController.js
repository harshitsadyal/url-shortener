const { nanoid } = require('nanoid');
const Url = require('../models/Url');

// Helper to format long URL
const formatUrl = (url) => {
    let formatted = url.trim();
    if (!/^https?:\/\//i.test(formatted)) {
        formatted = 'https://' + formatted;
    }
    return formatted;
};

// Helper to detect device and browser from User-Agent
const parseUserAgent = (userAgent = '') => {
    let device = 'Desktop';
    if (/tablet|ipad|playbook|silk/i.test(userAgent)) {
        device = 'Tablet';
    } else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile|wpdesktop/i.test(userAgent)) {
        device = 'Mobile';
    }

    let browser = 'Unknown';
    if (/edg/i.test(userAgent)) browser = 'Edge';
    else if (/chrome|crios/i.test(userAgent)) browser = 'Chrome';
    else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox';
    else if (/safari/i.test(userAgent)) browser = 'Safari';
    else if (/opera|opr/i.test(userAgent)) browser = 'Opera';

    return { device, browser };
};

/**
 * @desc    Create a new shortened URL (supports custom slug and optional expiry)
 * @route   POST /api/urls/shorten
 * @access  Public / Optional Auth
 */
const shortenUrl = async (req, res) => {
    try {
        const { longUrl, customSlug, expiresInDays } = req.body;

        if (!longUrl) {
            return res.status(400).json({ error: 'Please provide a valid URL' });
        }

        const formattedUrl = formatUrl(longUrl);

        // Validate URL format
        try {
            new URL(formattedUrl);
        } catch (err) {
            return res.status(400).json({ error: 'Invalid URL format' });
        }

        let shortCode;

        // Custom slug handling
        if (customSlug && customSlug.trim() !== '') {
            const cleanSlug = customSlug.trim().toLowerCase();
            // Slug validation (alphanumeric and dashes only, 3-30 chars)
            if (!/^[a-z0-9-_]{3,30}$/.test(cleanSlug)) {
                return res.status(400).json({
                    error: 'Custom alias must be 3-30 characters (alphanumeric, dashes, underscores)'
                });
            }

            // Check if slug is already taken
            const existingSlug = await Url.findOne({
                $or: [{ shortCode: cleanSlug }, { customSlug: cleanSlug }]
            });

            if (existingSlug) {
                return res.status(400).json({ error: 'This custom alias is already taken. Try another!' });
            }

            shortCode = cleanSlug;
        } else {
            // Generate unique 6-character short code
            let isUnique = false;
            while (!isUnique) {
                shortCode = nanoid(6);
                const existing = await Url.findOne({ shortCode });
                if (!existing) isUnique = true;
            }
        }

        // Calculate expiration date if requested
        let expiresAt = null;
        if (expiresInDays && Number(expiresInDays) > 0) {
            expiresAt = new Date(Date.now() + Number(expiresInDays) * 24 * 60 * 60 * 1000);
        }

        // Create URL document in MongoDB
        const newUrl = await Url.create({
            shortCode,
            longUrl: formattedUrl,
            customSlug: customSlug ? customSlug.trim().toLowerCase() : undefined,
            user: req.user ? req.user._id : null,
            expiresAt
        });

        const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

        res.status(201).json({
            success: true,
            id: newUrl.shortCode,
            shortCode: newUrl.shortCode,
            longUrl: newUrl.longUrl,
            shortUrl: `${baseUrl}/${newUrl.shortCode}`,
            clicks: newUrl.clicks,
            expiresAt: newUrl.expiresAt,
            createdAt: newUrl.createdAt
        });
    } catch (error) {
        console.error('Shorten error:', error);
        res.status(500).json({ error: error.message || 'Error shortening URL' });
    }
};

/**
 * @desc    Get all URLs created by the logged-in user
 * @route   GET /api/urls/my-urls
 * @access  Private
 */
const getMyUrls = async (req, res) => {
    try {
        const urls = await Url.find({ user: req.user._id }).sort({ createdAt: -1 });
        const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

        const formattedUrls = urls.map((url) => ({
            id: url.shortCode,
            shortCode: url.shortCode,
            longUrl: url.longUrl,
            shortUrl: `${baseUrl}/${url.shortCode}`,
            clicks: url.clicks,
            createdAt: url.createdAt,
            expiresAt: url.expiresAt,
            analytics: url.analytics
        }));

        res.status(200).json(formattedUrls);
    } catch (error) {
        console.error('Fetch URLs error:', error);
        res.status(500).json({ error: 'Server error fetching your URLs' });
    }
};

/**
 * @desc    Delete a shortened URL
 * @route   DELETE /api/urls/:code
 * @access  Private
 */
const deleteUrl = async (req, res) => {
    try {
        const { code } = req.params;

        const url = await Url.findOne({
            $or: [{ shortCode: code }, { customSlug: code }]
        });

        if (!url) {
            return res.status(404).json({ error: 'URL not found' });
        }

        // Check ownership if user is logged in
        if (url.user && url.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'You are not authorized to delete this URL' });
        }

        await Url.findByIdAndDelete(url._id);
        res.status(200).json({ success: true, message: 'URL successfully deleted' });
    } catch (error) {
        console.error('Delete URL error:', error);
        res.status(500).json({ error: 'Server error deleting URL' });
    }
};

/**
 * @desc    Get click analytics breakdown for a specific URL
 * @route   GET /api/urls/analytics/:code
 * @access  Public / Private
 */
const getUrlAnalytics = async (req, res) => {
    try {
        const { code } = req.params;

        const url = await Url.findOne({
            $or: [{ shortCode: code }, { customSlug: code }]
        });

        if (!url) {
            return res.status(404).json({ error: 'URL not found' });
        }

        // Calculate device breakdown
        const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0, Other: 0 };
        url.analytics.forEach((item) => {
            const dev = item.device || 'Other';
            deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;
        });

        res.status(200).json({
            shortCode: url.shortCode,
            longUrl: url.longUrl,
            totalClicks: url.clicks,
            deviceStats: deviceCounts,
            recentClicks: url.analytics.slice(-10).reverse()
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching analytics' });
    }
};

/**
 * @desc    Redirect to Long URL and track clicks & analytics
 * @route   GET /:code
 * @access  Public
 */
const handleRedirect = async (req, res, next) => {
    try {
        const { code } = req.params;

        // Skip internal or reserved frontend routes
        if (['api', 'favicon.ico', 'static', 'assets', 'app', 'dashboard', 'landing'].includes(code)) {
            return next ? next() : res.status(404).end();
        }

        const url = await Url.findOne({
            $or: [{ shortCode: code }, { customSlug: code }]
        });

        if (!url) {
            return next ? next() : res.status(404).send(`
                <html>
                    <head><title>404 - Link Not Found</title></head>
                    <body style="font-family: sans-serif; text-align: center; padding: 50px; background: #0f172a; color: #fff;">
                        <h1 style="color: #ef4444;">Link Not Found</h1>
                        <p>The shortened URL <strong>${code}</strong> does not exist or may have been deleted.</p>
                        <a href="/" style="color: #6366f1; text-decoration: none;">← Back to Home</a>
                    </body>
                </html>
            `);
        }

        // Check if expired
        if (url.expiresAt && new Date() > new Date(url.expiresAt)) {
            return res.status(410).send(`
                <html>
                    <head><title>Link Expired</title></head>
                    <body style="font-family: sans-serif; text-align: center; padding: 50px; background: #0f172a; color: #fff;">
                        <h1 style="color: #f59e0b;">Link Expired</h1>
                        <p>This shortened link has expired and is no longer active.</p>
                        <a href="/" style="color: #6366f1; text-decoration: none;">← Back to Home</a>
                    </body>
                </html>
            `);
        }

        // Parse user-agent for device & browser
        const userAgent = req.headers['user-agent'] || '';
        const { device, browser } = parseUserAgent(userAgent);
        const referrer = req.headers['referer'] || req.headers['referrer'] || 'Direct';

        // Increment clicks and record analytics asynchronously
        url.clicks += 1;
        url.analytics.push({
            timestamp: new Date(),
            device,
            browser,
            referrer
        });
        await url.save();

        // Perform HTTP 302 Found redirect
        return res.redirect(url.longUrl);
    } catch (error) {
        console.error('Redirect error:', error);
        res.status(500).send('Server Error during redirect');
    }
};

module.exports = {
    shortenUrl,
    getMyUrls,
    deleteUrl,
    getUrlAnalytics,
    handleRedirect
};
