import React from 'react';
import { 
    UsersIcon, 
    ActivityIcon,
    BuildingIcon,
    ShieldCheckIcon,
    ArrowRightIcon,
    CheckIcon,
    ClockIcon,
    PulseIcon,
    TrendingUpIcon
} from '../../components/common/SystemIcons';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import NotificationModal from '../notifications/NotificationModal';
import './AdminShared.css';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const { user, loading } = useAuth();
    const { notifications } = useNotifications();
    const [isAllNotifOpen, setIsAllNotifOpen] = React.useState(false);

    React.useEffect(() => {
        console.log("Elite Command Center Initializing: Authenticated User ID:", user?.adminId);
    }, [user]);

    if (loading) return <div className="admin-loading-screen">Synchronizing Command Center...</div>;

    const stats = [
        { label: 'Total Platform Users', value: '1,248', icon: UsersIcon, trend: '+12%', color: '#6366f1' },
        { label: 'Active Node Sessions', value: '42', icon: ActivityIcon, trend: 'Stable', color: '#10b981' },
        { label: 'Facility Utilization', value: '88%', icon: BuildingIcon, trend: '+4%', color: '#f59e0b' },
        { label: 'Security Protocols', value: 'Active', icon: ShieldCheckIcon, trend: 'Secure', color: '#3b82f6' }
    ];

    return (
        <div className="admin-dashboard-view">
            {/* Elite Header section */}
            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Administrative <span>Command Center</span></h1>
                    <div className="welcome-sub">
                        <p>Welcome back, <strong>{user?.firstName ?? 'Coordinator'}</strong>.</p>
                        <div className="integrity-indicator">
                            <div className="integrity-bar"><div className="integrity-fill"></div></div>
                            <span>System Integrity: <strong>99.9%</strong></span>
                        </div>
                    </div>
                </div>
                <div className="system-pill active">
                    <span className="pulse-dot"></span>
                    <span>Link Pulse: Active</span>
                </div>
            </div>

            {/* Glassmorphic Stats Grid */}
            <div className="admin-stats-grid">
                {stats.map((stat, i) => (
                    <div className="glass-stat-card" key={i} style={{ '--accent': stat.color }}>
                        <div className="stat-main">
                            <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={26} />
                            </div>
                            <div className="stat-value-group">
                                <p className="stat-value">{stat.value || '---'}</p>
                                <h3>{stat.label || 'Unknown Objective'}</h3>
                            </div>
                        </div>
                        <div className="stat-footer">
                            <span className={`stat-trend ${stat.trend?.includes('+') ? 'up' : 'stable'}`}>
                                {stat.trend?.includes('+') ? <TrendingUpIcon size={14} /> : <ActivityIcon size={14} />}
                                {stat.trend || 'N/A'}
                            </span>
                            <div className="mini-trend-visual" style={{ background: `linear-gradient(90deg, ${stat.color}20, ${stat.color}05)` }}></div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-content-layout">
                {/* Main Activity Monitor (2fr) */}
                <div className="activity-monitor-card glass-card">
                    <div className="card-header">
                        <div className="header-title">
                            <ActivityIcon size={20} className="header-icon-glow" />
                            <h2>Infrastructure Activity</h2>
                        </div>
                        <button className="btn-text-elite" onClick={() => setIsAllNotifOpen(true)}>
                            <span>View All Activity</span>
                            <ArrowRightIcon size={16} />
                        </button>
                    </div>
                    <div className="activity-stream">
                        {notifications.length > 0 ? (
                            notifications.slice(0, 6).map((item, index) => (
                                <div className={`stream-item ${!item.isRead ? 'unread' : ''}`} key={index}>
                                    <div className="time-badge">
                                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                    <div className="stream-content">
                                        <div className="action-row">
                                            <span className="stream-action">{item.title}</span>
                                            <div className={`type-tag ${item.type?.toLowerCase() || 'info'}`}>{item.type || 'INFO'}</div>
                                        </div>
                                        <div className="actor-detail">
                                            <span>{item.message}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="admin-empty-state">
                                <ActivityIcon size={32} />
                                <p>No infrastructure activity detected in the current cycle.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Network Nodes status (1fr) */}
                <div className="network-health-card glass-card">
                    <div className="card-header">
                        <div className="header-title">
                            <PulseIcon size={20} />
                            <h2>Node Integrity</h2>
                        </div>
                    </div>
                    <div className="node-list">
                        <div className="health-node-item active">
                            <div className="node-info">
                                <div className="node-icon-pulse"><PulseIcon size={18} /></div>
                                <div className="node-text">
                                    <span className="node-name">Core API Nexus</span>
                                    <span className="node-subtext">Latency: 12ms</span>
                                </div>
                            </div>
                            <span className="node-status op">ACTIVE</span>
                        </div>
                        <div className="health-node-item active">
                            <div className="node-info">
                                <CheckIcon size={18} className="node-icon-stable" />
                                <div className="node-text">
                                    <span className="node-name">MongoDB Cluster</span>
                                    <span className="node-subtext">Quorum Reached</span>
                                </div>
                            </div>
                            <span className="node-status op">STABLE</span>
                        </div>
                        <div className="health-node-item warning">
                            <div className="node-info">
                                <ClockIcon size={18} />
                                <div className="node-text">
                                    <span className="node-name">Backup Synth</span>
                                    <span className="node-subtext">Re-indexing blocks</span>
                                </div>
                            </div>
                            <span className="node-status pending">SYNCING</span>
                        </div>
                    </div>

                    <div className="maintenance-alert-elite">
                        <div className="alert-header">
                            <ShieldCheckIcon size={20} />
                            <span>Security Audit Pending</span>
                        </div>
                        <p>Scheduled synchronization in 14:24h.</p>
                        <div className="alert-progress"><div className="progress-fill" style={{ width: '65%' }}></div></div>
                    </div>
                </div>
            </div>

            <NotificationModal 
                isOpen={isAllNotifOpen} 
                onClose={() => setIsAllNotifOpen(false)} 
            />
        </div>
    );
};

export default AdminDashboard;
