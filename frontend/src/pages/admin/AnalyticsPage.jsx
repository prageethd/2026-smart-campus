import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ActivityIcon, TicketIcon, ZapIcon, ClockIcon, CheckIcon, UserIcon } from '../../components/common/SystemIcons';
import './AdminShared.css';
import './AnalyticsPage.css';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_LABEL = h => {
    if (h === 0) return '12am';
    if (h < 12) return `${h}am`;
    if (h === 12) return '12pm';
    return `${h - 12}pm`;
};

/* ── Peak Booking Hours ─────────────────────────────────────────────────── */
const PeakBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        api.get('/bookings').then(r => {
            setBookings(Array.isArray(r.data) ? r.data : []);
        }).catch(() => setBookings([])).finally(() => setLoading(false));
    }, []);

    // Count bookings per hour using startTime
    const hourCounts = HOURS.map(h => ({
        hour: h,
        count: bookings.filter(b => {
            if (!b.startTime) return false;
            const d = new Date(b.startTime);
            return d.getHours() === h;
        }).length
    }));

    const maxCount = Math.max(...hourCounts.map(h => h.count), 1);
    const peakHour = hourCounts.reduce((a, b) => b.count > a.count ? b : a, hourCounts[0]);

    // Group by day of week
    const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const dayCounts = DAYS.map((d, i) => ({
        day: d,
        count: bookings.filter(b => {
            if (!b.startTime) return false;
            return new Date(b.startTime).getDay() === i;
        }).length
    }));
    const maxDay = Math.max(...dayCounts.map(d => d.count), 1);

    if (loading) return <div className="an-loading">Loading booking data...</div>;

    return (
        <div className="an-section">
            <div className="an-section-header">
                <ActivityIcon size={20} />
                <div>
                    <h2>Peak Booking Hours</h2>
                    <p>When are facilities most in demand?</p>
                </div>
                {bookings.length > 0 && (
                    <div className="an-peak-badge">
                        Peak: {HOUR_LABEL(peakHour.hour)} ({peakHour.count} bookings)
                    </div>
                )}
            </div>

            {bookings.length === 0 ? (
                <div className="an-empty">No booking data available yet.</div>
            ) : (
                <>
                    {/* Hourly bar chart */}
                    <div className="an-card">
                        <h4>Bookings by Hour of Day</h4>
                        <div className="an-bar-chart">
                            {hourCounts.map(({ hour, count }) => (
                                <div key={hour} className="an-bar-col">
                                    <span className="an-bar-value">{count > 0 ? count : ''}</span>
                                    <div className="an-bar-wrap">
                                        <div
                                            className={`an-bar ${count === peakHour.count && count > 0 ? 'peak' : ''}`}
                                            style={{ height: `${(count / maxCount) * 100}%` }}
                                        />
                                    </div>
                                    <span className="an-bar-label">{HOUR_LABEL(hour)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Day of week chart */}
                    <div className="an-card">
                        <h4>Bookings by Day of Week</h4>
                        <div className="an-bar-chart an-bar-chart-sm">
                            {dayCounts.map(({ day, count }) => (
                                <div key={day} className="an-bar-col">
                                    <span className="an-bar-value">{count > 0 ? count : ''}</span>
                                    <div className="an-bar-wrap">
                                        <div className="an-bar" style={{ height: `${(count / maxDay) * 100}%` }} />
                                    </div>
                                    <span className="an-bar-label">{day}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="an-stats-row">
                        <div className="an-stat-card">
                            <span className="an-stat-label">Total Bookings</span>
                            <span className="an-stat-value">{bookings.length}</span>
                        </div>
                        <div className="an-stat-card">
                            <span className="an-stat-label">Peak Hour</span>
                            <span className="an-stat-value">{HOUR_LABEL(peakHour.hour)}</span>
                        </div>
                        <div className="an-stat-card">
                            <span className="an-stat-label">Approved</span>
                            <span className="an-stat-value">{bookings.filter(b => b.status === 'APPROVED').length}</span>
                        </div>
                        <div className="an-stat-card">
                            <span className="an-stat-label">Pending</span>
                            <span className="an-stat-value">{bookings.filter(b => b.status === 'PENDING').length}</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

/* ── SLA & Technician Performance ───────────────────────────────────────── */
const SlaPerformance = () => {
    const [tickets, setTickets]         = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading]         = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/tickets'),
            api.get('/users/technicians')
        ]).then(([tRes, techRes]) => {
            setTickets(Array.isArray(tRes.data) ? tRes.data : []);
            setTechnicians(Array.isArray(techRes.data) ? techRes.data : []);
        }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    // SLA summary across all tickets
    const resolved = tickets.filter(t => t.resolvedAt && t.createdAt);
    const responded = tickets.filter(t => t.firstResponseAt && t.createdAt);

    const avgResolution = resolved.length
        ? Math.round(resolved.reduce((sum, t) => {
            return sum + (new Date(t.resolvedAt) - new Date(t.createdAt)) / 60000;
          }, 0) / resolved.length)
        : null;

    const avgResponse = responded.length
        ? Math.round(responded.reduce((sum, t) => {
            return sum + (new Date(t.firstResponseAt) - new Date(t.createdAt)) / 60000;
          }, 0) / responded.length)
        : null;

    // Per-technician performance
    const techStats = technicians.map(tech => {
        const assigned = tickets.filter(t => t.assignedTo === tech.id);
        const techResolved = assigned.filter(t => t.resolvedAt && t.createdAt);
        const techResponded = assigned.filter(t => t.firstResponseAt && t.createdAt);

        const avgRes = techResolved.length
            ? Math.round(techResolved.reduce((s, t) =>
                s + (new Date(t.resolvedAt) - new Date(t.createdAt)) / 60000, 0) / techResolved.length)
            : null;

        const avgResp = techResponded.length
            ? Math.round(techResponded.reduce((s, t) =>
                s + (new Date(t.firstResponseAt) - new Date(t.createdAt)) / 60000, 0) / techResponded.length)
            : null;

        const resolvedCount  = assigned.filter(t => ['RESOLVED','CLOSED'].includes(t.status)).length;
        const openCount      = assigned.filter(t => ['OPEN','IN_PROGRESS'].includes(t.status)).length;
        const score = assigned.length > 0
            ? Math.round((resolvedCount / assigned.length) * 100)
            : 0;

        return {
            id: tech.id,
            name: `${tech.firstName} ${tech.lastName}`,
            technicianId: tech.technicianId,
            specialty: tech.specialty,
            total: assigned.length,
            resolved: resolvedCount,
            open: openCount,
            avgResponseMin: avgResp,
            avgResolutionMin: avgRes,
            score
        };
    }).sort((a, b) => b.score - a.score || b.resolved - a.resolved);

    const fmtMin = m => {
        if (m === null) return '—';
        if (m < 60) return `${m}m`;
        return `${Math.floor(m / 60)}h ${m % 60}m`;
    };

    const SPECIALTY_COLORS = {
        TECHNICAL:   '#6366f1', MAINTENANCE: '#d97706',
        FACILITY:    '#10b981', SAFETY:      '#ef4444',
    };

    if (loading) return <div className="an-loading">Loading SLA data...</div>;

    return (
        <div className="an-section">
            <div className="an-section-header">
                <TicketIcon size={20} />
                <div>
                    <h2>SLA & Technician Performance</h2>
                    <p>Service-level timers and technician rankings</p>
                </div>
            </div>

            {/* Overall SLA summary */}
            <div className="an-stats-row">
                <div className="an-stat-card">
                    <span className="an-stat-label">Total Tickets</span>
                    <span className="an-stat-value">{tickets.length}</span>
                </div>
                <div className="an-stat-card">
                    <span className="an-stat-label">Avg First Response</span>
                    <span className="an-stat-value">{fmtMin(avgResponse)}</span>
                </div>
                <div className="an-stat-card">
                    <span className="an-stat-label">Avg Resolution Time</span>
                    <span className="an-stat-value">{fmtMin(avgResolution)}</span>
                </div>
                <div className="an-stat-card">
                    <span className="an-stat-label">Resolved</span>
                    <span className="an-stat-value">{tickets.filter(t => ['RESOLVED','CLOSED'].includes(t.status)).length}</span>
                </div>
                <div className="an-stat-card">
                    <span className="an-stat-label">Open / In Progress</span>
                    <span className="an-stat-value">{tickets.filter(t => ['OPEN','IN_PROGRESS'].includes(t.status)).length}</span>
                </div>
            </div>

            {/* Technician leaderboard */}
            <div className="an-card">
                <h4>Technician Performance Leaderboard</h4>
                {techStats.length === 0 ? (
                    <div className="an-empty">No technicians registered yet.</div>
                ) : (
                    <div className="an-tech-table-wrap">
                        <table className="an-tech-table">
                            <thead>
                                <tr>
                                    <th>Rank</th>
                                    <th>Technician</th>
                                    <th>Specialty</th>
                                    <th>Assigned</th>
                                    <th>Resolved</th>
                                    <th>Open</th>
                                    <th>Avg Response</th>
                                    <th>Avg Resolution</th>
                                    <th>Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                {techStats.map((t, i) => (
                                    <tr key={t.id} className={i === 0 ? 'an-top-row' : ''}>
                                        <td>
                                            <span className={`an-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}`}>
                                                #{i + 1}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="an-tech-identity">
                                                <div className="an-tech-avatar">{t.name.charAt(0)}</div>
                                                <div>
                                                    <span className="an-tech-name">{t.name}</span>
                                                    <span className="an-tech-id">{t.technicianId}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="an-specialty-tag" style={{
                                                background: `${SPECIALTY_COLORS[t.specialty] || '#94a3b8'}18`,
                                                color: SPECIALTY_COLORS[t.specialty] || '#94a3b8'
                                            }}>
                                                {t.specialty || '—'}
                                            </span>
                                        </td>
                                        <td className="an-num">{t.total}</td>
                                        <td className="an-num an-green">{t.resolved}</td>
                                        <td className="an-num an-amber">{t.open}</td>
                                        <td className="an-num">{fmtMin(t.avgResponseMin)}</td>
                                        <td className="an-num">{fmtMin(t.avgResolutionMin)}</td>
                                        <td>
                                            <div className="an-score-wrap">
                                                <div className="an-score-bar">
                                                    <div className="an-score-fill" style={{ width: `${t.score}%` }} />
                                                </div>
                                                <span className="an-score-pct">{t.score}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ── Main Analytics Page ────────────────────────────────────────────────── */
const AnalyticsPage = () => {
    const [tab, setTab] = useState('bookings');

    return (
        <div className="an-page">
            <div className="an-tabs">
                <button className={`an-tab ${tab === 'bookings' ? 'active' : ''}`}
                    onClick={() => setTab('bookings')}>
                    <ActivityIcon size={16} /> Peak Booking Hours
                </button>
                <button className={`an-tab ${tab === 'sla' ? 'active' : ''}`}
                    onClick={() => setTab('sla')}>
                    <ZapIcon size={16} /> SLA & Technician Performance
                </button>
            </div>

            {tab === 'bookings' ? <PeakBookings /> : <SlaPerformance />}
        </div>
    );
};

export default AnalyticsPage;
