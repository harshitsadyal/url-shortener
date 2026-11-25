import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
    const [isLoginMode, setIsLoginMode] = useState(initialMode === 'login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [touchedEmail, setTouchedEmail] = useState(false);
    const { login, register, loading } = useAuth();

    if (!isOpen) return null;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Helper for precise, human-friendly email error guidance
    const getEmailFeedback = () => {
        const val = email.trim();
        if (!val) return null;
        if (!val.includes('@')) {
            return "Missing '@' in your email (e.g. name@gmail.com)";
        }
        const parts = val.split('@');
        if (!parts[1] || !parts[1].includes('.')) {
            return "Missing domain extension (e.g. @gmail.com or @college.edu)";
        }
        if (!emailRegex.test(val)) {
            return "Please enter a valid email address (e.g. user@gmail.com)";
        }
        return null;
    };

    const emailFeedback = touchedEmail ? getEmailFeedback() : null;

    const switchMode = (loginMode) => {
        setIsLoginMode(loginMode);
        setName('');
        setEmail('');
        setPassword('');
        setError('');
        setTouchedEmail(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedEmail = email.trim().toLowerCase();

        // 1. Validation for Name (Sign Up only)
        if (!isLoginMode && !name.trim()) {
            setError('Please provide your full name.');
            return;
        }

        // 2. Validation for Email
        if (!trimmedEmail) {
            setError('Email address is required.');
            setTouchedEmail(true);
            return;
        }

        if (!trimmedEmail.includes('@')) {
            setError("Email address is missing the '@' symbol (e.g., name@gmail.com).");
            setTouchedEmail(true);
            return;
        }

        if (!emailRegex.test(trimmedEmail)) {
            setError("Please enter a valid email address (e.g., name@gmail.com). Check the domain name.");
            setTouchedEmail(true);
            return;
        }

        // 3. Validation for Password
        if (!password) {
            setError('Please enter a password.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        // 4. API Calls
        if (isLoginMode) {
            const result = await login(trimmedEmail, password);
            if (result.success) {
                if (onSuccess) onSuccess(`Welcome back, ${result.user.name}!`);
                onClose();
            } else {
                setError(result.error);
            }
        } else {
            const result = await register(name.trim(), trimmedEmail, password);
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
                        onClick={() => switchMode(true)}
                    >
                        Log In
                    </button>
                    <button
                        type="button"
                        className={`modal-tab-pill ${!isLoginMode ? 'active' : ''}`}
                        onClick={() => switchMode(false)}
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

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
                >
                    {!isLoginMode && (
                        <div className="modal-form-group">
                            <label className="modal-form-label" htmlFor="signupName">Full Name</label>
                            <input
                                type="text"
                                id="signupName"
                                name="fullname"
                                autoComplete="name"
                                className="modal-form-input"
                                placeholder="Harshit Sadyal"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (error) setError('');
                                }}
                            />
                        </div>
                    )}

                    <div className="modal-form-group">
                        <label className="modal-form-label" htmlFor={isLoginMode ? "loginEmail" : "signupEmail"}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            id={isLoginMode ? "loginEmail" : "signupEmail"}
                            name={isLoginMode ? "email" : "new-email"}
                            autoComplete={isLoginMode ? "username" : "email"}
                            className="modal-form-input"
                            style={{
                                borderColor: emailFeedback ? '#dc2626' : undefined,
                                backgroundColor: emailFeedback ? '#fef2f2' : undefined
                            }}
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (!touchedEmail) setTouchedEmail(true);
                                if (error) setError('');
                            }}
                            onBlur={() => setTouchedEmail(true)}
                        />
                        {emailFeedback && (
                            <span style={{
                                color: '#dc2626',
                                fontSize: '0.8rem',
                                marginTop: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontWeight: 500
                            }}>
                                ⚠️ {emailFeedback}
                            </span>
                        )}
                    </div>

                    <div className="modal-form-group">
                        <label className="modal-form-label" htmlFor={isLoginMode ? "loginPassword" : "signupPassword"}>
                            Password
                        </label>
                        <input
                            type="password"
                            id={isLoginMode ? "loginPassword" : "signupPassword"}
                            name={isLoginMode ? "password" : "new-password"}
                            autoComplete={isLoginMode ? "current-password" : "new-password"}
                            className="modal-form-input"
                            placeholder={isLoginMode ? "••••••••" : "At least 6 characters"}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError('');
                            }}
                        />
                        {!isLoginMode && password.length > 0 && password.length < 6 && (
                            <span style={{
                                color: '#dc2626',
                                fontSize: '0.8rem',
                                marginTop: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontWeight: 500
                            }}>
                                ⚠️ Password must be at least 6 characters ({password.length}/6)
                            </span>
                        )}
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
                                    onClick={() => switchMode(false)}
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
                                    onClick={() => switchMode(true)}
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
