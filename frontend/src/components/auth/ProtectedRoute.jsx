import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, isAuthenticated, loading, authError } = useAuth();

    if (loading) {
        return (
            <div className="loading-spinner-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTop: '4px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    // Synchronization Guard: If authenticated but profile is still populating, hold position
    if (isAuthenticated && !user) {
        return (
            <div className="admin-loading-screen" style={{ 
                height: '100vh', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                background: '#0f172a',
                color: 'white',
                fontFamily: 'Inter, sans-serif'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <style>{`
                        .pulse-elite { width: 10px; height: 10px; border-radius: 50%; background: #6366f1; margin: 0 auto 20px; box-shadow: 0 0 20px #6366f1; animation: pulse 1.5s infinite; }
                        @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(1.5); } 100% { opacity: 1; transform: scale(1); } }
                    `}</style>
                    <div className="pulse-elite"></div>
                    <h2 style={{ letterSpacing: '0.1em', fontWeight: 800, fontSize: '0.9rem' }}>SYNCHRONIZING COMMAND CENTER</h2>
                    <p style={{ color: '#94a3b8', marginTop: '10px', fontSize: '0.8rem' }}>Verifying Elite Credentials...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        // Elite Recovery Guard: If a token exists but authentication failed (and loading finished),
        // we might be experiencing a transient network or backend failure.
        // Instead of a frustrating redirect, show an Elite Offline/Sync-Error screen.
        const hasToken = localStorage.getItem('token');
        if (hasToken) {
            return (
                <div className="admin-loading-screen" style={{ 
                    height: '100vh', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    background: '#0f172a',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif'
                }}>
                    <div style={{ textAlign: 'center', maxWidth: '400px', padding: '20px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '20px' }}>⚡</div>
                        <h2 style={{ letterSpacing: '0.1em', fontWeight: 800, fontSize: '1rem', color: '#f8fafc' }}>NEXUS DISCONNECT</h2>
                        <p style={{ color: '#94a3b8', marginTop: '10px', fontSize: '0.85rem', lineHeight: '1.6' }}>
                            {authError || 'Administrative Authority trace lost. This typically occurs during transient network maintenance.'}
                        </p>
                        {authError && (
                            <div style={{ 
                                marginTop: '15px', 
                                padding: '10px', 
                                background: 'rgba(239, 68, 68, 0.1)', 
                                border: '1px solid rgba(239, 68, 68, 0.2)', 
                                borderRadius: '6px',
                                color: '#ef4444',
                                fontSize: '0.75rem',
                                fontFamily: 'monospace',
                                wordBreak: 'break-word'
                            }}>
                                System Error: {authError}
                            </div>
                        )}
                        <button 
                            onClick={() => window.location.reload()}
                            style={{
                                marginTop: '30px',
                                padding: '12px 24px',
                                background: 'transparent',
                                border: '1px solid #6366f1',
                                color: '#6366f1',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseOver={(e) => { e.target.style.background = '#6366f1'; e.target.style.color = 'white'; }}
                            onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#6366f1'; }}
                        >
                            RE-ESTABLISH CONNECTION
                        </button>
                    </div>
                </div>
            );
        }

        return <Navigate to="/" />;
    }

    // Role-robust check (handles both role: "ADMIN" and role: "System Admin")
    const standardizedRole = user?.role?.toUpperCase();
    const hasRequiredRole = allowedRoles.some(role => 
        role.toUpperCase() === standardizedRole || role === user?.role
    );

    if (allowedRoles && !hasRequiredRole) {
        return <Navigate to="/" />;
    }

    return children;
};

export default ProtectedRoute;
