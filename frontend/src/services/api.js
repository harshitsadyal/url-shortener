// API Service Layer
export const getAuthHeaders = () => {
    const token = localStorage.getItem('quicklink_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
    // Shorten URL (supports guest and authenticated users, plus custom slug)
    shorten: async (longUrl, customSlug = '', expiresInDays = null) => {
        const headers = {
            'Content-Type': 'application/json',
            ...getAuthHeaders()
        };

        const payload = { longUrl };
        if (customSlug && customSlug.trim()) {
            payload.customSlug = customSlug.trim();
        }
        if (expiresInDays) {
            payload.expiresInDays = expiresInDays;
        }

        const res = await fetch('/api/urls/shorten', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to shorten link');
        return data;
    },

    // Fetch URLs for authenticated user
    getMyUrls: async () => {
        const headers = {
            ...getAuthHeaders()
        };

        const res = await fetch('/api/urls/my-urls', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch URLs');
        return data;
    },

    // Delete a shortened URL
    deleteUrl: async (code) => {
        const headers = {
            ...getAuthHeaders()
        };

        const res = await fetch(`/api/urls/${code}`, {
            method: 'DELETE',
            headers
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete URL');
        return data;
    },

    // Fetch URL Analytics
    getAnalytics: async (code) => {
        const res = await fetch(`/api/urls/analytics/${code}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch analytics');
        return data;
    }
};
