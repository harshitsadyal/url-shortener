import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { QrModal } from '../components/QrModal';
import { AuthModal } from '../components/AuthModal';
import { Toast } from '../components/Toast';
import { LogoIcon } from '../components/LogoIcon';
import '../styles/app.css';

export const Dashboard = () => {
    const { user, isAuthenticated, logout } = useAuth();

    // Form inputs
    const [longUrl, setLongUrl] = useState('');
    const [customSlug, setCustomSlug] = useState('');
    const [expiresInDays, setExpiresInDays] = useState('');
    const [loading, setLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState({ text: '', type: '' });

    // Result card state
    const [generatedUrl, setGeneratedUrl] = useState(null);
    const [justCopiedGenerated, setJustCopiedGenerated] = useState(false);

    // Links history state
    const [urls, setUrls] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [fetchingUrls, setFetchingUrls] = useState(false);
    const [copiedCardId, setCopiedCardId] = useState(null);

    // Modals
    const [qrModalData, setQrModalData] = useState({ isOpen: false, url: '', shortCode: '' });
    const [authModalOpen, setAuthModalOpen] = useState(false);

    // Toasts
    const [toasts, setToasts] = useState([]);

    const showToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3500);
    };

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    // Load URLs on mount or when auth changes
    const loadUrls = async () => {
        if (!isAuthenticated) {
            // Check local fallback storage for guest links
            const localSaved = localStorage.getItem('quicklink_guest_urls');
            if (localSaved) {
                try {
                    setUrls(JSON.parse(localSaved));
                } catch {
                    setUrls([]);
                }
            } else {
                setUrls([]);
            }
            return;
        }

        setFetchingUrls(true);
        try {
            const data = await api.getMyUrls();
            setUrls(Array.isArray(data) ? data : []);
        } catch (err) {
            showToast(err.message || 'Could not load your links', 'error');
        } finally {
            setFetchingUrls(false);
        }
    };

    useEffect(() => {
        loadUrls();
    }, [isAuthenticated]);

    // Handle shortening submission
    const handleShorten = async (e) => {
        e.preventDefault();
        setAlertMessage({ text: '', type: '' });
        setGeneratedUrl(null);
        setJustCopiedGenerated(false);

        if (!longUrl.trim()) {
            setAlertMessage({ text: 'Please enter a valid URL', type: 'error' });
            return;
        }

        setLoading(true);
        try {
            const result = await api.shorten(
                longUrl.trim(),
                customSlug.trim(),
                expiresInDays ? Number(expiresInDays) : null
            );

            setGeneratedUrl(result);
            setLongUrl('');
            setCustomSlug('');
            setExpiresInDays('');
            showToast('Short link created successfully! ⚡');

            // If user is guest, save to local fallback list so they can still see it
            if (!isAuthenticated) {
                const guestUrls = JSON.parse(localStorage.getItem('quicklink_guest_urls') || '[]');
                const updated = [result, ...guestUrls.filter((item) => (item.shortCode || item.id) !== (result.shortCode || result.id))];
                localStorage.setItem('quicklink_guest_urls', JSON.stringify(updated));
                setUrls(updated);
            } else {
                loadUrls();
            }
        } catch (err) {
            setAlertMessage({ text: err.message || 'Failed to shorten URL', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // Handle delete URL
    const handleDelete = async (shortCode) => {
        if (!window.confirm(`Are you sure you want to delete /${shortCode}?`)) return;

        try {
            if (isAuthenticated) {
                await api.deleteUrl(shortCode);
            }
            // Update UI list
            const updated = urls.filter((item) => (item.shortCode || item.id) !== shortCode);
            setUrls(updated);

            if (!isAuthenticated) {
                localStorage.setItem('quicklink_guest_urls', JSON.stringify(updated));
            }

            showToast('URL deleted successfully');
        } catch (err) {
            showToast(err.message || 'Failed to delete URL', 'error');
        }
    };

    // Copy helper
    const handleCopy = (text, id = null) => {
        navigator.clipboard.writeText(text);
        if (id) {
            setCopiedCardId(id);
            setTimeout(() => setCopiedCardId(null), 2200);
        } else {
            setJustCopiedGenerated(true);
            setTimeout(() => setJustCopiedGenerated(false), 2200);
        }
        showToast('Copied to clipboard! 📋');
    };

    // Export to CSV
    const exportToCsv = () => {
        if (urls.length === 0) {
            showToast('No URLs to export', 'error');
            return;
        }

        const headers = ['Short Code', 'Short URL', 'Original URL', 'Clicks', 'Created Date'];
        const rows = urls.map((u) => [
            u.shortCode || u.id,
            u.shortUrl,
            `"${(u.longUrl || '').replace(/"/g, '""')}"`,
            u.clicks || 0,
            new Date(u.createdAt).toLocaleString()
        ]);

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `url2Shot_links_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Exported links to CSV!');
    };

    // Filtered URLs based on search query
    const filteredUrls = useMemo(() => {
        if (!searchQuery.trim()) return urls;
        const q = searchQuery.toLowerCase();
        return urls.filter(
            (item) =>
                (item.shortCode && item.shortCode.toLowerCase().includes(q)) ||
                (item.id && item.id.toLowerCase().includes(q)) ||
                (item.longUrl && item.longUrl.toLowerCase().includes(q))
        );
    }, [urls, searchQuery]);

    // Aggregate statistics
    const totalClicks = useMemo(() => {
        return urls.reduce((acc, curr) => acc + (curr.clicks || 0), 0);
    }, [urls]);

    // Domain extractor helper
    const extractDomain = (urlStr) => {
        try {
            const parsed = new URL(urlStr);
            return parsed.hostname.replace('www.', '');
        } catch {
            return 'External Link';
        }
    };

    return (
        <div className="dashboard-page-wrapper">
            {/* ============================================================ */}
            {/*             TOP APP NAVIGATION (COFFEE ESPRESSO)             */}
            {/* ============================================================ */}
            <header className="bitly-navbar">
                <div className="navbar-container">
                    <div className="brand-group">
                        <Link to="/" className="brand-group">
                            <div className="brand-icon-box">
                                <LogoIcon size={20} color="#ffffff" />
                            </div>
                            <span className="brand-name">
                                url<span>2</span>Shot
                            </span>
                        </Link>
                        <span style={{
                            background: 'rgba(200, 122, 62, 0.25)',
                            color: '#f3b07e',
                            border: '1px solid rgba(200, 122, 62, 0.4)',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            padding: '3px 10px',
                            borderRadius: '9999px',
                            marginLeft: '8px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em'
                        }}>
                            Workspace
                        </span>
                    </div>

                    <div className="nav-actions-right">
                        {isAuthenticated ? (
                            <>
                                <span className="nav-user-chip">
                                    👤 {user?.name}
                                </span>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="nav-logout-btn"
                                >
                                    Log out
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setAuthModalOpen(true)}
                                className="nav-pill-orange"
                            >
                                <span>Sign In / Register</span>
                            </button>
                        )}
                        <Link to="/" className="nav-text-btn" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>← Back to Home</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* ============================================================ */}
            {/*                    MAIN DASHBOARD WORKSPACE                  */}
            {/* ============================================================ */}
            <main className="dashboard-main-content">
                {/* Greeting & Summary Stats Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontSize: '1.9rem', color: '#031f39', fontWeight: '900', letterSpacing: '-0.025em' }}>
                            {isAuthenticated ? `Welcome back, ${user?.name}` : 'URL Workspace'}
                        </h1>
                        <p style={{ color: '#475569', fontSize: '0.98rem' }}>
                            Shorten URLs, assign custom aliases, generate QR codes, and analyze real-time link performance.
                        </p>
                    </div>

                    {/* Stats pills */}
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 18px', display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Active Links</span>
                            <span style={{ fontSize: '1.35rem', fontWeight: '900', color: '#031f39' }}>{urls.length}</span>
                        </div>
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 18px', display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Total Clicks</span>
                            <span style={{ fontSize: '1.35rem', fontWeight: '900', color: '#ee6123' }}>{totalClicks}</span>
                        </div>
                    </div>
                </div>

                {/* ============================================================ */}
                {/*                  TOP QUICK-CREATE BAR CARD                   */}
                {/* ============================================================ */}
                <section className="dashboard-create-card">
                    <div className="dashboard-create-header">
                        <h2>Create a short link</h2>
                        <p>Paste any destination URL to generate a high-speed, branded short link.</p>
                    </div>

                    <form onSubmit={handleShorten} className="dashboard-form">
                        <div className="main-input-row">
                            <div className="dash-input-wrapper">
                                <span className="dash-input-icon">🔗</span>
                                <input
                                    type="url"
                                    className="dash-url-input"
                                    placeholder="https://example.com/very/long/destination/url-to-shorten..."
                                    value={longUrl}
                                    onChange={(e) => setLongUrl(e.target.value)}
                                    required
                                    autoComplete="off"
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn-shorten-orange"
                                disabled={loading}
                            >
                                <span>{loading ? 'Creating...' : 'Shorten URL →'}</span>
                            </button>
                        </div>

                        {/* Extra Options: Custom Alias & Expiration */}
                        <div className="options-row-grid">
                            <div className="option-field-group">
                                <label className="option-label">
                                    Custom Back-Half / Alias <span style={{ fontWeight: 400, color: '#64748b' }}>(Optional)</span>
                                </label>
                                <div className="alias-input-box" style={{ background: '#ffffff' }}>
                                    <span className="alias-domain-prefix">url2shot.app/</span>
                                    <input
                                        type="text"
                                        className="alias-text-input"
                                        placeholder="e.g. flash-sale-2026"
                                        value={customSlug}
                                        onChange={(e) => setCustomSlug(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="option-field-group">
                                <label className="option-label">
                                    Link Expiration <span style={{ fontWeight: 400, color: '#64748b' }}>(Optional)</span>
                                </label>
                                <select
                                    className="option-select-box"
                                    value={expiresInDays}
                                    onChange={(e) => setExpiresInDays(e.target.value)}
                                >
                                    <option value="">Never (Permanent Link)</option>
                                    <option value="1">Expires in 24 Hours</option>
                                    <option value="7">Expires in 7 Days</option>
                                    <option value="30">Expires in 30 Days</option>
                                </select>
                            </div>
                        </div>
                    </form>

                    {/* Feedback Alert */}
                    {alertMessage.text && (
                        <div
                            className={`card-alert-box ${alertMessage.type === 'error' ? 'card-alert-error' : ''}`}
                            style={{
                                marginTop: '16px',
                                background: alertMessage.type === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)',
                                color: alertMessage.type === 'error' ? '#b91c1c' : '#065f46',
                                border: `1px solid ${alertMessage.type === 'error' ? 'var(--danger-border)' : 'var(--success-border)'}`
                            }}
                        >
                            <span>{alertMessage.type === 'error' ? '⚠️' : '✓'}</span>
                            <span>{alertMessage.text}</span>
                        </div>
                    )}

                    {/* Instant Result Box */}
                    {generatedUrl && (
                        <div className="instant-result-box" style={{ marginTop: '20px' }}>
                            <div className="result-top-info">
                                <span className="result-badge-success">
                                    <span>✓</span>
                                    <span>Link Shortened Successfully</span>
                                </span>
                                <span className="result-destination-text" title={generatedUrl.longUrl}>
                                    Destination: {generatedUrl.longUrl}
                                </span>
                            </div>

                            <div className="result-link-actions-row">
                                <a
                                    href={generatedUrl.shortUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="result-short-url-mono"
                                >
                                    {generatedUrl.shortUrl}
                                </a>

                                <div className="result-button-group">
                                    <button
                                        type="button"
                                        className={`btn-copy-orange ${justCopiedGenerated ? 'copied' : ''}`}
                                        onClick={() => handleCopy(generatedUrl.shortUrl)}
                                    >
                                        <span>{justCopiedGenerated ? '✓ Copied!' : '📋 Copy'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-qr-action"
                                        onClick={() => setQrModalData({
                                            isOpen: true,
                                            url: generatedUrl.shortUrl,
                                            shortCode: generatedUrl.shortCode || generatedUrl.id
                                        })}
                                    >
                                        <span>📱 QR Code</span>
                                    </button>
                                    <a
                                        href={generatedUrl.shortUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-visit-action"
                                    >
                                        <span>Visit ↗</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* ============================================================ */}
                {/*             LINKS MANAGEMENT SECTION (WHITE CARDS)           */}
                {/* ============================================================ */}
                <section className="links-section">
                    <div className="links-header-bar">
                        <div className="links-title-group">
                            <h2>Your Shortened Links</h2>
                            <span className="link-counter-pill">
                                {filteredUrls.length} {filteredUrls.length === 1 ? 'Link' : 'Links'}
                            </span>
                        </div>

                        {/* Search, CSV & Refresh Toolbar */}
                        <div className="links-toolbar-right">
                            <input
                                type="text"
                                className="links-filter-input"
                                placeholder="🔍 Filter links..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={exportToCsv}
                                className="btn-tool-outline"
                                title="Export links to CSV"
                            >
                                <span>📥</span>
                                <span>Export CSV</span>
                            </button>
                            <button
                                type="button"
                                onClick={loadUrls}
                                className="btn-tool-outline"
                                title="Refresh links list"
                                disabled={fetchingUrls}
                            >
                                <span>{fetchingUrls ? '⌛' : '🔄'}</span>
                                <span>Refresh</span>
                            </button>
                        </div>
                    </div>

                    {/* Links List / Clean White Cards */}
                    <div className="links-cards-container">
                        {filteredUrls.map((item) => {
                            const code = item.shortCode || item.id;
                            const shortLink = item.shortUrl || `${window.location.origin}/${code}`;
                            const isItemCopied = copiedCardId === code;

                            // Device analytics counts
                            const devices = { Desktop: 0, Mobile: 0, Tablet: 0 };
                            if (item.analytics && Array.isArray(item.analytics)) {
                                item.analytics.forEach((a) => {
                                    if (devices[a.device] !== undefined) devices[a.device]++;
                                });
                            }

                            return (
                                <article key={code} className="link-item-card">
                                    <div className="link-card-main">
                                        <div className="link-info-col">
                                            {/* Domain Tag */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <span>🌐</span>
                                                    <span>{extractDomain(item.longUrl)}</span>
                                                </span>
                                            </div>

                                            {/* Clickable Short URL in bold Royal Blue */}
                                            <a
                                                href={shortLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="link-short-url-link"
                                            >
                                                {shortLink}
                                            </a>

                                            {/* Original Full URL */}
                                            <a
                                                href={item.longUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="link-original-url"
                                                title={item.longUrl}
                                            >
                                                <span>↳</span>
                                                <span>{item.longUrl}</span>
                                            </a>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="link-card-actions">
                                            <button
                                                type="button"
                                                className={`btn-card-action btn-copy-card ${isItemCopied ? 'copied' : ''}`}
                                                onClick={() => handleCopy(shortLink, code)}
                                            >
                                                <span>{isItemCopied ? '✓' : '📋'}</span>
                                                <span>{isItemCopied ? 'Copied!' : 'Copy'}</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-card-action btn-qr-card"
                                                onClick={() => setQrModalData({ isOpen: true, url: shortLink, shortCode: code })}
                                            >
                                                <span>📱</span>
                                                <span>QR Code</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="btn-card-action btn-delete-card"
                                                onClick={() => handleDelete(code)}
                                                title="Delete URL"
                                            >
                                                <span>🗑️</span>
                                                <span>Delete</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Card Footer Meta Row */}
                                    <div className="link-card-meta">
                                        <span className="link-clicks-badge">
                                            <span>📊</span>
                                            <span>{item.clicks || 0} {item.clicks === 1 ? 'Click' : 'Clicks'}</span>
                                        </span>

                                        {(item.clicks || 0) > 0 && (
                                            <span className="link-devices-badge">
                                                <span>💻 {devices.Desktop} Desktop</span>
                                                <span style={{ color: '#cbd5e1' }}>•</span>
                                                <span>📱 {devices.Mobile} Mobile</span>
                                            </span>
                                        )}

                                        <span style={{ marginLeft: 'auto', fontSize: '0.84rem', color: '#64748b' }}>
                                            Created: {item.createdAt ? new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}

                        {/* Empty State */}
                        {filteredUrls.length === 0 && (
                            <div className="links-empty-state">
                                <div className="empty-state-icon">🔗</div>
                                <h3 className="empty-state-title">
                                    {searchQuery ? 'No matching links found' : 'No shortened links yet'}
                                </h3>
                                <p className="empty-state-subtitle">
                                    {searchQuery
                                        ? `No results match "${searchQuery}". Clear your search query to see all your links.`
                                        : 'Paste any destination URL in the box above to generate your first trackable short link!'}
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* ============================================================ */}
            {/*                         MODALS & TOAST                       */}
            {/* ============================================================ */}
            <QrModal
                isOpen={qrModalData.isOpen}
                onClose={() => setQrModalData({ isOpen: false, url: '', shortCode: '' })}
                url={qrModalData.url}
                shortCode={qrModalData.shortCode}
            />

            <AuthModal
                isOpen={authModalOpen}
                onClose={() => setAuthModalOpen(false)}
                onSuccess={(msg) => {
                    showToast(msg);
                    loadUrls();
                }}
            />

            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};
