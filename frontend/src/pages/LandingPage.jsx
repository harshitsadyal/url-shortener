import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AuthModal } from '../components/AuthModal';
import { AboutModal, ContactModal } from '../components/InfoModals';
import { QrModal } from '../components/QrModal';
import { Toast } from '../components/Toast';
import { LogoIcon } from '../components/LogoIcon';
import '../styles/landing.css';

export const LandingPage = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    // Modals
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authModalMode, setAuthModalMode] = useState('login');
    const [aboutModalOpen, setAboutModalOpen] = useState(false);
    const [contactModalOpen, setContactModalOpen] = useState(false);
    const [qrModalData, setQrModalData] = useState({ isOpen: false, url: '', shortCode: '' });

    // Hero interactive shortener card state
    const [activeTab, setActiveTab] = useState('short-link'); // 'short-link' | 'custom-alias' | 'qr-code'
    const [inlineUrl, setInlineUrl] = useState('');
    const [inlineAlias, setInlineAlias] = useState('');
    const [inlineResult, setInlineResult] = useState(null);
    const [inlineError, setInlineError] = useState('');
    const [inlineLoading, setInlineLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    // Recent links preview list (from localStorage or recently shortened in session)
    const [recentLinks, setRecentLinks] = useState([]);

    // Toast state
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        // Load recent links from storage
        try {
            const saved = localStorage.getItem('quicklink_guest_urls');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    setRecentLinks(parsed.slice(0, 4));
                }
            }
        } catch (e) {
            console.error('Failed to parse recent links', e);
        }
    }, []);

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

    const handleOpenAuth = (mode = 'login') => {
        setAuthModalMode(mode);
        setAuthModalOpen(true);
    };

    const handleHeroShorten = async (e) => {
        e.preventDefault();
        setInlineError('');
        setInlineResult(null);
        setCopied(false);

        if (!inlineUrl.trim()) {
            setInlineError('Please enter a valid URL to shorten');
            return;
        }

        setInlineLoading(true);
        try {
            const aliasToSend = inlineAlias.trim() || '';
            const data = await api.shorten(inlineUrl.trim(), aliasToSend);
            setInlineResult(data);
            showToast('Short link generated successfully! ⚡');

            // Save to recent links
            const currentRecent = JSON.parse(localStorage.getItem('quicklink_guest_urls') || '[]');
            const updated = [data, ...currentRecent.filter((item) => (item.shortCode || item.id) !== (data.shortCode || data.id))];
            localStorage.setItem('quicklink_guest_urls', JSON.stringify(updated));
            setRecentLinks(updated.slice(0, 4));
        } catch (err) {
            setInlineError(err.message || 'Failed to shorten URL');
        } finally {
            setInlineLoading(false);
        }
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        showToast('Copied to clipboard! 📋');
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f4f6fa' }}>
            {/* ============================================================ */}
            {/*                     TOP NAVBAR (COFFEE STYLE)                */}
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
                    </div>

                    <nav className="nav-center-menu">
                        <ul className="nav-links-center">
                            <li><a href="#features" className="nav-link">Features</a></li>
                            <li><a href="#how-it-works" className="nav-link">How it Works</a></li>
                            <li><a href="#analytics" className="nav-link">Analytics</a></li>
                            <li>
                                <button type="button" onClick={() => setAboutModalOpen(true)} className="nav-link" style={{ background: 'none' }}>
                                    About
                                </button>
                            </li>
                            <li>
                                <button type="button" onClick={() => setContactModalOpen(true)} className="nav-link" style={{ background: 'none' }}>
                                    Contact
                                </button>
                            </li>
                        </ul>
                    </nav>

                    <div className="nav-actions-right">
                        {isAuthenticated ? (
                            <>
                                <span className="nav-user-chip">
                                    👤 {user?.name || 'User'}
                                </span>
                                <button type="button" onClick={logout} className="nav-logout-btn">
                                    Log out
                                </button>
                                <Link to="/app" className="nav-pill-orange">
                                    <span>Dashboard</span>
                                    <span>→</span>
                                </Link>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => handleOpenAuth('login')}
                                    className="nav-text-btn"
                                >
                                    Log in
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleOpenAuth('register')}
                                    className="nav-pill-orange"
                                >
                                    <span>Sign up Free</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* ============================================================ */}
            {/*                 HERO SECTION (DEEP MIDNIGHT NAVY)            */}
            {/* ============================================================ */}
            <section className="hero-wrapper">
                <div className="hero-grid-bg"></div>
                <div className="hero-glow-orb hero-glow-left"></div>
                <div className="hero-glow-orb hero-glow-right"></div>

                <div className="hero-content">
                    <div className="hero-badge-pill">
                        <span>⚡</span>
                        <span>Next-Gen URL Redirection & Link Management</span>
                    </div>

                    <h1 className="hero-title">
                        Build stronger digital connections.<br />
                        <span className="hero-title-accent">Shorten, share, and track every link in seconds.</span>
                    </h1>

                    <p className="hero-subtitle">
                        Create clean, memorable short links and custom aliases with espresso-fast 302 redirects.
                        Track clicks in real-time, generate downloadable QR codes, and measure audience engagement.
                    </p>

                    {/* ============================================================ */}
                    {/*         EMBEDDED INTERACTIVE SHORTENER CARD (CENTERPIECE)     */}
                    {/* ============================================================ */}
                    <div className="hero-card-container">
                        <div className="shortener-elevated-card">
                            {/* Card Tabs */}
                            <div className="shortener-tabs">
                                <button
                                    type="button"
                                    className={`shortener-tab-btn ${activeTab === 'short-link' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('short-link')}
                                >
                                    <span>🔗</span>
                                    <span>Short link</span>
                                </button>
                                <button
                                    type="button"
                                    className={`shortener-tab-btn ${activeTab === 'custom-alias' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('custom-alias')}
                                >
                                    <span>✨</span>
                                    <span>Custom alias</span>
                                </button>
                                <button
                                    type="button"
                                    className={`shortener-tab-btn ${activeTab === 'qr-code' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('qr-code')}
                                >
                                    <span>📱</span>
                                    <span>QR Code</span>
                                </button>
                            </div>

                            {/* Card Form */}
                            <form onSubmit={handleHeroShorten} className="shortener-card-form">
                                <div className="input-label-row">
                                    <label htmlFor="heroUrlInput" className="input-label">
                                        Paste your long link here
                                    </label>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                        Supports https://, http://, and parameters
                                    </span>
                                </div>

                                <div className="input-field-group">
                                    <span className="input-icon-prefix">🔗</span>
                                    <input
                                        type="url"
                                        id="heroUrlInput"
                                        className="hero-url-input"
                                        placeholder="https://example.com/long-url-with-heavy-query-params..."
                                        value={inlineUrl}
                                        onChange={(e) => setInlineUrl(e.target.value)}
                                        required
                                        autoComplete="off"
                                    />
                                    {inlineUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setInlineUrl('')}
                                            style={{ padding: '0 12px', color: '#94a3b8', fontSize: '1.1rem' }}
                                            title="Clear"
                                        >
                                            &times;
                                        </button>
                                    )}
                                </div>

                                {/* Custom alias option (always visible or highlighted when custom-alias tab is active) */}
                                <div className="custom-alias-row">
                                    <div>
                                        <label className="input-label" style={{ display: 'block', marginBottom: '6px' }}>
                                            Custom back-half / alias <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional)</span>
                                        </label>
                                        <div className="alias-input-box">
                                            <span className="alias-domain-prefix">url2shot.app/</span>
                                            <input
                                                type="text"
                                                className="alias-text-input"
                                                placeholder="custom-back-half"
                                                value={inlineAlias}
                                                onChange={(e) => setInlineAlias(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label" style={{ display: 'block', marginBottom: '6px' }}>
                                            Link Feature Preset
                                        </label>
                                        <div className="alias-input-box" style={{ padding: '0 10px', height: '46px' }}>
                                            <span style={{ fontSize: '0.86rem', color: '#475569', fontWeight: 600 }}>
                                                {activeTab === 'qr-code' ? '📱 Instant Vector QR' : activeTab === 'custom-alias' ? '🏷️ Branded Slug' : '⚡ High-Speed Redirect'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Orange Hero Action Button */}
                                <button
                                    type="submit"
                                    className="hero-submit-btn"
                                    disabled={inlineLoading}
                                >
                                    <span>{inlineLoading ? 'Generating your link...' : 'Get your link for free →'}</span>
                                </button>
                            </form>

                            {/* Error Alert */}
                            {inlineError && (
                                <div className="card-alert-box card-alert-error" style={{ marginTop: '14px' }}>
                                    <span>⚠️</span>
                                    <span>{inlineError}</span>
                                </div>
                            )}

                            {/* Instant Result Box Inside Hero Card */}
                            {inlineResult && (
                                <div className="instant-result-box">
                                    <div className="result-top-info">
                                        <span className="result-badge-success">
                                            <span>✓</span>
                                            <span>Short Link Ready</span>
                                        </span>
                                        <span className="result-destination-text" title={inlineResult.longUrl}>
                                            Destination: {inlineResult.longUrl}
                                        </span>
                                    </div>

                                    <div className="result-link-actions-row">
                                        <a
                                            href={inlineResult.shortUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="result-short-url-mono"
                                        >
                                            {inlineResult.shortUrl}
                                        </a>

                                        <div className="result-button-group">
                                            <button
                                                type="button"
                                                className={`btn-copy-orange ${copied ? 'copied' : ''}`}
                                                onClick={() => handleCopy(inlineResult.shortUrl)}
                                            >
                                                <span>{copied ? '✓ Copied!' : '📋 Copy'}</span>
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-qr-action"
                                                onClick={() => setQrModalData({
                                                    isOpen: true,
                                                    url: inlineResult.shortUrl,
                                                    shortCode: inlineResult.shortCode || inlineResult.id
                                                })}
                                            >
                                                <span>📱 QR Code</span>
                                            </button>
                                            <a
                                                href={inlineResult.shortUrl}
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
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/*       FEATURE & STATS SECTION (LIGHT BACKGROUND #f4f6fa)     */}
            {/* ============================================================ */}
            <section className="features-section" id="features">
                <div className="features-container">
                    <div className="section-header-centered">
                        <span className="section-pill-tag">Comprehensive Link Management</span>
                        <h2 className="section-heading-dark">More than just a link shortener</h2>
                        <p className="section-description">
                            Empower your digital campaigns with high-impact custom links, dynamic vector QR codes,
                            and transparent real-time click measurement.
                        </p>
                    </div>

                    {/* Clean 3-Column White Feature Cards */}
                    <div className="features-grid-3col">
                        <div className="feature-box-card">
                            <div className="feature-icon-badge icon-badge-orange">
                                <span>🏷️</span>
                            </div>
                            <h3 className="feature-card-title">Custom Branded Links</h3>
                            <p className="feature-card-desc">
                                Replace messy, anonymous auto-generated strings with recognizable custom aliases.
                                Branded vanity URLs build trust and significantly increase click-through rates.
                            </p>
                        </div>

                        <div className="feature-box-card">
                            <div className="feature-icon-badge icon-badge-blue">
                                <span>📈</span>
                            </div>
                            <h3 className="feature-card-title">Real-Time Click Analytics</h3>
                            <p className="feature-card-desc">
                                Inspect every click the moment it occurs. Track audience devices (Desktop vs. Mobile),
                                referral timestamps, and live counts directly backed by MongoDB Atlas.
                            </p>
                        </div>

                        <div className="feature-box-card">
                            <div className="feature-icon-badge icon-badge-orange">
                                <span>📱</span>
                            </div>
                            <h3 className="feature-card-title">Instant QR Codes</h3>
                            <p className="feature-card-desc">
                                Generate crisp, scannable QR codes for every shortened link with one click.
                                Download them instantly as high-resolution PNGs for print, packaging, and presentations.
                            </p>
                        </div>
                    </div>

                    {/* How it Works 3-Step Flow */}
                    <div id="how-it-works" style={{ marginBottom: '64px' }}>
                        <div className="section-header-centered" style={{ marginBottom: '36px' }}>
                            <span className="section-pill-tag" style={{ backgroundColor: 'var(--bitly-orange-light)', color: 'var(--bitly-orange)' }}>
                                Simple & Intuitive Workflow
                            </span>
                            <h2 className="section-heading-dark">How url2Shot Works in 3 Steps</h2>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px', position: 'relative' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#031f39', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', marginBottom: '16px' }}>
                                    1
                                </div>
                                <h4 style={{ fontSize: '1.2rem', color: '#031f39', marginBottom: '8px' }}>Paste Long URL</h4>
                                <p style={{ color: '#475569', fontSize: '0.92rem' }}>
                                    Enter any long web address into our elevated centerpiece card or dashboard quick-create bar.
                                </p>
                            </div>

                            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px', position: 'relative' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ee6123', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', marginBottom: '16px' }}>
                                    2
                                </div>
                                <h4 style={{ fontSize: '1.2rem', color: '#031f39', marginBottom: '8px' }}>Customize & Shorten</h4>
                                <p style={{ color: '#475569', fontSize: '0.92rem' }}>
                                    Add an optional custom alias like /my-promo and set optional link expiration rules.
                                </p>
                            </div>

                            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px', position: 'relative' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#2a5bd7', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', marginBottom: '16px' }}>
                                    3
                                </div>
                                <h4 style={{ fontSize: '1.2rem', color: '#031f39', marginBottom: '8px' }}>Share & Monitor</h4>
                                <p style={{ color: '#475569', fontSize: '0.92rem' }}>
                                    Copy the short link or download the vector QR code. Monitor every hit in your dashboard.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Clean Live Recent Links / Dashboard Preview replacing the broken mockup */}
                    <div id="analytics" className="dashboard-preview-card">
                        <div className="dashboard-preview-header">
                            <div className="preview-window-dots">
                                <span className="preview-dot dot-red"></span>
                                <span className="preview-dot dot-yellow"></span>
                                <span className="preview-dot dot-green"></span>
                            </div>
                            <div className="preview-title-bar">
                                <span>🔒</span>
                                <span>https://url2shot.app/app/live-preview</span>
                            </div>
                            <Link to="/app" style={{ color: 'var(--bitly-blue)', fontWeight: '700', fontSize: '0.88rem' }}>
                                Open Full Dashboard ↗
                            </Link>
                        </div>

                        <div className="preview-body-content">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.35rem', color: '#031f39', fontWeight: '800' }}>
                                        {recentLinks.length > 0 ? 'Your Recent Short Links' : 'Live Dashboard Preview'}
                                    </h3>
                                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                                        {recentLinks.length > 0
                                            ? 'Links shortened in this browser session. Sign up to save them forever.'
                                            : 'See how short links and click metrics appear in your management console.'}
                                    </p>
                                </div>
                                <Link to="/app" className="btn-shorten-orange" style={{ padding: '8px 18px', fontSize: '0.88rem' }}>
                                    Manage Links
                                </Link>
                            </div>

                            {/* Recent Links or Demo Items */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {(recentLinks.length > 0 ? recentLinks : [
                                    {
                                        id: 'demo-launch',
                                        shortCode: 'launch-2026',
                                        shortUrl: `${window.location.origin}/launch-2026`,
                                        longUrl: 'https://github.com/expressjs/express/releases/tag/v5.0.0',
                                        clicks: 142,
                                        createdAt: new Date().toISOString()
                                    },
                                    {
                                        id: 'demo-portfolio',
                                        shortCode: 'my-portfolio',
                                        shortUrl: `${window.location.origin}/my-portfolio`,
                                        longUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
                                        clicks: 89,
                                        createdAt: new Date(Date.now() - 86400000).toISOString()
                                    }
                                ]).map((item) => {
                                    const code = item.shortCode || item.id;
                                    const short = item.shortUrl || `${window.location.origin}/${code}`;
                                    return (
                                        <div
                                            key={code}
                                            style={{
                                                background: '#f8fafc',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '12px',
                                                padding: '16px 20px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                flexWrap: 'wrap',
                                                gap: '12px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '60%' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <a
                                                        href={short}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--bitly-blue)', fontSize: '1.05rem' }}
                                                    >
                                                        /{code}
                                                    </a>
                                                    <span style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.75rem', fontWeight: '700', padding: '2px 8px', borderRadius: '9999px' }}>
                                                        {item.clicks || 0} clicks
                                                    </span>
                                                </div>
                                                <span style={{ fontSize: '0.85rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.longUrl}>
                                                    {item.longUrl}
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    className="btn-card-action btn-copy-card"
                                                    onClick={() => handleCopy(short)}
                                                >
                                                    📋 Copy
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-card-action btn-qr-card"
                                                    onClick={() => setQrModalData({ isOpen: true, url: short, shortCode: code })}
                                                >
                                                    📱 QR
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Performance Metrics Bar */}
                            <div className="stats-highlight-row">
                                <div className="stat-item">
                                    <span className="stat-metric">&lt; 5ms</span>
                                    <span className="stat-label">Express Redirection Speed</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-metric">99.9%</span>
                                    <span className="stat-label">MongoDB Atlas High Availability</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-metric">100%</span>
                                    <span className="stat-label">Real-Time Click Tracking</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/*                    FOOTER (DEEP NAVY STYLE)                  */}
            {/* ============================================================ */}
            <footer className="bitly-footer-dark">
                <div className="footer-inner-content">
                    <div className="footer-top-row">
                        <div className="brand-group">
                            <div className="brand-icon-box" style={{ width: '32px', height: '32px' }}>
                                <LogoIcon size={18} color="#ffffff" />
                            </div>
                            <span className="brand-name" style={{ fontSize: '1.3rem' }}>
                                url<span>2</span>Shot
                            </span>
                        </div>

                        <div className="footer-links-row">
                            <Link to="/app" className="footer-link-item">Dashboard</Link>
                            <a href="#features" className="footer-link-item">Features</a>
                            <a href="#how-it-works" className="footer-link-item">How it Works</a>
                            <button
                                type="button"
                                onClick={() => setAboutModalOpen(true)}
                                className="footer-link-item"
                                style={{ background: 'none' }}
                            >
                                About
                            </button>
                            <button
                                type="button"
                                onClick={() => setContactModalOpen(true)}
                                className="footer-link-item"
                                style={{ background: 'none' }}
                            >
                                Contact
                            </button>
                        </div>
                    </div>

                    <div className="footer-bottom-copy">
                        <p>© 2026 url2Shot. Built with modern high-contrast MERN architecture.</p>
                        <p>Bitly-Inspired Modern UI • All backend APIs & auth fully integrated</p>
                    </div>
                </div>
            </footer>

            {/* Modals */}
            <AuthModal
                isOpen={authModalOpen}
                initialMode={authModalMode}
                onClose={() => setAuthModalOpen(false)}
                onSuccess={(msg) => showToast(msg)}
            />
            <AboutModal
                isOpen={aboutModalOpen}
                onClose={() => setAboutModalOpen(false)}
            />
            <ContactModal
                isOpen={contactModalOpen}
                onClose={() => setContactModalOpen(false)}
            />
            <QrModal
                isOpen={qrModalData.isOpen}
                onClose={() => setQrModalData({ isOpen: false, url: '', shortCode: '' })}
                url={qrModalData.url}
                shortCode={qrModalData.shortCode}
            />

            {/* Toast Notifications */}
            <Toast toasts={toasts} removeToast={removeToast} />
        </div>
    );
};
