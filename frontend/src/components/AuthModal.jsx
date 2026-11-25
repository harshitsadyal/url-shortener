import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
    const [isLoginMode, setIsLoginMode] = useState(initialMode === 'login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, register, loading } = useAuth();

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (isLoginMode) {
            const result = await login(email, password);
            if (result.success) {
                if (onSuccess) onSuccess(`Welcome back, ${result.user.name}!`);
                onClose();
            } else {
                setError(result.error);
            }
        } else {
            if (!name.trim()) {
                setError('Please provide your name');
                return;
            }
            const result = await register(name, email, password);
            if (result.success) {
                if (onSuccess) onSuccess(`Account created successfully! Welcome, ${result.user.name}!`);
                onClose();
            } else {
                setError(result.error);
            }
        }
    };

    return (
        <div className="modal-overlay-backdrop" onClick={onClose}>
            <div className="modal-dialog-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-row">
                    <h3>{isLoginMode ? 'Log in to url2Shot' : 'Create your free account'}</h3>
                    <button type="button" className="modal-close-icon-btn" onClick={onClose}>
                        &times;
                    </button>
                </div>

                {/* Tab switch between Sign In and Register */}
                <div className="modal-tab-toggle">
                    <button
                        type="button"
                        className={`modal-tab-pill ${isLoginMode ? 'active' : ''}`}
                        onClick={() => { setIsLoginMode(true); setError(''); }}
                    >
                        Log In
                    </button>
                    <button
                        type="button"
                        className={`modal-tab-pill ${!isLoginMode ? 'active' : ''}`}
                        onClick={() => { setIsLoginMode(false); setError(''); }}
                    >
                        Sign Up
                    </button>
                </div>

                {error && (
                    <div className="card-alert-box card-alert-error" style={{ marginBottom: '16px' }}>
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {!isLoginMode && (
                        <div className="modal-form-group">
                            <label className="modal-form-label" htmlFor="authName">Full Name</label>
                            <input
                                type="text"
                                id="authName"
                                className="modal-form-input"
                                placeholder="Your Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="modal-form-group">
                        <label className="modal-form-label" htmlFor="loginEmail">Email Address</label>
                        <input
                            type="email"
                            id="loginEmail"
                            className="modal-form-input"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="modal-form-group">
                        <label className="modal-form-label" htmlFor="loginPassword">Password</label>
                        <input
                            type="password"
                            id="loginPassword"
                            className="modal-form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-modal-orange"
                        disabled={loading}
                    >
                        {loading ? 'Authenticating...' : (isLoginMode ? 'Log In →' : 'Create Free Account →')}
                    </button>

                    <p style={{ fontSize: '0.82rem', color: '#64748b', textAlign: 'center', marginTop: '6px' }}>
                        {isLoginMode ? (
                            <>
                                Don't have an account yet?{' '}
                                <button
                                    type="button"
                                    onClick={() => { setIsLoginMode(false); setError(''); }}
                                    style={{ color: 'var(--bitly-orange)', fontWeight: '700' }}
                                >
                                    Sign up here
                                </button>
                            </>
                        ) : (
                            <>
                                Already registered?{' '}
                                <button
                                    type="button"
                                    onClick={() => { setIsLoginMode(true); setError(''); }}
                                    style={{ color: 'var(--bitly-orange)', fontWeight: '700' }}
                                >
                                    Log in here
                                </button>
                            </>
                        )}
                    </p>
                </form>
            </div>
        </div>
    );
};
