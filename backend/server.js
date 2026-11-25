const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables from backend/.env or root .env
if (fs.existsSync(path.join(__dirname, '.env'))) {
    dotenv.config({ path: path.join(__dirname, '.env') });
} else {
    dotenv.config();
}

// Connect to MongoDB
const connectDB = require('./config/db');
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/urls', require('./routes/urlRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve built React frontend static files if available
const frontendDist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
}

// Core URL Redirection Handler (Matches /:code or /:customSlug)
const { handleRedirect } = require('./controllers/urlController');
app.get('/:code', handleRedirect);

// SPA fallback for React Router (e.g. /app, /landing, etc.)
if (fs.existsSync(frontendDist)) {
    app.use((req, res) => {
        res.sendFile(path.join(frontendDist, 'index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`🚀 url2Shot Full-Stack Server running on port ${PORT}`);
    console.log(`🔗 Web App: http://localhost:${PORT}`);
    console.log(`📡 API Base: http://localhost:${PORT}/api`);
});
