import React from 'react';

export const Toast = ({ toasts, removeToast }) => {
    return (
        <div className="bitly-toast-container">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className="bitly-toast-pill"
                    onClick={() => removeToast(toast.id)}
                    style={{ cursor: 'pointer' }}
                >
                    <span className={`toast-icon-circle ${toast.type === 'error' ? 'toast-icon-error' : 'toast-icon-success'}`}>
                        {toast.type === 'error' ? '⚠️' : '✓'}
                    </span>
                    <span>{toast.message}</span>
                </div>
            ))}
        </div>
    );
};
