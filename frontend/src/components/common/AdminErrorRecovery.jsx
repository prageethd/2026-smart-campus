import React from 'react';
import { ShieldAlertIcon, RefreshCwIcon, HomeIcon } from './SystemIcons';

const AdminErrorRecovery = ({ error, resetErrorBoundary }) => {
    return (
        <div className="admin-error-recovery" style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0f172a',
            color: 'white',
            fontFamily: 'Inter, sans-serif',
            padding: '20px'
        }}>
            <div style={{
                maxWidth: '600px',
                width: '100%',
                background: 'rgba(30, 41, 59, 0.5)',
                backdropFilter: 'blur(10px)',
                borderRadius: '32px',
                padding: '48px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                textAlign: 'center'
            }}>
                <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    background: 'rgba(239, 68, 68, 0.1)', 
                    borderRadius: '20px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    margin: '0 auto 24px',
                    color: '#ef4444'
                }}>
                    <ShieldAlertIcon size={32} />
                </div>
                
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '12px' }}>
                    Elite Logic Failure Detected
                </h2>
                <p style={{ color: '#94a3b8', marginBottom: '32px', lineHeight: '1.6' }}>
                    The Administrative Command Center encountered an unexpected runtime exception. 
                    Registry details have been logged for governance review.
                </p>

                <div style={{ 
                    background: 'rgba(0,0,0,0.2)', 
                    padding: '16px', 
                    borderRadius: '16px', 
                    marginBottom: '32px',
                    textAlign: 'left'
                }}>
                    <code style={{ 
                        color: '#ef4444', 
                        fontSize: '0.85rem',
                        wordBreak: 'break-all',
                        whiteSpace: 'pre-wrap'
                    }}>
                        {(() => {
                            try {
                                if (typeof error === 'string') return error;
                                if (typeof error === 'object' && error !== null) {
                                    return error.message || error.details || JSON.stringify(error, null, 2);
                                }
                                return String(error);
                            } catch (e) {
                                return "Governance Sync Mismatch: Data Resolution Failed.";
                            }
                        })()}
                    </code>
                </div>

                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <button 
                        onClick={resetErrorBoundary}
                        style={{
                            background: '#6366f1',
                            color: 'white',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <RefreshCwIcon size={18} /> Re-initialize Hub
                    </button>
                    <button 
                        onClick={() => window.location.href = '/'}
                        style={{
                            background: 'rgba(255,255,255,0.05)',
                            color: '#94a3b8',
                            border: '1px solid rgba(255,255,255,0.1)',
                            padding: '12px 24px',
                            borderRadius: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <HomeIcon size={18} /> Exit to Site
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminErrorRecovery;
