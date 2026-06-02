import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
    TicketIcon, SupportIcon, ClockIcon, ShieldIcon, ZapIcon,
    ArrowRightIcon, UserIcon, InfoIcon, PlusCircleIcon,
    EditIcon, DeleteIcon, RefreshCwIcon, MapPinIcon
} from '../../components/common/SystemIcons';
import './TicketingPage.css';

const CATEGORIES = ['TECHNICAL', 'MAINTENANCE', 'FACILITY', 'SAFETY', 'ADMIN'];
const PRIORITIES  = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES    = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];

/* ─── Create Ticket Modal ──────────────────────────────────────────────────── */
const CreateTicketModal = ({ onClose, onCreated }) => {
    const { user } = useAuth();
    const [form, setForm] = useState({
        title: '', description: '', category: 'TECHNICAL', priority: 'MEDIUM',
        location: '', contactEmail: user?.email || '', contactPhone: ''
    });
    const [files, setFiles]       = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const validatePhone = phone => {
        if (!phone.trim()) return true; // optional field
        // accepts: 07XXXXXXXX (10 digits) or +947XXXXXXXX (+94 + 9 digits)
        return /^07\d{8}$/.test(phone) || /^\+947\d{8}$/.test(phone);
    };

    const validate = () => {
        if (!form.title.trim()) {
            toast.error('Title is required.'); return false;
        }
        if (!form.description.trim()) {
            toast.error('Description is required.'); return false;
        }
        if (form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
            toast.error('Contact email must contain a valid @ address.'); return false;
        }
        if (form.contactPhone && !validatePhone(form.contactPhone)) {
            toast.error('Invalid phone number. Use 07XXXXXXXX or +947XXXXXXXX format.'); return false;
        }
        if (files.length > 3) {
            toast.error('Maximum 3 attachments allowed.'); return false;
        }
        return true;
    };
    const handleFiles  = e => {
        const selected = Array.from(e.target.files);
        if (selected.length > 3) {
            toast.error('Maximum 3 attachments allowed. Please select up to 3 images.');
            e.target.value = '';
            return;
        }
        setFiles(selected);
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true);
        try {
            const { data: ticket } = await api.post('/tickets', form);
            if (files.length > 0) {
                const fd = new FormData();
                files.forEach(f => fd.append('files', f));
                await api.post(`/tickets/${ticket.id}/attachments`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            toast.success('Ticket submitted successfully.');
            onClose();
            onCreated();
        } catch (err) {
            console.error('Ticket create error:', err.response?.status, err.response?.data);
            const data = err.response?.data;
            let msg = 'Failed to create ticket.';
            if (typeof data === 'string' && data.trim()) msg = data;
            else if (data?.message) msg = data.message;
            else if (typeof data === 'object') msg = Object.values(data).join(', ');
            if (err.response?.status === 413 || msg.toLowerCase().includes('upload size')) {
                msg = 'File too large. Each image must be under 5MB.';
            }
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="tk-modal-overlay" onClick={onClose}>
            <div className="tk-modal" onClick={e => e.stopPropagation()}>
                <div className="tk-modal-header">
                    <h2><PlusCircleIcon size={20} /> New Incident Ticket</h2>
                    <button className="tk-modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit} className="tk-modal-form">
                    <div className="tk-form-row">
                        <div className="tk-form-group tk-full">
                            <label>Title *</label>
                            <input name="title" value={form.title} onChange={handleChange}
                                placeholder="Brief summary of the issue" required />
                        </div>
                    </div>
                    <div className="tk-form-row">
                        <div className="tk-form-group tk-full">
                            <label>Description *</label>
                            <textarea name="description" value={form.description} onChange={handleChange}
                                placeholder="Detailed description of the incident..." rows={4} required />
                        </div>
                    </div>
                    <div className="tk-form-row">
                        <div className="tk-form-group">
                            <label>Category *</label>
                            <select name="category" value={form.category} onChange={handleChange}>
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="tk-form-group">
                            <label>Priority *</label>
                            <select name="priority" value={form.priority} onChange={handleChange}>
                                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="tk-form-row">
                        <div className="tk-form-group tk-full">
                            <label>Location / Resource</label>
                            <input name="location" value={form.location} onChange={handleChange}
                                placeholder="e.g. Room 402, AI Lab, Auditorium B" />
                        </div>
                    </div>
                    <div className="tk-form-row">
                        <div className="tk-form-group">
                            <label>Contact Email</label>
                            <input name="contactEmail" type="email" value={form.contactEmail} onChange={handleChange}
                                style={form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)
                                    ? { borderColor: '#ef4444', background: '#fef2f2' }
                                    : form.contactEmail ? { borderColor: '#10b981' } : {}} />
                            {form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail) && (
                                <p style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, margin: '4px 0 0' }}>
                                    Must contain a valid @ address
                                </p>
                            )}
                        </div>
                        <div className="tk-form-group">
                            <label>Contact Phone</label>
                            <input name="contactPhone" value={form.contactPhone} onChange={handleChange}
                                placeholder="+94 7X XXX XXXX"
                                style={form.contactPhone && !validatePhone(form.contactPhone)
                                    ? { borderColor: '#ef4444', background: '#fef2f2' }
                                    : form.contactPhone ? { borderColor: '#10b981' } : {}} />
                            {form.contactPhone && !validatePhone(form.contactPhone) && (
                                <p style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, margin: '4px 0 0' }}>
                                    Use 07XXXXXXXX or +947XXXXXXXX
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="tk-form-row">
                        <div className="tk-form-group tk-full">
                            <label>Attachments (max 3 images)</label>
                            <input type="file" accept="image/*" multiple onChange={handleFiles} />
                            {files.length > 0 && <p className="tk-file-hint">{files.length} file(s) selected</p>}
                        </div>
                    </div>
                    <div className="tk-modal-actions">
                        <button type="button" className="tk-btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="tk-btn-primary" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit Ticket'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* ─── Ticket Detail Modal ──────────────────────────────────────────────────── */
