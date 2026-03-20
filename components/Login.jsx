import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext'; // <-- new import

const Login = () => { // removed onLoginSuccess prop
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth(); // <-- get login function from context

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await login(email, password); // <-- use context login
        if (!result.success) {
            setError(result.error);
        }
        setLoading(false);
    };

    // The rest of the component (UI and styles) is EXACTLY the same
    return (
        <div style={styles.container}>
            <div style={styles.loginBox}>
                <div style={styles.header}>
                    <div style={styles.logoContainer}>
                        <span style={styles.logoText}>OPÉRATEUR</span>
                        <span style={styles.logoHighlight}>TELECOM</span>
                    </div>
                    <h2 style={styles.title}>Espace Client</h2>
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Email d'utilisateur</label>
                        <div style={styles.inputWrapper}>
                            <span style={styles.inputIcon}>👤</span>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={styles.input}
                                placeholder="Email"
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Mot de passe</label>
                        <div style={styles.inputWrapper}>
                            <span style={styles.inputIcon}>🔒</span>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={styles.input}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div style={styles.errorContainer}>
                            <span style={styles.errorIcon}>⚠️</span>
                            <span style={styles.errorText}>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.loginButton,
                            ...(loading ? styles.loginButtonDisabled : {})
                        }}
                    >
                        {loading ? <Spinner /> : 'Se connecter'}
                    </button>

                    <div style={styles.links}>
                        <a href="#" style={styles.link} onClick={(e) => e.preventDefault()}>
                            Mot de passe oublié ?
                        </a>
                    </div>
                </form>

                <div style={styles.footer}>
                    <p style={styles.footerText}>© 2026 Telecom Pro - Tous droits réservés</p>
                </div>
            </div>
        </div>
    );
};

// Spinner component
const Spinner = () => (
    <div style={spinnerStyle}></div>
);

const spinnerStyle = {
    border: '3px solid rgba(0, 0, 0, 0.1)',
    borderTop: '3px solid #000000',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    animation: 'spin 1s linear infinite',
    margin: '0 auto',
};

// Styles (unchanged)
const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#000000',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    },
    orangeBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
        boxShadow: '0 0 20px rgba(255, 140, 0, 0.5)',
    },
    loginBox: {
        backgroundColor: '#000000',
        borderRadius: '16px',
        padding: '48px',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
        border: '1px solid rgba(255, 140, 0, 0.2)',
    },
    header: {
        textAlign: 'center',
        marginBottom: '40px',
    },
    logoContainer: {
        marginBottom: '24px',
    },
    logoText: {
        fontSize: '32px',
        fontWeight: '700',
        color: '#ffffff',
        letterSpacing: '1px',
    },
    logoHighlight: {
        fontSize: '32px',
        fontWeight: '800',
        color: '#FF8C00',
        marginLeft: '4px',
        textShadow: '0 0 20px rgba(255, 140, 0, 0.5)',
    },
    title: {
        color: '#ffffff',
        fontSize: '28px',
        fontWeight: '600',
        marginBottom: '8px',
        letterSpacing: '-0.5px',
    },
    subtitle: {
        color: '#cccccc',
        fontSize: '15px',
        fontWeight: '400',
    },
    form: {
        marginBottom: '32px',
    },
    inputGroup: {
        marginBottom: '24px',
    },
    label: {
        display: 'block',
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: '500',
        marginBottom: '8px',
        letterSpacing: '0.3px',
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: '16px',
        fontSize: '18px',
        color: '#FF8C00',
        opacity: 0.9,
    },
    input: {
        width: '100%',
        padding: '14px 16px 14px 48px',
        backgroundColor: '#1a1a1a',
        border: '1px solid #333333',
        borderRadius: '12px',
        color: '#ffffff',
        fontSize: '16px',
        outline: 'none',
        transition: 'all 0.3s ease',
    },
    loginButton: {
        width: '100%',
        padding: '16px',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        marginTop: '16px',
        letterSpacing: '0.5px',
    },
    loginButtonDisabled: {
        backgroundColor: '#4B5563',
        color: '#ffffff',
        cursor: 'not-allowed',
        opacity: 0.7,
    },
    errorContainer: {
        backgroundColor: 'rgba(255, 69, 0, 0.15)',
        border: '1px solid #FF4500',
        borderRadius: '10px',
        padding: '12px 16px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    errorIcon: {
        fontSize: '18px',
    },
    errorText: {
        color: '#FF8C00',
        fontSize: '14px',
        fontWeight: '500',
    },
    links: {
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '24px',
    },
    link: {
        color: '#FF8C00',
        textDecoration: 'none',
        fontSize: '14px',
        transition: 'color 0.3s ease',
    },
    footer: {
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: '1px solid #333333',
        textAlign: 'center',
    },
    footerText: {
        color: '#999999',
        fontSize: '13px',
    },
};

// Global styles (unchanged)
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  input:focus {
    border-color: #FF8C00 !important;
    box-shadow: 0 0 0 3px rgba(255, 140, 0, 0.2) !important;
    background-color: #222222 !important;
  }
  button:hover:not(:disabled) {
    background-color: #FF6B00 !important;
    transform: translateY(-2px);
    box-shadow: 0 10px 25px -5px rgba(255, 140, 0, 0.4);
  }
  a:hover {
    color: #ffffff !important;
    text-decoration: underline !important;
  }
  body {
    margin: 0;
    background-color: #000000;
  }
`;
document.head.appendChild(styleSheet);

export default Login;