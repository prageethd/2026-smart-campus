import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import {
    TicketIcon, ActivityIcon, CheckIcon, ClockIcon,
    ArrowRightIcon, UserIcon, ZapIcon
} from '../../components/common/SystemIcons';
import './TechnicianDashboard.css';

const TechnicianDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ assigned: 0, open: 0, resolved: 0, total: 0 });
    const [recentTickets, setRecentTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [assignedRes, allRes] = await Promise.all([
                    api.get('/tickets/assigned'),
                    api.get('/tickets')
                ]);
                const assigned = assignedRes.data;
                const all = allRes.data;
                setStats({
                    assigned: assigned.length,
                    open: assigned.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
                    resolved: assigned.filter(t => t.status === 'RESOLVED').length,
                    total: all.length
                });
                setRecentTickets(assigned.slice(0, 5));
            } catch { /* silent */ }
            finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const statusClass = s => ({
        OPEN: 'status-open', IN_PROGRESS: 'status-in-progress',
        RESOLVED: 'status-resolved', CLOSED: 'status-closed', REJECTED: 'status-rejected'
    }[s] || '');

    const priorityClass = p => p?.toLowerCase();

    if (loading) return <div className="td-loading">Loading dashboard...</div>;

    return (
        <div className="td-dashboard">
            {/* Welcome */}
            <div className="td-welcome">
                <div>
                    <h1>Welcome back, <span>{user?.firstName}</span></h1>
                    <p>Here's your current workload and ticket status overview.</p>
                </div>
                <div className="td-status-pill">
                    <span className="td-pulse"></span>
                    <span>On Duty</span>
                </div>
            </div>

            {/* Stats */}
            <div className="td-stats-grid">
                {[
                    { label: 'Assigned to Me', value: stats.assigned, icon: TicketIcon,  color: '#6366f1' },
                    { label: 'Active / Open',  value: stats.open,     icon: ActivityIcon, color: '#f59e0b' },
                    { label: 'Resolved',       value: stats.resolved, icon: CheckIcon,    color: '#10b981' },
                    { label: 'Total Tickets',  value: stats.total,    icon: ZapIcon,      color: '#14b8a6' },
                ].map((s, i) => (
                    <div key={i} className="td-stat-card" style={{ '--td-accent': s.color }}>
                        <div className="td-stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                            <s.icon size={22} />
                        </div>
                        <div>
                            <p className="td-stat-value">{s.value}</p>
                            <p className="td-stat-label">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent assigned tickets */}
            <div className="td-section">
                <div className="td-section-header">
                    <h2>My Assigned Tickets</h2>
                    <button className="td-view-all" onClick={() => navigate('/technician/tickets/assigned')}>
                        View All <ArrowRightIcon size={15} />
                    </button>
                </div>

                {recentTickets.length === 0 ? (
                    <div className="td-empty">
                        <TicketIcon size={40} />
                        <p>No tickets assigned to you yet.</p>
                        <button className="td-btn-primary" onClick={() => navigate('/technician/tickets')}>
                            Browse All Tickets
                        </button>
                    </div>
                ) : (
                    <div className="td-ticket-list">
                        {recentTickets.map(t => (
                            <div key={t.id} className="td-ticket-row"
                                onClick={() => navigate('/technician/tickets')}>
                                <div className="td-ticket-left">
                                    <span className="td-ticket-id">#{t.id?.slice(-6).toUpperCase()}</span>
                                    <span className={`td-priority ${t.priority?.toLowerCase()}`}>{t.priority}</span>
                                </div>
                                <div className="td-ticket-title">{t.title}</div>
                                <div className="td-ticket-right">
                                    <span className="td-ticket-cat">{t.category}</span>
                                    <span className={`td-status ${t.status?.toLowerCase().replace('_','-')}`}>{t.status?.replace('_',' ')}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TechnicianDashboard;
