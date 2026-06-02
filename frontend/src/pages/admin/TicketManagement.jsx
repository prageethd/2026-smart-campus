import React, { useState, useEffect } from 'react';
import {
    TicketIcon, SearchIcon, ShieldAlertIcon, ActivityIcon,
    RefreshCwIcon, CheckIcon, ShieldCheckIcon, UserIcon, ClockIcon,
    EditIcon, DeleteIcon, MapPinIcon, InfoIcon, EyeIcon
} from '../../components/common/SystemIcons';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import './AdminShared.css';
import './AdminManagement.css';
import './TicketManagement.css';

const SPECIALTY_COLORS = {
    TECHNICAL:   { bg: '#eef2ff', color: '#6366f1' },
    MAINTENANCE: { bg: '#fef3c7', color: '#d97706' },
    FACILITY:    { bg: '#ecfdf5', color: '#10b981' },
    SAFETY:      { bg: '#fee2e2', color: '#ef4444' },
};

/* ── Assign Modal ─────────────────────────────────────────────────────────── */
const AssignModal = ({ ticket, technicians, onClose, onAssigned }) => {
    const [selectedTech, setSelectedTech] = useState('');
    const [saving, setSaving] = useState(false);

    const handleAssign = async () => {
        if (!selectedTech) { toast.error('Please select a technician.'); return; }
        const tech = technicians.find(t => t.id === selectedTech);

        // Warn admin if ticket is already assigned to someone
        if (ticket.assignedTo && ticket.assignedToName) {
            const confirmed = window.confirm(
                `This ticket is already assigned to ${ticket.assignedToName}.\n\nReassign to ${tech.firstName} ${tech.lastName}?`
            );
            if (!confirmed) return;
        }

        setSaving(true);
        try {
            await api.put(`/tickets/${ticket.id}/assign`, {
                technicianId: tech.id,
                technicianName: `${tech.firstName} ${tech.lastName}`
            });
            toast.success(`Ticket assigned to ${tech.firstName} ${tech.lastName}.`);
            onAssigned();
            onClose();
        } catch (err) {
            toast.error(err.response?.data || 'Failed to assign ticket.');
        } finally { setSaving(false); }
    };

    return (
        <div className="tm-overlay" onClick={onClose}>
            <div className="tm-modal" onClick={e => e.stopPropagation()}>
                <div className="tm-modal-header">
                    <h3>Assign Technician</h3>
                    <button className="tm-close" onClick={onClose}>✕</button>
                </div>
                <div className="tm-modal-body">
                    <p className="tm-ticket-title">Ticket: <strong>{ticket.title}</strong></p>
                    {ticket.assignedToName && (
                        <div className="tm-already-assigned">
                            ⚠ Currently assigned to <strong>{ticket.assignedToName}</strong> — selecting a new technician will reassign.
                        </div>
                    )}
                    <label className="tm-label">Select Technician</label>

                    {technicians.length === 0 ? (
                        <p className="tm-no-tech">No technicians registered yet.</p>
                    ) : (
                        <div className="tm-tech-list">
                            {technicians.map(t => {
                                const sc = SPECIALTY_COLORS[t.specialty] || { bg: '#f1f5f9', color: '#475569' };
                                const isSelected = selectedTech === t.id;
                                return (
                                    <div key={t.id}
                                        className={`tm-tech-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => setSelectedTech(t.id)}>
                                        <div className="tm-tech-info">
                                            <span className="tm-tech-name">{t.firstName} {t.lastName}</span>
                                            <span className="tm-tech-id">{t.technicianId || t.email}</span>
                                        </div>
                                        <span className="tm-tech-specialty" style={{ background: sc.bg, color: sc.color }}>
                                            {t.specialty || '—'}
                                        </span>
                                        {isSelected && <span className="tm-tech-check">✓</span>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                <div className="tm-modal-footer">
                    <button className="tm-btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="tm-btn-primary" onClick={handleAssign} disabled={saving || !selectedTech}>
                        {saving ? 'Assigning...' : 'Assign'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ── Status Update Modal ──────────────────────────────────────────────────── */
const StatusModal = ({ ticket, onClose, onUpdated }) => {
    const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];
    const [form, setForm] = useState({
        status: ticket.status,
        resolutionNotes: ticket.resolutionNotes || '',
        rejectionReason: ticket.rejectionReason || ''
    });
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.patch(`/tickets/${ticket.id}/status`, form);
            toast.success('Ticket status updated.');
            onUpdated();
            onClose();
        } catch (err) {
            toast.error(err.response?.data || 'Failed to update status.');
        } finally { setSaving(false); }
    };

    return (
        <div className="tm-overlay" onClick={onClose}>
            <div className="tm-modal" onClick={e => e.stopPropagation()}>
                <div className="tm-modal-header">
                    <h3>Update Status</h3>
                    <button className="tm-close" onClick={onClose}>✕</button>
                </div>
                <div className="tm-modal-body">
                    <p className="tm-ticket-title">Ticket: <strong>{ticket.title}</strong></p>
                    <label className="tm-label">New Status</label>
                    <select className="tm-select" value={form.status}
                        onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <label className="tm-label" style={{ marginTop: 12 }}>Resolution Notes {form.status === 'RESOLVED' && <span style={{ color: '#ef4444' }}>*</span>}</label>
                    <textarea className="tm-textarea" rows={3} value={form.resolutionNotes}
                        onChange={e => setForm(f => ({ ...f, resolutionNotes: e.target.value }))}
                        placeholder="Describe what was done..." />
                    {form.status === 'REJECTED' && (
                        <>
                            <label className="tm-label" style={{ marginTop: 12 }}>Rejection Reason <span style={{ color: '#ef4444' }}>*</span></label>
                            <textarea className="tm-textarea" rows={2} value={form.rejectionReason}
                                onChange={e => setForm(f => ({ ...f, rejectionReason: e.target.value }))}
                                placeholder="Reason for rejection..." />
                        </>
                    )}
                </div>
                <div className="tm-modal-footer">
                    <button className="tm-btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="tm-btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Apply'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ── Ticket Detail Modal ──────────────────────────────────────────────────── */
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];

const TicketDetailModal = ({ ticket: initialTicket, currentUser, onClose, onRefresh }) => {
    const [ticket, setTicket]             = useState(initialTicket);
    const [comment, setComment]           = useState('');
    const [replyingTo, setReplyingTo]     = useState(null);
    const [editingComment, setEditingComment] = useState(null);
    const [editContent, setEditContent]   = useState('');
    const [sla, setSla]                   = useState(null);
    const [submitting, setSubmitting]     = useState(false);

    useEffect(() => {
        api.get(`/tickets/${ticket.id}/sla`).then(r => setSla(r.data)).catch(() => {});
    }, [ticket.id]);

    const refresh = async () => {
        try {
            const { data } = await api.get(`/tickets/${ticket.id}`);
            setTicket(data);
            onRefresh();
        } catch {}
    };

    const submitComment = async () => {
        if (!comment.trim()) return;
        setSubmitting(true);
        try {
            const body = { content: comment };
            if (replyingTo) body.replyToCommentId = replyingTo.commentId;
            await api.post(`/tickets/${ticket.id}/comments`, body);
            setComment('');
            setReplyingTo(null);
            toast.success('Comment added.');
            refresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to add comment.'); }
        finally { setSubmitting(false); }
    };

    const saveEdit = async (commentId) => {
        try {
            await api.put(`/tickets/${ticket.id}/comments/${commentId}`, { content: editContent });
            setEditingComment(null);
            toast.success('Comment updated.');
            refresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to edit.'); }
    };

    const delComment = async (commentId) => {
        if (!window.confirm('Delete this comment?')) return;
        try {
            await api.delete(`/tickets/${ticket.id}/comments/${commentId}`);
            toast.success('Comment deleted.');
            refresh();
        } catch (err) { toast.error(err.response?.data || 'Failed to delete.'); }
    };

    const statusClass = s => ({
        OPEN:'open', IN_PROGRESS:'in-progress',
        RESOLVED:'resolved', CLOSED:'closed', REJECTED:'rejected'
    }[s] || '');

    return (
        <div className="tm-overlay" onClick={onClose}>
            <div className="tm-detail-modal" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="tm-detail-header">
                    <div>
                        <span className="tm-detail-id">#{ticket.id?.slice(-6).toUpperCase()}</span>
                        <h3>{ticket.title}</h3>
                    </div>
                    <button className="tm-close" onClick={onClose}>✕</button>
                </div>

                <div className="tm-detail-body">
                    {/* ── Left: main content ── */}
                    <div className="tm-detail-main">
                        <div className="tm-detail-meta">
                            <span className={`tm-priority tm-priority-${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
                            <span className={`tm-detail-status ${statusClass(ticket.status)}`}>{ticket.status?.replace('_',' ')}</span>
                            <span className="tm-category-tag">{ticket.category}</span>
                        </div>

                        <p className="tm-detail-desc">{ticket.description}</p>

                        {ticket.location && (
                            <div className="tm-info-row"><MapPinIcon size={14} />{ticket.location}</div>
                        )}

                        {ticket.resolutionNotes && (
                            <div className="tm-resolution-box">
                                <strong>Resolution Notes</strong>
                                <p>{ticket.resolutionNotes}</p>
                            </div>
                        )}

                        {ticket.rejectionReason && (
                            <div className="tm-rejection-box">
                                <strong>Rejection Reason</strong>
                                <p>{ticket.rejectionReason}</p>
                            </div>
                        )}

                        {ticket.attachments?.length > 0 && (
                            <div className="tm-attachments">
                                <strong>Attachments ({ticket.attachments.length})</strong>
                                <div className="tm-attachment-list">
                                    {ticket.attachments.map((f, i) => (
                                        <a key={i} href={`http://localhost:8081/uploads/tickets/${f}`}
                                            target="_blank" rel="noreferrer" className="tm-attachment-link">
                                            🖼 Image {i + 1}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        {sla && (
                            <div className="tm-sla-box">
                                <strong>SLA Metrics</strong>
                                <div className="tm-sla-grid">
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
                        <div className="tm-comments-section">
                            <h4>Comments ({ticket.comments?.length || 0})</h4>
                            {ticket.comments?.map(c => (
                                <div key={c.commentId} className={`tm-comment ${c.replyToCommentId ? 'tm-comment-reply' : ''}`}>
                                    <div className="tm-comment-header">
                                        <span className="tm-comment-author">{c.authorName}</span>
                                        <span className="tm-comment-role">{c.authorRole}</span>
                                        <span className="tm-comment-time">
                                            {new Date(c.createdAt).toLocaleString()}
                                            {c.edited && ' (edited)'}
                                        </span>
                                        <button className="tm-reply-btn"
                                            onClick={() => { setReplyingTo({ commentId: c.commentId, authorName: c.authorName }); setComment(''); }}>
                                            ↩ Reply
                                        </button>
                                        {c.authorId === currentUser?.id && (
                                            <div className="tm-comment-actions">
                                                <button onClick={() => { setEditingComment(c.commentId); setEditContent(c.content); }}>
                                                    <EditIcon size={13} />
                                                </button>
                                                <button onClick={() => delComment(c.commentId)}>
                                                    <DeleteIcon size={13} />
                                                </button>
                                            </div>
                                        )}
                                        {c.authorId !== currentUser?.id && (
                                            <button className="tm-comment-del" onClick={() => delComment(c.commentId)}>
                                                <DeleteIcon size={13} />
                                            </button>
                                        )}
                                    </div>
                                    {c.replyToCommentId && c.replyToAuthorName && (
                                        <div className="tm-reply-quote">↩ replying to <strong>{c.replyToAuthorName}</strong></div>
                                    )}
                                    {editingComment === c.commentId ? (
                                        <div className="tm-comment-edit">
                                            <textarea value={editContent} onChange={e => setEditContent(e.target.value)} rows={2} />
                                            <div style={{ display:'flex', gap:8, marginTop:6 }}>
                                                <button className="tm-btn-primary" style={{ padding:'5px 14px', fontSize:'0.8rem' }} onClick={() => saveEdit(c.commentId)}>Save</button>
                                                <button className="tm-btn-secondary" style={{ padding:'5px 14px', fontSize:'0.8rem' }} onClick={() => setEditingComment(null)}>Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="tm-comment-content">{c.content}</p>
                                    )}
                                </div>
                            ))}

                            <div className="tm-add-comment">
                                {replyingTo && (
                                    <div className="tm-replying-banner">
                                        ↩ Replying to <strong>{replyingTo.authorName}</strong>
                                        <button onClick={() => { setReplyingTo(null); setComment(''); }}>✕</button>
                                    </div>
                                )}
                                <textarea value={comment} onChange={e => setComment(e.target.value)}
                                    placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : 'Add a comment as admin...'}
                                    rows={3} />
                                <button className="tm-btn-primary" onClick={submitComment} disabled={submitting || !comment.trim()}>
                                    {submitting ? 'Posting...' : replyingTo ? 'Post Reply' : 'Post Comment'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── Right: sidebar ── */}
                    <div className="tm-detail-sidebar">
                        <div className="tm-sidebar-card">
                            <h5>Submitted By</h5>
                            <p>{ticket.submittedByName || '—'}</p>
                            {ticket.contactEmail && <span className="tm-muted">{ticket.contactEmail}</span>}
                            {ticket.contactPhone  && <span className="tm-muted">{ticket.contactPhone}</span>}
                        </div>

                        <div className="tm-sidebar-card">
                            <h5>Assigned To</h5>
                            <p>{ticket.assignedToName || 'Unassigned'}</p>
                        </div>

                        <div className="tm-sidebar-card">
                            <h5>Timeline</h5>
                            <div className="tm-timeline">
                                <div><span>Created</span><strong>{new Date(ticket.createdAt).toLocaleDateString()}</strong></div>
                                {ticket.firstResponseAt && <div><span>First Response</span><strong>{new Date(ticket.firstResponseAt).toLocaleDateString()}</strong></div>}
                                {ticket.resolvedAt      && <div><span>Resolved</span><strong>{new Date(ticket.resolvedAt).toLocaleDateString()}</strong></div>}
                                {ticket.closedAt        && <div><span>Closed</span><strong>{new Date(ticket.closedAt).toLocaleDateString()}</strong></div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ── Main Component ───────────────────────────────────────────────────────── */
const TicketManagement = () => {
    const [tickets, setTickets]         = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [filterPriority, setFilterPriority] = useState('ALL');
    const [isLoading, setIsLoading]     = useState(true);
    const [assignTarget, setAssignTarget] = useState(null);
    const [statusTarget, setStatusTarget] = useState(null);
    const [detailTarget, setDetailTarget] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchTickets();
        fetchTechnicians();
    }, []);

    const fetchTickets = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/tickets');
            setTickets(res.data);
        } catch { toast.error('Failed to load tickets.'); }
        finally { setIsLoading(false); }
    };

    const fetchTechnicians = async () => {
        try {
            const res = await api.get('/users');
            setTechnicians(res.data.filter(u => u.role === 'TECHNICIAN' || u.role === 'STAFF'));
        } catch { /* silent */ }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this ticket permanently?')) return;
        try {
            await api.delete(`/tickets/${id}`);
            toast.success('Ticket deleted.');
            fetchTickets();
        } catch (err) { toast.error(err.response?.data || 'Cannot delete.'); }
    };

    const filtered = tickets.filter(t => {
        const matchSearch = t.title?.toLowerCase().includes(searchQuery.toLowerCase())
            || t.submittedByName?.toLowerCase().includes(searchQuery.toLowerCase())
            || t.id?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchStatus   = filterStatus   === 'ALL' || t.status   === filterStatus;
        const matchPriority = filterPriority === 'ALL' || t.priority === filterPriority;
        return matchSearch && matchStatus && matchPriority;
    });

    const statusClass = s => ({
        OPEN:'open', IN_PROGRESS:'in-progress',
        RESOLVED:'resolved', CLOSED:'closed', REJECTED:'rejected'
    }[s] || '');

    const priorityClass = p => p?.toLowerCase();

    return (
        <div className="admin-dashboard-view">
            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Incident <span>Nexus</span></h1>
                    <p>Monitor, assign, and resolve all campus incident tickets.</p>
                </div>
                <div style={{ display:'flex', gap:16, marginTop:20, flexWrap:'wrap' }}>
                    {[
                        { label:'Total',      val: tickets.length,                                    color:'#6366f1' },
                        { label:'Open',       val: tickets.filter(t=>t.status==='OPEN').length,       color:'#f59e0b' },
                        { label:'In Progress',val: tickets.filter(t=>t.status==='IN_PROGRESS').length,color:'#3b82f6' },
                        { label:'Resolved',   val: tickets.filter(t=>t.status==='RESOLVED').length,   color:'#10b981' },
                    ].map(s => (
                        <div key={s.label} className="mini-stat-card" style={{ borderLeftColor: s.color, borderLeftWidth: 3, borderLeftStyle:'solid' }}>
                            <span className="stat-label">{s.label}</span>
                            <span className="stat-value" style={{ color: s.color }}>{s.val}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="admin-action-bar">
                <div className="search-container-elite">
                    <SearchIcon size={18} />
                    <input placeholder="Search ticket, user or ID..."
                        value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <div className="filter-group">
                    {['ALL','OPEN','IN_PROGRESS','RESOLVED','CLOSED','REJECTED'].map(s => (
                        <button key={s} className={`filter-btn ${filterStatus===s?'active':''}`}
                            onClick={() => setFilterStatus(s)}>{s.replace('_',' ')}</button>
                    ))}
                </div>
                <div className="filter-group">
                    {['ALL','LOW','MEDIUM','HIGH','CRITICAL'].map(p => (
                        <button key={p} className={`filter-btn ${filterPriority===p?'active':''}`}
                            onClick={() => setFilterPriority(p)}>{p}</button>
                    ))}
                </div>
                <button className="btn-icon-table" onClick={fetchTickets} title="Refresh">
                    <RefreshCwIcon size={16} />
                </button>
            </div>

            <div className="admin-main-card">
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table">
                        <thead>
                            <tr>
                                <th>Ticket</th>
                                <th>Submitted By</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Assigned To</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan="7" style={{ textAlign:'center', padding:60 }}>
                                    <div className="loading-sync"><ShieldCheckIcon size={32} /><p>Loading tickets...</p></div>
                                </td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="7" style={{ textAlign:'center', padding:60 }}>
                                    <div className="empty-registry">
                                        <TicketIcon size={40} style={{ opacity:0.15, marginBottom:12 }} />
                                        <h3>No tickets found</h3>
                                    </div>
                                </td></tr>
                            ) : filtered.map(ticket => (
                                <tr key={ticket.id}>
                                    <td>
                                        <div className="admin-identity-row">
                                            <div className={`avatar-small tm-avatar-${priorityClass(ticket.priority)}`}>
                                                {ticket.priority === 'CRITICAL' ? <ShieldAlertIcon size={14}/> : <TicketIcon size={14}/>}
                                            </div>
                                            <div className="identity-detail">
                                                <span className="id-name">{ticket.title}</span>
                                                <span className="id-code">#{ticket.id?.slice(-6).toUpperCase()} · {ticket.category}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="email-text">{ticket.submittedByName || '—'}</span>
                                        {ticket.contactEmail && <span className="sub-text">{ticket.contactEmail}</span>}
                                    </td>
                                    <td>
                                        <span className={`tm-priority tm-priority-${priorityClass(ticket.priority)}`}>
                                            {ticket.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={`status-indicator ${statusClass(ticket.status)}`}>
                                            <span className="dot"></span>
                                            <span>{ticket.status?.replace('_',' ')}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="email-text">{ticket.assignedToName || <span style={{color:'#94a3b8'}}>Unassigned</span>}</span>
                                    </td>
                                    <td>
                                        <span className="sub-text">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                    </td>
                                    <td>
                                        <div className="action-button-group">
                                            <button className="btn-icon-table" title="View Details"
                                                onClick={() => setDetailTarget(ticket)}>
                                                <EyeIcon size={15} />
                                            </button>
                                            <button className="btn-icon-table" title="Assign Technician"
                                                onClick={() => setAssignTarget(ticket)}>
                                                <UserIcon size={15} />
                                            </button>
                                            <button className="btn-icon-table" title="Update Status"
                                                onClick={() => setStatusTarget(ticket)}>
                                                <ActivityIcon size={15} />
                                            </button>
                                            <button className="btn-icon-table delete" title="Delete Ticket"
                                                onClick={() => handleDelete(ticket.id)}>
                                                <ShieldAlertIcon size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {assignTarget && (
                <AssignModal ticket={assignTarget} technicians={technicians}
                    onClose={() => setAssignTarget(null)} onAssigned={fetchTickets} />
            )}
            {statusTarget && (
                <StatusModal ticket={statusTarget}
                    onClose={() => setStatusTarget(null)} onUpdated={fetchTickets} />
            )}
            {detailTarget && (
                <TicketDetailModal ticket={detailTarget} currentUser={user}
                    onClose={() => setDetailTarget(null)} onRefresh={fetchTickets} />
            )}
        </div>
    );
};

export default TicketManagement;
