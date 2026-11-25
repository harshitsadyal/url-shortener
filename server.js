const express = require('express');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'urls.json');

// --- Middleware ---
// Parse incoming JSON payloads for POST requests
app.use(express.json());

// Serve static frontend assets (CSS, JS, images) without automatic index.html
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Helper function to read URLs from JSON file
function readUrls() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, JSON.stringify([]));
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        console.error('Error reading URLs file:', err);
        return [];
    }
}

// Helper function to write URLs to JSON file
function writeUrls(urls) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(urls, null, 2));
    } catch (err) {
        console.error('Error saving URLs file:', err);
    }
}

// ==========================================
//              PAGE ROUTES
// ==========================================

// Dedicated Landing Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'landing.html'));
});

app.get('/landing', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'landing.html'));
});

// Dedicated App Dashboard (URL Shortener Workspace)
app.get('/app', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

// ==========================================
//              API ROUTES
// ==========================================

/**
 * 1. POST /api/shorten
 * Creates a new shortened URL
 * Request Body: { "longUrl": "https://..." }
 */
app.post('/api/shorten', (req, res) => {
    const { longUrl } = req.body;

    // Validation: Check if longUrl is provided
    if (!longUrl) {
        return res.status(400).json({ error: 'Please provide a valid URL' });
    }

    // Validation: URL format check
    let formattedUrl = longUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = 'https://' + formattedUrl;
    }

    try {
        new URL(formattedUrl);
    } catch (err) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    const urls = readUrls();

    // Check if the URL already exists in database
    const existing = urls.find((item) => item.longUrl === formattedUrl);
    if (existing) {
        return res.status(200).json(existing);
    }

    // Generate unique 6-character short code
    const shortCode = nanoid(6);

    const newUrlEntry = {
        id: shortCode,
        longUrl: formattedUrl,
        shortUrl: `http://localhost:${PORT}/${shortCode}`,
        clicks: 0,
        createdAt: new Date().toISOString()
    };

    urls.unshift(newUrlEntry);
    writeUrls(urls);

    // Return 201 Created status
    res.status(201).json(newUrlEntry);
});

/**
 * 2. GET /api/urls
 * Returns all shortened URLs for displaying in the DOM table/history
 */
app.get('/api/urls', (req, res) => {
    const urls = readUrls();
    res.status(200).json(urls);
});

/**
 * 3. DELETE /api/urls/:code
 * Deletes a shortened URL by its short code
 */
app.delete('/api/urls/:code', (req, res) => {
    const { code } = req.params;
    const urls = readUrls();
    const filteredUrls = urls.filter((item) => item.id !== code);

    if (urls.length === filteredUrls.length) {
        return res.status(404).json({ error: 'Short URL not found' });
    }

    writeUrls(filteredUrls);
    res.status(200).json({ message: 'URL successfully deleted' });
});

/**
 * 4. GET /:code
 * The core URL redirect: matches the short code and redirects to longUrl
 */
app.get('/:code', (req, res) => {
    const { code } = req.params;

    // Ignore reserved paths
    if (['app', 'landing', 'favicon.ico', 'api'].includes(code)) {
        return res.status(404).end();
    }

    const urls = readUrls();
    const entry = urls.find((item) => item.id === code);

    if (entry) {
        entry.clicks = (entry.clicks || 0) + 1;
        writeUrls(urls);
        // Redirect to destination URL
        return res.redirect(entry.longUrl);
    }

    // If code doesn't exist, return 404 page
    res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Link Not Found</title>
            <style>
                body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 90vh; background: #ffffff; color: #1e3a8a; }
                h1 { font-size: 3rem; margin-bottom: 0.5rem; color: #ef4444; }
                a { color: #2563eb; text-decoration: none; font-weight: bold; }
            </style>
        </head>
        <body>
            <h1>404</h1>
            <p>Oops! The shortened link you are looking for does not exist.</p>
            <p><a href="/">← Go back home</a></p>
        </body>
        </html>
    `);
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
