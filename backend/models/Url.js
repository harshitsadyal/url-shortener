const mongoose = require('mongoose');

const ClickAnalyticsSchema = new mongoose.Schema({
    timestamp: {
        type: Date,
        default: Date.now
    },
    device: {
        type: String,
        enum: ['Desktop', 'Mobile', 'Tablet', 'Other'],
        default: 'Desktop'
    },
    browser: {
        type: String,
        default: 'Unknown'
    },
    referrer: {
        type: String,
        default: 'Direct'
    }
});

const UrlSchema = new mongoose.Schema(
    {
        shortCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true
        },
        longUrl: {
            type: String,
            required: [true, 'Please provide a valid long URL'],
            trim: true
        },
        customSlug: {
            type: String,
            trim: true,
            sparse: true,
            index: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
            index: true
        },
        clicks: {
            type: Number,
            default: 0
        },
        analytics: [ClickAnalyticsSchema],
        expiresAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Url', UrlSchema);
