import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export const QrModal = ({ isOpen, onClose, url, shortCode }) => {
    const qrRef = useRef();

    if (!isOpen || !url) return null;

    const downloadQr = () => {
        const svg = qrRef.current.querySelector('svg');
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            canvas.width = img.width + 48;
            canvas.height = img.height + 48;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 24, 24);
            const pngFile = canvas.toDataURL('image/png');

            const downloadLink = document.createElement('a');
            downloadLink.download = `url2Shot-${shortCode || 'qr'}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    };

    return (
        <div className="modal-overlay-backdrop" onClick={onClose}>
            <div className="modal-dialog-card" style={{ maxWidth: '420px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-row">
                    <h3>High-Resolution QR Code</h3>
                    <button type="button" className="modal-close-icon-btn" onClick={onClose}>
                        &times;
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '8px 0' }}>
                    <div
                        ref={qrRef}
                        style={{
                            background: '#ffffff',
                            padding: '20px',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            display: 'inline-block',
                            boxShadow: '0 8px 24px rgba(3, 31, 57, 0.08)'
                        }}
                    >
                        <QRCodeSVG
                            value={url}
                            size={210}
                            level="H"
                            includeMargin={false}
                            fgColor="#031f39"
                        />
                    </div>

                    <div style={{ width: '100%' }}>
                        <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                            Destination Short Link
                        </span>
                        <p style={{
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--bitly-blue)',
                            fontWeight: '700',
                            fontSize: '1rem',
                            wordBreak: 'break-all',
                            marginTop: '4px'
                        }}>
                            {url}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '8px' }}>
                        <button
                            type="button"
                            className="btn-modal-orange"
                            style={{ margin: 0 }}
                            onClick={downloadQr}
                        >
                            📥 Download PNG
                        </button>
                        <button
                            type="button"
                            className="btn-tool-outline"
                            style={{ padding: '0 18px' }}
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
