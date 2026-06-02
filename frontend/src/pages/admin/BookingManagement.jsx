import React, { useState, useEffect } from 'react';
import {
    CalendarIcon,
    SearchIcon,
    CheckIcon,
    ClockIcon,
    MapPinIcon,
    ShieldCheckIcon,
    DeleteIcon,
} from '../../components/common/SystemIcons';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import './AdminShared.css';
import './AdminManagement.css';

const STATUS_COLORS = {
    PENDING: '#f59e0b',
    APPROVED: '#10b981',
    REJECTED: '#ef4444',
    CANCELLED: '#94a3b8',
};

const BookingManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [isLoading, setIsLoading] = useState(true);
    const [rejectModal, setRejectModal] = useState(null);
    const [rejectReason, setRejectReason] = useState('');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/bookings');
            setBookings(response.data);
        } catch (error) {
            console.error('Failed to load bookings:', error);
            toast.error('Failed to load bookings');
        } finally {
            setIsLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.put(`/bookings/${id}/approve`);
            toast.success('Booking approved');
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to approve booking');
        }
    };

    const handleRejectOpen = (id) => {
        setRejectModal(id);
        setRejectReason('');
    };

    const handleRejectSubmit = async () => {
        if (!rejectReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }
        try {
            await api.put(`/bookings/${rejectModal}/reject`, { reason: rejectReason });
            toast.success('Booking rejected');
            setRejectModal(null);
            setRejectReason('');
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to reject booking');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Permanently delete this booking record?')) return;
        try {
            await api.delete(`/bookings/${id}`);
            toast.success('Booking deleted');
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to delete booking');
        }
    };

    const fmt = (dt) =>
        dt ? new Date(dt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

    const filteredBookings = bookings.filter((booking) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
            booking.resourceName?.toLowerCase().includes(q) ||
            booking.userName?.toLowerCase().includes(q) ||
            booking.userEmail?.toLowerCase().includes(q) ||
            booking.id?.toLowerCase().includes(q) ||
            booking.purpose?.toLowerCase().includes(q);
        const matchesStatus = filterStatus === 'ALL' || booking.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: bookings.length,
        pending: bookings.filter((b) => b.status === 'PENDING').length,
        approved: bookings.filter((b) => b.status === 'APPROVED').length,
        rejected: bookings.filter((b) => b.status === 'REJECTED').length,
    };

    return (
        <div className="admin-dashboard-view">
            {/* Hero */}
            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Booking <span>Governance</span></h1>
                    <p>Review, approve, or reject campus facility booking requests.</p>
                </div>
                <div className="admin-stats-row" style={{ display: 'flex', gap: '16px', marginTop: '28px', flexWrap: 'wrap' }}>
                    <div className="mini-stat-card">
                        <span className="stat-label">Total</span>
                        <span className="stat-value">{stats.total}</span>
                    </div>
                    <div className="mini-stat-card highlight">
                        <span className="stat-label">Pending</span>
                        <span className="stat-value">{stats.pending}</span>
                    </div>
                    <div className="mini-stat-card">
                        <span className="stat-label">Approved</span>
                        <span className="stat-value">{stats.approved}</span>
                    </div>
                    <div className="mini-stat-card">
                        <span className="stat-label">Rejected</span>
                        <span className="stat-value">{stats.rejected}</span>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="admin-action-bar">
                <div className="search-container-elite">
                    <SearchIcon size={18} />
                    <input
                        type="text"
                        placeholder="Search by resource, user, purpose or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map((status) => (
                        <button
                            key={status}
                            className={`filter-btn ${filterStatus === status ? 'active' : ''}`}
                            onClick={() => setFilterStatus(status)}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="admin-main-card">
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table">
                        <thead>
                            <tr>
                                <th>Resource</th>
                                <th>Requested By</th>
                                <th>Purpose</th>
                                <th>Schedule</th>
                                <th>Attendees</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '60px' }}>
                                        <div className="loading-sync">
                                            <ShieldCheckIcon className="pulse-icon" size={32} />
                                            <p>Loading bookings...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '80px' }}>
                                        <div className="empty-registry">
                                            <CalendarIcon size={48} style={{ opacity: 0.1, marginBottom: '20px' }} />
                                            <h3>No Bookings Found</h3>
                                            <p>No booking records match the current filter criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredBookings.map((booking) => (
                                    <tr key={booking.id}>
                                        {/* Resource */}
                                        <td>
                                            <div className="admin-identity-row">
                                                <div className="avatar-small"><MapPinIcon size={14} /></div>
                                                <div className="identity-detail">
                                                    <span className="id-name">{booking.resourceName}</span>
                                                    <span className="id-code">{booking.resourceLocation}</span>
                                                </div>
                                            </div>
                                        </td>
                                        {/* User */}
                                        <td>
                                            <span className="email-text">{booking.userName}</span>
                                            <span className="sub-text">{booking.userEmail}</span>
                                        </td>
                                        {/* Purpose */}
                                        <td style={{ maxWidth: '180px', wordBreak: 'break-word' }}>
                                            {booking.purpose}
                                        </td>
                                        {/* Schedule */}
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#f8fafc', fontSize: '0.82rem' }}>
                                                <CalendarIcon size={12} /> {fmt(booking.startTime)}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>
                                                <ClockIcon size={12} /> to {fmt(booking.endTime)}
                                            </div>
                                        </td>
                                        {/* Attendees */}
                                        <td style={{ textAlign: 'center' }}>{booking.attendees || '—'}</td>
                                        {/* Status */}
                                        <td>
                                            <div
                                                className={`status-indicator ${booking.status?.toLowerCase()}`}
                                                style={{ color: STATUS_COLORS[booking.status] }}
                                            >
                                                <span className="dot" style={{ background: STATUS_COLORS[booking.status] }}></span>
                                                <span>{booking.status}</span>
                                            </div>
                                            {booking.rejectionReason && (
                                                <div style={{ fontSize: '0.72rem', color: '#ef4444', marginTop: '4px' }}>
                                                    {booking.rejectionReason}
                                                </div>
                                            )}
                                        </td>
                                        {/* Actions */}
                                        <td>
                                            <div className="action-button-group">
                                                {booking.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            className="btn-icon-table"
                                                            title="Approve"
                                                            onClick={() => handleApprove(booking.id)}
                                                            style={{ color: '#10b981' }}
                                                        >
                                                            <CheckIcon size={16} />
                                                        </button>
                                                        <button
                                                            className="btn-icon-table"
                                                            title="Reject"
                                                            onClick={() => handleRejectOpen(booking.id)}
                                                            style={{ color: '#ef4444', fontSize: '0.78rem', fontWeight: 700 }}
                                                        >
                                                            ✕
                                                        </button>
                                                    </>
                                                )}
                                                <button
                                                    className="btn-icon-table"
                                                    title="Delete"
                                                    onClick={() => handleDelete(booking.id)}
                                                    style={{ color: '#94a3b8' }}
                                                >
                                                    <DeleteIcon size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reject Modal */}
            {rejectModal && (
                <div
                    style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, padding: '20px',
                    }}
                    onClick={() => setRejectModal(null)}
                >
                    <div
                        style={{
                            background: '#1e293b', borderRadius: '16px', padding: '32px',
                            width: '100%', maxWidth: '460px', border: '1px solid #334155',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 style={{ color: '#f8fafc', fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>
                            Reject Booking
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: '20px' }}>
                            Provide a reason for rejection. This will be visible to the user.
                        </p>
                        <textarea
                            rows={4}
                            style={{
                                width: '100%', padding: '12px 16px', background: '#0f172a',
                                border: '1.5px solid #334155', borderRadius: '10px', color: '#f8fafc',
                                fontSize: '0.9rem', resize: 'vertical', outline: 'none',
                                fontFamily: 'inherit', boxSizing: 'border-box',
                            }}
                            placeholder="e.g. Resource unavailable due to scheduled maintenance..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                            <button
                                onClick={() => setRejectModal(null)}
                                style={{
                                    padding: '10px 20px', background: '#334155', border: 'none',
                                    borderRadius: '10px', color: '#94a3b8', fontWeight: 700, cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRejectSubmit}
                                style={{
                                    padding: '10px 20px', background: '#ef4444', border: 'none',
                                    borderRadius: '10px', color: 'white', fontWeight: 700, cursor: 'pointer',
                                }}
                            >
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingManagement;
