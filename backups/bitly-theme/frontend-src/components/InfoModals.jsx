import React from 'react';

export const AboutModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="modal-overlay-backdrop" onClick={onClose}>
            <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-row">
                    <h3>About url2Shot</h3>
                    <button type="button" className="modal-close-icon-btn" onClick={onClose}>&times;</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.95rem', lineHeight: '1.6' }}>
                    <p>
                        <strong>url2Shot</strong> is a modern high-contrast URL shortening and engagement platform engineered with Bitly-inspired UX and full-stack MERN architecture.
                    </p>
                    <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ color: '#031f39', fontSize: '1rem', marginBottom: '8px' }}>Key Architecture:</h4>
                        <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', color: '#475569' }}>
                            <li><strong>Frontend:</strong> React 19, Vite, Client-Side Routing & Bitly Design System.</li>
                            <li><strong>Backend:</strong> Express.js HTTP 302 Redirection engine with &lt; 5ms latency.</li>
                            <li><strong>Database:</strong> MongoDB Atlas Cloud with Mongoose schemas and indexes.</li>
                            <li><strong>Security:</strong> JWT tokens, bcrypt password hashing, and CORS protection.</li>
                            <li><strong>Analytics:</strong> Device classification (Desktop, Mobile, Tablet) and click logging.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ContactModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="modal-overlay-backdrop" onClick={onClose}>
            <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-row">
                    <h3>Contact & Project Info</h3>
                    <button type="button" className="modal-close-icon-btn" onClick={onClose}>&times;</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.95rem' }}>
                    <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <p>👨‍💻 <strong>Developer:</strong> Harshu</p>
                        <p>🎓 <strong>Project:</strong> Full-Stack URL Shortener (Evaluation 2)</p>
                        <p>⚡ <strong>Design System:</strong> Bitly High-Contrast Theme (`#031f39` + `#ee6123`)</p>
                        <p>🚀 <strong>Status:</strong> All backend endpoints & authentication fully operational</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
