import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DateTimePicker from '../../components/common/DateTimePicker';
import './BookingPage.css';

// Generate a QR code image URL for a booking (innovation: QR check-in)
const getQRUrl = (bookingId) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=SCOH-BOOKING:${bookingId}&bgcolor=ffffff&color=1e293b&margin=8`;

const STATUS_COLORS = {
    PENDING: 'status-pending',
    APPROVED: 'status-approved',
    REJECTED: 'status-rejected',
    CANCELLED: 'status-cancelled',
};

// Local "YYYY-MM-DDTHH:MM:SS" — no UTC shift
const getLocalNowISO = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const emptyForm = {
    resourceId: '', resourceName: '', resourceCategory: '', resourceLocation: '',
    purpose: '', attendees: '', startTime: '', endTime: '',
};

const BookingPage = () => {
    const { user, isAuthenticated } = useAuth();
    const [searchParams] = useSearchParams();

    const [tab, setTab] = useState('new');
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [nowISO, setNowISO] = useState(getLocalNowISO());
    const [myBookingsView, setMyBookingsView] = useState('grid'); // 'grid' or 'table'

    // Availability check
    const [availability, setAvailability] = useState(null);
    const availTimer = useRef(null);

    const [myBookings, setMyBookings] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [resources, setResources] = useState([]);
    const [loadingResources, setLoadingResources] = useState(false);

    const [rejectModal, setRejectModal] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [qrModal, setQrModal] = useState(null); // booking object for QR display

    const isAdmin = user && ['ADMIN', 'SUPER_ADMIN'].includes(user.role);

    // Keep nowISO fresh every 30s
    useEffect(() => {
        const t = setInterval(() => setNowISO(getLocalNowISO()), 30000);
        return () => clearInterval(t);
    }, []);

    // Load resources from API (same as catalogue)
    useEffect(() => {
        setLoadingResources(true);
        api.get('/resources')
            .then(({ data }) => setResources(data.filter(r => r.status === 'ACTIVE')))
            .catch(() => {})
            .finally(() => setLoadingResources(false));
    }, []);

    // Pre-fill from catalogue query params — wait for resources to load
    useEffect(() => {
        const rid = searchParams.get('resourceId');
        if (!rid || resources.length === 0) return;
        const matched = resources.find(r => String(r.id) === rid);
        setForm(f => ({
            ...f,
            resourceId: rid,
            resourceName: matched ? matched.name : (searchParams.get('resourceName') || ''),
            resourceCategory: matched ? (matched.type || '') : (searchParams.get('resourceCategory') || ''),
            resourceLocation: matched ? (matched.location || '') : (searchParams.get('resourceLocation') || ''),
        }));
    }, [searchParams, resources]);

    useEffect(() => {
        if (tab === 'my') fetchMyBookings();
        if (tab === 'admin' && isAdmin) fetchAllBookings();
    }, [tab]);

    // Smart availability check — debounced
    useEffect(() => {
        setAvailability(null);
        if (!form.resourceId || !form.startTime || !form.endTime) return;
        if (form.endTime <= form.startTime) return;

        clearTimeout(availTimer.current);
        setAvailability('checking');
        availTimer.current = setTimeout(async () => {
            try {
                const res = await api.get('/bookings/check-availability', {
                    params: {
                        resourceId: form.resourceId,
                        startTime: form.startTime,
                        endTime: form.endTime,
                    },
                });
                setAvailability(res.data.available ? 'available' : 'conflict');
            } catch {
                setAvailability(null);
            }
        }, 600);

        return () => clearTimeout(availTimer.current);
    }, [form.resourceId, form.startTime, form.endTime]);

    const fetchMyBookings = async () => {
        setLoadingBookings(true);
        try { setMyBookings((await api.get('/bookings/my')).data); }
        catch { toast.error('Failed to load your bookings'); }
        finally { setLoadingBookings(false); }
    };

    const fetchAllBookings = async () => {
        setLoadingBookings(true);
        try { setAllBookings((await api.get('/bookings')).data); }
        catch { toast.error('Failed to load bookings'); }
        finally { setLoadingBookings(false); }
    };

    const handleResourceSelect = (e) => {
        const res = resources.find(r => String(r.id) === e.target.value);
        setAvailability(null);
        if (res) {
            setForm(f => ({ ...f, resourceId: String(res.id), resourceName: res.name, resourceCategory: res.type || '', resourceLocation: res.location || '' }));
        } else {
            setForm(f => ({ ...f, resourceId: '', resourceName: '', resourceCategory: '', resourceLocation: '' }));
        }
    };

    const handleStartChange = (val) => {
        setForm(f => ({
            ...f,
            startTime: val,
            // clear end if it's before or equal to new start
            endTime: f.endTime && f.endTime <= val ? '' : f.endTime,
        }));
    };

    const handleEndChange = (val) => {
        if (form.startTime && val <= form.startTime) {
            toast.error('End time must be after start time');
            return;
        }
        setForm(f => ({ ...f, endTime: val }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) { toast.error('Please log in to make a booking'); return; }
        if (!form.startTime) { toast.error('Please select a start date & time'); return; }
        if (!form.endTime) { toast.error('Please select an end date & time'); return; }
        if (availability === 'conflict') { toast.error('This time slot has a conflict. Choose another time.'); return; }

        setSubmitting(true);
        try {
            await api.post('/bookings', {
                ...form,
                attendees: parseInt(form.attendees) || 1,
                startTime: form.startTime,
                endTime: form.endTime,
            });
            toast.success('Booking request submitted! Awaiting admin approval.');
            setForm(emptyForm);
            setAvailability(null);
            setTab('my');
            fetchMyBookings();
        } catch (err) {
            toast.error(err.response?.data?.error || err.response?.data || 'Failed to submit booking');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('Cancel this booking?')) return;
        try { await api.patch(`/bookings/${id}/cancel`); toast.success('Booking cancelled'); fetchMyBookings(); }
        catch (err) { toast.error(err.response?.data?.error || 'Failed to cancel'); }
    };

    const handleApprove = async (id) => {
        try { await api.put(`/bookings/${id}/approve`); toast.success('Booking approved'); fetchAllBookings(); }
        catch (err) { toast.error(err.response?.data?.error || 'Failed to approve'); }
    };

    const handleRejectSubmit = async () => {
        if (!rejectReason.trim()) { toast.error('Please provide a rejection reason'); return; }
        try {
            await api.put(`/bookings/${rejectModal}/reject`, { reason: rejectReason });
            toast.success('Booking rejected');
            setRejectModal(null); setRejectReason('');
            fetchAllBookings();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to reject'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Permanently delete this booking record?')) return;
        try { await api.delete(`/bookings/${id}`); toast.success('Booking deleted'); fetchAllBookings(); }
        catch (err) { toast.error(err.response?.data?.error || 'Failed to delete'); }
    };

    const fmt = (dt) => dt ? new Date(dt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

    const AvailBadge = () => {
        if (!form.resourceId || !form.startTime || !form.endTime) return null;
        if (availability === 'checking') return <div className="avail-badge checking">⏳ Checking availability...</div>;
        if (availability === 'available') return <div className="avail-badge available">✓ This time slot is available</div>;
        if (availability === 'conflict') return <div className="avail-badge conflict">✗ Conflict — this slot is already booked. Choose another time.</div>;
        return null;
    };

    return (
        <div className="bk-page">
            <div className="bk-hero">
                <div className="bk-hero-inner">
                    <span className="bk-hero-badge">BOOKING MANAGEMENT</span>
                    <h1>Resource <span>Booking</span></h1>
                    <p>Request, track, and manage facility bookings across the Smart Campus.</p>
                </div>
            </div>

            <div className="bk-tabs-bar">
                <div className="bk-tabs-inner">
                    <button className={`bk-tab ${tab === 'new' ? 'active' : ''}`} onClick={() => setTab('new')}>New Booking</button>
                    <button className={`bk-tab ${tab === 'my' ? 'active' : ''}`} onClick={() => setTab('my')}>My Bookings</button>
                    {isAdmin && (
                        <button className={`bk-tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>All Bookings (Admin)</button>
                    )}
                </div>
            </div>

            <div className="bk-content">

                {/* NEW BOOKING */}
                {tab === 'new' && (
                    <div className="bk-form-card">
                        <h2 className="bk-section-title">Submit a Booking Request</h2>
                        <p className="bk-section-sub">Fill in the details below. Your request will be reviewed by an admin.</p>

                        <form onSubmit={handleSubmit} className="bk-form">

                            <div className="bk-field-group">
                                <label className="bk-label">Select Resource *</label>
                                <select className="bk-select" value={form.resourceId} onChange={handleResourceSelect} required disabled={loadingResources}>
                                    <option value="">{loadingResources ? 'Loading resources...' : '— Choose a facility or asset —'}</option>
                                    {resources.map(r => (
                                        <option key={r.id} value={String(r.id)}>
                                            {r.name} ({r.type?.replace(/_/g, ' ')}) — {r.location}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {form.resourceId && (
                                <div className="bk-resource-pill">
                                    <span className="pill-id">{form.resourceId}</span>
                                    <span className="pill-name">{form.resourceName}</span>
                                    <span className="pill-loc">{form.resourceLocation}</span>
                                </div>
                            )}

                            <div className="bk-field-group">
                                <label className="bk-label">Purpose *</label>
                                <input className="bk-input" type="text"
                                    placeholder="e.g. Group project meeting, Lab session, Workshop"
                                    value={form.purpose}
                                    onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
                                    required />
                            </div>

                            <div className="bk-field-group">
                                <label className="bk-label">Expected Attendees</label>
                                <input className="bk-input" type="number" min="1" placeholder="e.g. 15"
                                    value={form.attendees}
                                    onChange={e => setForm(f => ({ ...f, attendees: e.target.value }))} />
                            </div>

                            {/* Custom DateTime Pickers */}
                            <div className="bk-datetime-row">
                                <DateTimePicker
                                    label="Start Date & Time"
                                    value={form.startTime}
                                    onChange={handleStartChange}
                                    minValue={nowISO}
                                    required
                                />
                                <DateTimePicker
                                    label="End Date & Time"
                                    value={form.endTime}
                                    onChange={handleEndChange}
                                    minValue={form.startTime || nowISO}
                                    disabled={!form.startTime}
                                    required
                                />
                            </div>

                            {!form.startTime && (
                                <span className="bk-field-hint">Select start date & time first before choosing end time</span>
                            )}

                            <AvailBadge />

                            <button
                                type="submit"
                                className="bk-submit-btn"
                                disabled={submitting || availability === 'conflict' || availability === 'checking'}
                            >
                                {submitting ? 'Submitting...' : 'Submit Booking Request'}
                            </button>
                        </form>
                    </div>
                )}

                {/* MY BOOKINGS */}
                {tab === 'my' && (
                    <div className="bk-list-section">
                        <div className="bk-list-header">
                            <h2 className="bk-section-title">My Bookings</h2>
                            <div className="bk-list-controls">
                                <select
                                    className="bk-view-select"
                                    value={myBookingsView}
                                    onChange={e => setMyBookingsView(e.target.value)}
                                >
                                    <option value="grid">⊞ Grid View</option>
                                    <option value="table">☰ Table View</option>
                                </select>
                                <button className="bk-refresh-btn" onClick={fetchMyBookings}>Refresh</button>
                            </div>
                        </div>
                        {loadingBookings ? (
                            <div className="bk-loading">Loading...</div>
                        ) : myBookings.length === 0 ? (
                            <div className="bk-empty">
                                <p>No bookings yet. <button className="bk-link-btn" onClick={() => setTab('new')}>Make your first booking →</button></p>
                            </div>
                        ) : myBookingsView === 'grid' ? (
                            <div className="bk-cards">
                                {myBookings.map(b => (
                                    <div key={b.id} className="bk-card">
                                        <div className="bk-card-top">
                                            <div>
                                                <span className="bk-card-resource">{b.resourceName}</span>
                                                <span className="bk-card-loc">{b.resourceLocation}</span>
                                            </div>
                                            <span className={`bk-status-badge ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                                        </div>
                                        <div className="bk-card-body">
                                            <div className="bk-card-row"><span>Purpose</span><span>{b.purpose}</span></div>
                                            <div className="bk-card-row"><span>Attendees</span><span>{b.attendees || '—'}</span></div>
                                            <div className="bk-card-row"><span>From</span><span>{fmt(b.startTime)}</span></div>
                                            <div className="bk-card-row"><span>To</span><span>{fmt(b.endTime)}</span></div>
                                            {b.rejectionReason && (
                                                <div className="bk-card-row bk-rejection"><span>Reason</span><span>{b.rejectionReason}</span></div>
                                            )}
                                        </div>
                                        <div className="bk-card-footer">
                                            <span className="bk-card-date">Submitted: {fmt(b.createdAt)}</span>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                {b.status === 'APPROVED' && (
                                                    <button className="bk-qr-btn" onClick={() => setQrModal(b)} title="Show QR Check-in Code">
                                                        QR Check-in
                                                    </button>
                                                )}
                                                {(b.status === 'APPROVED' || b.status === 'PENDING') && (
                                                    <button className="bk-cancel-btn" onClick={() => handleCancel(b.id)}>Cancel</button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bk-admin-table-wrap">
                                <table className="bk-admin-table">
                                    <thead>
                                        <tr>
                                            <th>Resource</th>
                                            <th>Purpose</th>
                                            <th>Attendees</th>
                                            <th>From</th>
                                            <th>To</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myBookings.map(b => (
                                            <tr key={b.id}>
                                                <td>
                                                    <div className="tbl-resource">{b.resourceName}</div>
                                                    <div className="tbl-sub">{b.resourceLocation}</div>
                                                </td>
                                                <td>{b.purpose}</td>
                                                <td>{b.attendees || '—'}</td>
                                                <td>{fmt(b.startTime)}</td>
                                                <td>{fmt(b.endTime)}</td>
                                                <td>
                                                    <span className={`bk-status-badge ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                                                    {b.rejectionReason && <div className="tbl-sub" style={{ color: '#ef4444' }}>{b.rejectionReason}</div>}
                                                </td>
                                                <td className="tbl-actions">
                                                    {b.status === 'APPROVED' && (
                                                        <button className="tbl-btn" style={{ background: '#e0e7ff', color: '#6366f1' }} onClick={() => setQrModal(b)}>QR</button>
                                                    )}
                                                    {(b.status === 'APPROVED' || b.status === 'PENDING') && (
                                                        <button className="tbl-btn reject" onClick={() => handleCancel(b.id)}>Cancel</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ADMIN VIEW */}
                {tab === 'admin' && isAdmin && (
                    <div className="bk-list-section">
                        <div className="bk-list-header">
                            <h2 className="bk-section-title">All Booking Requests</h2>
                            <button className="bk-refresh-btn" onClick={fetchAllBookings}>Refresh</button>
                        </div>
                        {loadingBookings ? (
                            <div className="bk-loading">Loading...</div>
                        ) : allBookings.length === 0 ? (
                            <div className="bk-empty"><p>No bookings in the system.</p></div>
                        ) : (
                            <div className="bk-admin-table-wrap">
                                <table className="bk-admin-table">
                                    <thead>
                                        <tr>
                                            <th>Resource</th><th>User</th><th>Purpose</th>
                                            <th>Attendees</th><th>From</th><th>To</th>
                                            <th>Status</th><th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allBookings.map(b => (
                                            <tr key={b.id}>
                                                <td><div className="tbl-resource">{b.resourceName}</div><div className="tbl-sub">{b.resourceLocation}</div></td>
                                                <td><div>{b.userName}</div><div className="tbl-sub">{b.userEmail}</div></td>
                                                <td>{b.purpose}</td>
                                                <td>{b.attendees || '—'}</td>
                                                <td>{fmt(b.startTime)}</td>
                                                <td>{fmt(b.endTime)}</td>
                                                <td>
                                                    <span className={`bk-status-badge ${STATUS_COLORS[b.status]}`}>{b.status}</span>
                                                    {b.rejectionReason && <div className="tbl-sub">{b.rejectionReason}</div>}
                                                </td>
                                                <td className="tbl-actions">
                                                    {b.status === 'PENDING' && (
                                                        <>
                                                            <button className="tbl-btn approve" onClick={() => handleApprove(b.id)}>Approve</button>
                                                            <button className="tbl-btn reject" onClick={() => { setRejectModal(b.id); setRejectReason(''); }}>Reject</button>
                                                        </>
                                                    )}
                                                    <button className="tbl-btn delete" onClick={() => handleDelete(b.id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Reject Modal */}
            {rejectModal && (
                <div className="bk-modal-overlay" onClick={() => setRejectModal(null)}>
                    <div className="bk-modal" onClick={e => e.stopPropagation()}>
                        <h3>Reject Booking</h3>
                        <p>Provide a reason for rejection (visible to the user).</p>
                        <textarea className="bk-modal-textarea" rows={4}
                            placeholder="e.g. Resource unavailable due to maintenance..."
                            value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
                        <div className="bk-modal-actions">
                            <button className="bk-modal-cancel" onClick={() => setRejectModal(null)}>Cancel</button>
                            <button className="bk-modal-confirm" onClick={handleRejectSubmit}>Confirm Rejection</button>
                        </div>
                    </div>
                </div>
            )}

            {/* QR Check-in Modal (Innovation) */}
            {qrModal && (
                <div className="bk-modal-overlay" onClick={() => setQrModal(null)}>
                    <div className="bk-modal" style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <h3>QR Check-in Code</h3>
                        <p>Present this QR code at the facility entrance to verify your approved booking.</p>
                        <div style={{ margin: '20px auto', display: 'inline-block', padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            <img
                                src={getQRUrl(qrModal.id)}
                                alt="Booking QR Code"
                                width={160}
                                height={160}
                                style={{ display: 'block', borderRadius: '6px' }}
                            />
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '4px' }}>
                            <strong style={{ color: '#0f172a' }}>{qrModal.resourceName}</strong>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '4px' }}>
                            {fmt(qrModal.startTime)} → {fmt(qrModal.endTime)}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'monospace', marginBottom: '20px' }}>
                            ID: {qrModal.id}
                        </div>
                        <div className="bk-modal-actions" style={{ justifyContent: 'center' }}>
                            <button className="bk-modal-cancel" onClick={() => setQrModal(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingPage;