const TicketDetailModal = ({ ticket, onClose, onRefresh, currentUser }) => {
    const [comment, setComment]           = useState('');
    const [editingComment, setEditingComment] = useState(null);
    const [editContent, setEditContent]   = useState('');
    const [replyingTo, setReplyingTo]     = useState(null); // { commentId, authorName }
    const [showStatusForm, setShowStatusForm] = useState(false);
    const [statusForm, setStatusForm]     = useState({
        status: ticket.status,
        resolutionNotes: ticket.resolutionNotes || '',
        rejectionReason: ticket.rejectionReason || ''
    });
    const [sla, setSla] = useState(null);

    const isAdminOrTech = ['ADMIN','SUPER_ADMIN','TECHNICIAN','STAFF'].includes(currentUser?.role);
    const isAdmin       = ['ADMIN','SUPER_ADMIN'].includes(currentUser?.role);

    useEffect(() => {
        api.get(`/tickets/${ticket.id}/sla`).then(r => setSla(r.data)).catch(() => {});
    }, [ticket.id]);

    const submitComment = async () => {
        if (!comment.trim()) return;
        try {
            const body = { content: comment };
            if (replyingTo) body.replyToCommentId = replyingTo.commentId;
            await api.post(`/tickets/${ticket.id}/comments`, body);
            setComment('');
            setReplyingTo(null);
            toast.success('Comment added.');
            onRefresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to add comment.'); }
    };

    const saveEdit = async (commentId) => {
        try {
            await api.put(`/tickets/${ticket.id}/comments/${commentId}`, { content: editContent });
            setEditingComment(null);
            toast.success('Comment updated.');
            onRefresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to edit.'); }
    };

    const delComment = async (commentId) => {
        if (!window.confirm('Delete this comment?')) return;
        try {
            await api.delete(`/tickets/${ticket.id}/comments/${commentId}`);
            toast.success('Comment deleted.');
            onRefresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to delete.'); }
    };

    const updateStatus = async () => {
        try {
            await api.patch(`/tickets/${ticket.id}/status`, statusForm);
            toast.success('Status updated.');
            setShowStatusForm(false);
            onRefresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to update status.'); }
    };

    const selfAssign = async () => {
        try {
            await api.patch(`/tickets/${ticket.id}/assign`, {
                technicianId: currentUser.id,
                technicianName: `${currentUser.firstName} ${currentUser.lastName}`
            });
            toast.success('Ticket assigned to you.');
            onRefresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to assign.'); }
    };

    const statusClass = s => ({
        OPEN:'open', IN_PROGRESS:'in-progress',
        RESOLVED:'resolved', CLOSED:'closed', REJECTED:'rejected'
    }[s] || '');

    return (
        <div className="tk-modal-overlay" onClick={onClose}>
            <div className="tk-modal tk-modal-wide" onClick={e => e.stopPropagation()}>
                <div className="tk-modal-header">
                    <div>
                        <span className="tk-modal-id">#{ticket.id?.slice(-6).toUpperCase()}</span>
                        <h2>{ticket.title}</h2>
                    </div>
                    <button className="tk-modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="tk-detail-body">
                    {/* ── Left: main content ── */}
                    <div className="tk-detail-main">
                        <div className="tk-detail-meta">
                            <span className={`tk-priority ${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
                            <span className={`tk-status ${statusClass(ticket.status)}`}>{ticket.status?.replace('_',' ')}</span>
                            <span className="tk-category-tag">{ticket.category}</span>
                        </div>

                        <p className="tk-detail-desc">{ticket.description}</p>

                        {ticket.location && (
                            <div className="tk-info-row"><MapPinIcon size={14} />{ticket.location}</div>
                        )}

                        {ticket.resolutionNotes && (
                            <div className="tk-resolution-box">
                                <strong>Resolution Notes</strong>
                                <p>{ticket.resolutionNotes}</p>
                            </div>
                        )}

                        {ticket.rejectionReason && (
                            <div className="tk-rejection-box">
                                <strong>Rejection Reason</strong>
                                <p>{ticket.rejectionReason}</p>
                            </div>
                        )}

                        {ticket.attachments?.length > 0 && (
                            <div className="tk-attachments">
                                <strong>Attachments ({ticket.attachments.length})</strong>
                                <div className="tk-attachment-list">
                                    {ticket.attachments.map((f, i) => (
                                        <a key={i} href={`http://localhost:8081/uploads/tickets/${f}`}
                                            target="_blank" rel="noreferrer" className="tk-attachment-link">
                                            🖼 Image {i + 1}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        {sla && (
                            <div className="tk-sla-box">
                                <strong>SLA Metrics</strong>
                                <div className="tk-sla-grid">
                                    <div>
                                        <span>First Response</span>
                                        <strong>
                                            {typeof sla.timeToFirstResponseMinutes === 'number'
                                                ? `${sla.timeToFirstResponseMinutes} min`
                                                : sla.timeToFirstResponseMinutes}
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Time to Resolution</span>
                                        <strong>
                                            {sla.timeToResolutionMinutes === 'Unresolved'
                                                ? '—'
                                                : `${sla.timeToResolutionMinutes} min`}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Comments */}
                        <div className="tk-comments-section">
                            <h4>Comments ({ticket.comments?.length || 0})</h4>
                            {ticket.comments?.map(c => (
                                <div key={c.commentId} className={`tk-comment ${c.replyToCommentId ? 'tk-comment-reply' : ''}`}>
                                    <div className="tk-comment-header">
                                        <span className="tk-comment-author">{c.authorName}</span>
                                        <span className="tk-comment-role">{c.authorRole}</span>
                                        <span className="tk-comment-time">
                                            {new Date(c.createdAt).toLocaleString()}
                                            {c.edited && ' (edited)'}
                                        </span>
                                        {/* Reply button — only for admin/technician/staff */}
                                        {isAdminOrTech && !editingComment && (
                                            <button className="tk-comment-reply-btn"
                                                onClick={() => { setReplyingTo({ commentId: c.commentId, authorName: c.authorName }); setComment(''); }}>
                                                ↩ Reply
                                            </button>
                                        )}
                                        {c.authorId === currentUser?.id && (
                                            <div className="tk-comment-actions">
                                                <button onClick={() => { setEditingComment(c.commentId); setEditContent(c.content); }}>
                                                    <EditIcon size={13} />
                                                </button>
                                                <button onClick={() => delComment(c.commentId)}>
                                                    <DeleteIcon size={13} />
                                                </button>
                                            </div>
                                        )}
                                        {isAdmin && c.authorId !== currentUser?.id && (
                                            <button className="tk-comment-del-admin" onClick={() => delComment(c.commentId)}>
                                                <DeleteIcon size={13} />
                                            </button>
                                        )}
                                    </div>
                                    {/* Show quoted reply context */}
                                    {c.replyToCommentId && c.replyToAuthorName && (
                                        <div className="tk-reply-quote">
                                            ↩ replying to <strong>{c.replyToAuthorName}</strong>
                                        </div>
                                    )}
                                    {editingComment === c.commentId ? (
                                        <div className="tk-comment-edit">
                                            <textarea value={editContent}
                                                onChange={e => setEditContent(e.target.value)} rows={2} />
                                            <div style={{ display:'flex', gap:8, marginTop:6 }}>
                                                <button className="tk-btn-primary tk-btn-sm" onClick={() => saveEdit(c.commentId)}>Save</button>
                                                <button className="tk-btn-secondary tk-btn-sm" onClick={() => setEditingComment(null)}>Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="tk-comment-content">{c.content}</p>
                                    )}
                                </div>
                            ))}
                            <div className="tk-add-comment">
                                {/* Show reply context banner when replying */}
                                {replyingTo && (
                                    <div className="tk-replying-to-banner">
                                        ↩ Replying to <strong>{replyingTo.authorName}</strong>
                                        <button onClick={() => { setReplyingTo(null); setComment(''); }}>✕</button>
                                    </div>
                                )}
                                <textarea value={comment} onChange={e => setComment(e.target.value)}
                                    placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : 'Add a comment...'}
                                    rows={3} />
                                <button className="tk-btn-primary" onClick={submitComment}>
                                    {replyingTo ? 'Post Reply' : 'Post Comment'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── Right: sidebar ── */}
                    <div className="tk-detail-sidebar">
                        <div className="tk-sidebar-card">
                            <h5>Submitted By</h5>
                            <p>{ticket.submittedByName || '—'}</p>
                            {ticket.contactEmail && <p className="tk-muted">{ticket.contactEmail}</p>}
                            {ticket.contactPhone  && <p className="tk-muted">{ticket.contactPhone}</p>}
                        </div>

                        <div className="tk-sidebar-card">
                            <h5>Assigned To</h5>
                            <p>{ticket.assignedToName || 'Unassigned'}</p>
                            {isAdminOrTech && !ticket.assignedTo && (
                                <button className="tk-btn-primary tk-btn-sm" style={{ marginTop:8 }} onClick={selfAssign}>
                                    Assign to Me
                                </button>
                            )}
                        </div>

                        <div className="tk-sidebar-card">
                            <h5>Timeline</h5>
                            <div className="tk-timeline">
                                <div><span>Created</span><strong>{new Date(ticket.createdAt).toLocaleDateString()}</strong></div>
                                {ticket.firstResponseAt && <div><span>First Response</span><strong>{new Date(ticket.firstResponseAt).toLocaleDateString()}</strong></div>}
                                {ticket.resolvedAt      && <div><span>Resolved</span><strong>{new Date(ticket.resolvedAt).toLocaleDateString()}</strong></div>}
                                {ticket.closedAt        && <div><span>Closed</span><strong>{new Date(ticket.closedAt).toLocaleDateString()}</strong></div>}
                            </div>
                        </div>

                        {isAdminOrTech && (
                            <div className="tk-sidebar-card">
                                <h5>Update Status</h5>
                                {!showStatusForm ? (
                                    <button className="tk-btn-primary tk-btn-sm" onClick={() => setShowStatusForm(true)}>
                                        Change Status
                                    </button>
                                ) : (
                                    <div className="tk-status-form">
                                        <select value={statusForm.status}
                                            onChange={e => setStatusForm(f => ({ ...f, status: e.target.value }))}>
                                            {STATUSES.map(s => <option key={s}>{s}</option>)}
                                        </select>
                                        <textarea placeholder="Resolution notes (optional)"
                                            value={statusForm.resolutionNotes} rows={2}
                                            onChange={e => setStatusForm(f => ({ ...f, resolutionNotes: e.target.value }))} />
                                        {statusForm.status === 'REJECTED' && (
                                            <textarea placeholder="Rejection reason (required)"
                                                value={statusForm.rejectionReason} rows={2}
                                                onChange={e => setStatusForm(f => ({ ...f, rejectionReason: e.target.value }))} />
                                        )}
                                        <div style={{ display:'flex', gap:8 }}>
                                            <button className="tk-btn-primary tk-btn-sm" onClick={updateStatus}>Apply</button>
                                            <button className="tk-btn-secondary tk-btn-sm" onClick={() => setShowStatusForm(false)}>Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ─── Main Page ────────────────────────────────────────────────────────────── */
const TicketingPage = () => {
    const { user, isAuthenticated } = useAuth();
    const [tickets, setTickets]         = useState([]);
    const [loading, setLoading]         = useState(true);
    const [showCreate, setShowCreate]   = useState(false);
    const [selected, setSelected]       = useState(null);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [viewMode, setViewMode]       = useState('all');

    const isAdminOrTech = isAuthenticated && ['ADMIN','SUPER_ADMIN','TECHNICIAN','STAFF'].includes(user?.role);
    const isTech        = isAuthenticated && ['TECHNICIAN','STAFF'].includes(user?.role);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const ep = viewMode === 'my' ? '/tickets/my'
                     : viewMode === 'assigned' ? '/tickets/assigned'
                     : '/tickets';
            const { data } = await api.get(ep);
            setTickets(Array.isArray(data) ? data : []);
        } catch (err) {
            const msg = err.response?.data || err.message || 'Failed to load tickets.';
            toast.error(typeof msg === 'string' ? msg : 'Failed to load tickets.');
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) fetchTickets();
        else setLoading(false);
    }, [isAuthenticated, viewMode]);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this ticket?')) return;
        try {
            await api.delete(`/tickets/${id}`);
            toast.success('Ticket deleted.');
            fetchTickets();
        } catch (err) { toast.error(err.response?.data || 'Cannot delete this ticket.'); }
    };

    const refreshSelected = async () => {
        if (!selected) return;
        try {
            const { data } = await api.get(`/tickets/${selected.id}`);
            setSelected(data);
            fetchTickets();
        } catch {}
    };

    const filtered = filterStatus === 'ALL' ? tickets : tickets.filter(t => t.status === filterStatus);

    const statusClass = s => ({
        OPEN:'open', IN_PROGRESS:'in-progress',
        RESOLVED:'resolved', CLOSED:'closed', REJECTED:'rejected'
    }[s] || '');

    return (
        <div className="ticketing-page">
            <div className="tk-hero">
                <div className="tk-hero-content">
                    <div className="tk-hero-badge"><SupportIcon size={14} /> CAMPUS ASSISTANCE</div>
                    <h1>Incident <span>Ticketing Hub</span></h1>
                    <p>Report, track, and resolve campus incidents with real-time status updates.</p>
                </div>
            </div>

            <div className="tk-container">
                {/* Sidebar */}
                <div className="tk-sidebar">
                    <div className="tk-support-card platinum">
                        <ZapIcon className="tk-card-icon" />
                        <h3>Quick Response</h3>
                        <p>Average response time: <strong>&lt; 15 mins</strong></p>
                        {isAuthenticated
                            ? <button className="tk-btn-create" onClick={() => setShowCreate(true)}>New Ticket <ArrowRightIcon size={16} /></button>
                            : <p style={{ color:'#94a3b8', fontSize:'0.85rem' }}>Login to submit a ticket</p>
                        }
                    </div>

                    {isAuthenticated && (
                        <div className="tk-support-card glass">
                            <h3>View</h3>
                            {[
                                { key:'all',      label:'All Tickets' },
                                { key:'my',       label:'My Tickets' },
                                ...(isTech ? [{ key:'assigned', label:'Assigned to Me' }] : [])
                            ].map(v => (
                                <button key={v.key}
                                    className={`tk-view-btn ${viewMode === v.key ? 'active' : ''}`}
                                    onClick={() => setViewMode(v.key)}>
                                    {v.label}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="tk-support-card glass">
                        <ShieldIcon className="tk-card-icon" />
                        <h3>Secure Tracking</h3>
                        <p>All interactions are logged in the SCOH audit ledger.</p>
                    </div>
                </div>

                {/* Main */}
                <div className="tk-main">
                    <div className="tk-section-header">
                        <h2>Active <span>Requests</span></h2>
                        <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                            <select className="tk-filter-select" value={filterStatus}
                                onChange={e => setFilterStatus(e.target.value)}>
                                <option value="ALL">All Status</option>
                                {STATUSES.map(s => <option key={s}>{s}</option>)}
                            </select>
                            <button className="tk-refresh-btn" onClick={fetchTickets}><RefreshCwIcon size={16} /></button>
                            <span className="tk-count">{filtered.length} Records</span>
                        </div>
                    </div>

                    {!isAuthenticated ? (
                        <div className="tk-empty">
                            <SupportIcon size={48} />
                            <p>Please log in to view and manage tickets.</p>
                        </div>
                    ) : loading ? (
                        <div className="tk-empty"><p>Loading tickets...</p></div>
                    ) : filtered.length === 0 ? (
                        <div className="tk-empty">
                            <TicketIcon size={48} />
                            <p>No tickets found.</p>
                            <button className="tk-btn-primary" onClick={() => setShowCreate(true)}>Create First Ticket</button>
                        </div>
                    ) : (
                        <div className="tk-list">
                            {filtered.map(ticket => (
                                <div key={ticket.id} className="tk-card" onClick={() => setSelected(ticket)}>
                                    <div className="tk-card-header">
                                        <div className="tk-card-id-section">
                                            <TicketIcon size={18} />
                                            <span className="tk-card-id">#{ticket.id?.slice(-6).toUpperCase()}</span>
                                            <span className={`tk-priority ${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
                                        </div>
                                        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                                            <div className={`tk-status ${statusClass(ticket.status)}`}>
                                                {ticket.status?.replace('_',' ')}
                                            </div>
                                            {(ticket.submittedBy === user?.id || isAdminOrTech) && (
                                                <button className="tk-delete-btn"
                                                    onClick={e => handleDelete(ticket.id, e)} title="Delete">
                                                    <DeleteIcon size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="tk-card-body">
                                        <h3>{ticket.title}</h3>
                                        <p>{ticket.description?.slice(0,120)}{ticket.description?.length > 120 ? '...' : ''}</p>
                                    </div>
                                    <div className="tk-card-footer">
                                        <div className="tk-footer-info">
                                            <div className="tk-info-item"><InfoIcon size={14} /><span>{ticket.category}</span></div>
                                            <div className="tk-info-item"><ClockIcon size={14} /><span>{new Date(ticket.createdAt).toLocaleDateString()}</span></div>
                                            {ticket.assignedToName && <div className="tk-info-item"><UserIcon size={14} /><span>{ticket.assignedToName}</span></div>}
                                            {ticket.attachments?.length > 0 && <div className="tk-info-item"><span>📎 {ticket.attachments.length}</span></div>}
                                        </div>
                                        <button className="tk-btn-details">View Details</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {showCreate && (
                <CreateTicketModal onClose={() => setShowCreate(false)} onCreated={fetchTickets} />
            )}
            {selected && (
                <TicketDetailModal ticket={selected} currentUser={user}
                    onClose={() => setSelected(null)} onRefresh={refreshSelected} />
            )}
        </div>
    );
};

export default TicketingPage;
