import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import {
    UserIcon, MailIcon, PhoneIcon, InfoIcon,
    ShieldIcon, TicketIcon, ActivityIcon, CheckIcon,
    EditIcon, LogoutIcon, ZapIcon
} from '../../components/common/SystemIcons';
import './TechnicianProfilePage.css';

const SPECIALTY_META = {
    TECHNICAL:   { bg: '#eef2ff', color: '#6366f1', label: 'Technical' },
    MAINTENANCE: { bg: '#fef3c7', color: '#d97706', label: 'Maintenance' },
    FACILITY:    { bg: '#ecfdf5', color: '#10b981', label: 'Facility' },
    SAFETY:      { bg: '#fee2e2', color: '#ef4444', label: 'Safety' },
    ADMIN:       { bg: '#f1f5f9', color: '#475569', label: 'Admin' },
};

const TechnicianProfilePage = () => {
    const { user, isAuthenticated, loading, logout } = useAuth();
    const navigate = useNavigate();
    const [ticketStats, setTicketStats] = useState({ assigned: 0, resolved: 0, open: 0, closed: 0 });
    const [statsLoading, setStatsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated) {
            api.get('/tickets/assigned')
                .then(res => {
                    const tickets = res.data;
                    setTicketStats({
                        assigned: tickets.length,
                        open:     tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
                        resolved: tickets.filter(t => t.status === 'RESOLVED').length,
                        closed:   tickets.filter(t => t.status === 'CLOSED').length,
                    });
                })
                .catch(() => {})
                .finally(() => setStatsLoading(false));
        }
    }, [isAuthenticated]);

    if (loading) return <div className="tp-loading">Loading profile...</div>;

    if (!isAuthenticated || !user) {
        return (
            <div className="tp-error">
                <ShieldIcon size={48} />
                <h2>Access Restricted</h2>
                <p>Please log in to view your profile.</p>
            </div>
        );
    }

    const handleLogout = () => { logout(); navigate('/'); };

    const specialty = SPECIALTY_META[user?.specialty] || { bg: '#f1f5f9', color: '#475569', label: user?.specialty || '—' };

    const detailItems = [
        { icon: <UserIcon size={18} />,  label: 'Full Name',      value: `${user?.firstName || ''} ${user?.lastName || ''}` },
        { icon: <InfoIcon size={18} />,  label: 'Technician ID',  value: user?.technicianId || 'N/A' },
        { icon: <MailIcon size={18} />,  label: 'Email',          value: user?.email },
        { icon: <PhoneIcon size={18} />, label: 'Contact No',     value: user?.contactNo || 'N/A' },
        { icon: <ZapIcon size={18} />,   label: 'Specialty',      value: user?.specialty || 'N/A' },
        { icon: <ShieldIcon size={18} />,label: 'Role',           value: user?.role },
    ];

    const statCards = [
        { label: 'Assigned',  value: ticketStats.assigned, icon: TicketIcon,   color: '#6366f1' },
        { label: 'Active',    value: ticketStats.open,     icon: ActivityIcon, color: '#f59e0b' },
        { label: 'Resolved',  value: ticketStats.resolved, icon: CheckIcon,    color: '#10b981' },
        { label: 'Closed',    value: ticketStats.closed,   icon: ShieldIcon,   color: '#64748b' },
    ];

    return (
        <div className="tp-container">
            {/* Header banner */}
            <div className="tp-header">
                <div className="tp-banner">
                    <div className="tp-banner-actions">
                        <button className="tp-action-btn logout" title="Logout" onClick={handleLogout}>
                            <LogoutIcon size={18} />
                        </button>
                    </div>
                </div>
                <div className="tp-avatar-wrap">
                    <div className="tp-avatar">
                        {(user?.firstName?.charAt(0) || 'T')}{(user?.lastName?.charAt(0) || 'C')}
                    </div>
                </div>
                <div className="tp-title-section">
                    <h1>{user?.firstName} {user?.lastName}</h1>
                    <div className="tp-badges">
                        <span className="tp-specialty-badge" style={{ background: specialty.bg, color: specialty.color }}>
                            {specialty.label}
                        </span>
                        <span className="tp-id-badge">{user?.technicianId || 'No ID'}</span>
                    </div>
                </div>
            </div>

            <div className="tp-body">
                {/* Left column */}
                <div className="tp-left">
                    {/* Identity card */}
                    <div className="tp-card">
                        <div className="tp-card-header">
                            <UserIcon size={17} />
                            <h3>Technician Identity</h3>
                        </div>
                        <div className="tp-details-grid">
                            {detailItems.map((item, i) => (
                                <div key={i} className="tp-detail-item">
                                    <div className="tp-detail-icon">{item.icon}</div>
                                    <div className="tp-detail-info">
                                        <label>{item.label}</label>
                                        <span>{item.value}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Status card */}
                    <div className="tp-card">
                        <div className="tp-card-header">
                            <ShieldIcon size={17} />
                            <h3>Account Status</h3>
                        </div>
                        <div className="tp-status-badge">
                            <span className="tp-pulse"></span>
                            Active Technician
                        </div>
                    </div>
                </div>

                {/* Right column — ticket stats */}
                <div className="tp-right">
                    <div className="tp-card">
                        <div className="tp-card-header">
                            <TicketIcon size={17} />
                            <h3>My Ticket Statistics</h3>
                        </div>
                        <div className="tp-stats-grid">
                            {statCards.map((s, i) => (
                                <div key={i} className="tp-stat-card" style={{ '--tp-color': s.color }}>
                                    <div className="tp-stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                                        <s.icon size={20} />
                                    </div>
                                    <div>
                                        <p className="tp-stat-value">
                                            {statsLoading ? '—' : s.value}
                                        </p>
                                        <p className="tp-stat-label">{s.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="tp-quick-actions">
                            <button className="tp-btn-primary" onClick={() => navigate('/technician/tickets/assigned')}>
                                View Assigned Tickets
                            </button>
                            <button className="tp-btn-secondary" onClick={() => navigate('/technician/tickets')}>
                                Browse All Tickets
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TechnicianProfilePage;
