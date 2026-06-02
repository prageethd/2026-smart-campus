import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ServerIcon, DatabaseIcon, CloudIcon, FlashIcon, PackageIcon } from '../../components/common/SystemIcons';
import './SystemCheck.css';

const SystemCheck = () => {
    const [systemData, setSystemData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [latency, setLatency] = useState(0);

    const formatUptime = (seconds) => {
        if (!seconds && seconds !== 0) return '0s';
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        
        if (h > 0) return `${h}h ${m}m`;
        if (m > 0) return `${m}m ${s}s`;
        return `${s}s`;
    };

    const checkSystem = async () => {
        const start = performance.now();
        setLoading(true);
        try {
            const { data } = await api.get('/status');
            const end = performance.now();
            setLatency(Math.round(end - start));
            setSystemData(data);
            setError(null);
        } catch (err) {
            const detail = err.response ? `HTTP ${err.response.status}` : err.message;
            setError(`System Handshake Failed (${detail})`);
            setSystemData(null);
            setLatency(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkSystem();
        const interval = setInterval(checkSystem, 10000);
        return () => clearInterval(interval);
    }, []);

    const InfoCard = ({ label, value, Icon, color }) => (
        <div className="info-card">
            <div className="icon-box" style={{ color: color }}>
                <Icon color={color} />
            </div>
            <div className="info-content">
                <span className="info-label">{label}</span>
                <span className="info-value">{value}</span>
            </div>
        </div>
    );

    return (
        <div className="system-check-container">
            <div className="system-check-content">
                <header className="system-check-header">
                    <div className="title-group">
                        <div className="status-pulse-group">
                            <div className="pulse-dot" style={{ backgroundColor: systemData ? '#10b981' : '#ef4444' }}></div>
                            <span className="system-check-subtitle">Live Pulse Monitor</span>
                        </div>
                        <h1 className="system-check-title">Service Integrity</h1>
                    </div>
                    <button className="btn-refresh" onClick={checkSystem} disabled={loading}>
                        {loading ? 'Probing...' : 'Refresh Pulse'}
                    </button>
                </header>

                <main className="main-diagnostic-card">
                    <div className="diagnostic-grid">
                        {/* INFRASTRUCTURE SECTION */}
                        <section className="diagnostic-section">
                            <h2 className="section-label">Infrastructure</h2>
                            <InfoCard 
                                label="Application Uptime" 
                                value={systemData ? formatUptime(systemData.uptime_s) : 'Offline'} 
                                Icon={ServerIcon} 
                                color="#3b82f6" 
                            />
                            <InfoCard 
                                label="Available Capacity" 
                                value={systemData ? `${systemData.storage_gb} GB Free` : '--'} 
                                Icon={CloudIcon} 
                                color="#8b5cf6" 
                            />
                            <InfoCard 
                                label="Runtime Environment" 
                                value={systemData ? `Java v${systemData.java_v || '26'}` : '--'} 
                                Icon={PackageIcon} 
                                color="#ec4899" 
                            />
                        </section>

                        {/* CONNECTIVITY SECTION */}
                        <section className="diagnostic-section">
                            <h2 className="section-label">Data Connectivity</h2>
                            <InfoCard 
                                label="Database Registry" 
                                value={systemData?.db_active ? `${systemData.booking_count} Bookings` : 'Disconnected'} 
                                Icon={DatabaseIcon} 
                                color="#10b981" 
                            />
                            <InfoCard 
                                label="Network Latency" 
                                value={latency > 0 ? `${latency}ms (Ping)` : '--'} 
                                Icon={FlashIcon} 
                                color="#f59e0b" 
                            />
                            <div className="info-card" style={{ opacity: 0.8, marginTop: '10px' }}>
                                <div className="icon-box">
                                    <span style={{ fontSize: '1.25rem' }}>🕒</span>
                                </div>
                                <div className="info-content">
                                    <span className="info-label">Last Transmission</span>
                                    <span className="info-value" style={{ fontSize: '1.25rem' }}>
                                        {systemData ? new Date(systemData.ts).toLocaleTimeString() : '--'}
                                    </span>
                                </div>
                            </div>
                        </section>
                    </div>

                    {error && <div className="error-bar">⚠️ CRITICAL: {error}</div>}
                </main>

                <footer className="footer-info">
                    <span>SCOH Elite Node • Build v4.0.5</span>
                    <span>Monitoring Active • Authorized Access Only</span>
                </footer>
            </div>
        </div>
    );
};

export default SystemCheck;
