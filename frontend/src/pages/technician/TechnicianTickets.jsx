import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
    TicketIcon, RefreshCwIcon, ActivityIcon, CheckIcon,
    UserIcon, ClockIcon, MapPinIcon, EditIcon
} from '../../components/common/SystemIcons';
import './TechnicianTickets.css';

const IMG_BASE = 'http://localhost:8081/uploads/tickets/';

/* ── Lightbox ── */
const Lightbox = ({ src, onClose }) => (
    <div className="tt-lightbox-overlay" onClick={onClose}>
        <button className="tt-lightbox-close" onClick={onClose}>✕</button>
        <img src={src} alt="attachment" className="tt-lightbox-img" onClick={e => e.stopPropagation()} />
    </div>
);

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];

const StatusUpdatePanel = ({ ticket, onDone }) => {
    const [form, setForm] = useState({
        status: ticket.status,
        resolutionNotes: ticket.resolutionNotes || '',
        rejectionReason: ticket.rejectionReason || ''
    });
    const [saving, setSaving] = useState(false);

    const save = async () => {
        setSaving(true);
        try {
            await api.patch(`/tickets/${ticket.id}/status`, form);
            toast.success('Status updated.');
            onDone();
        } catch (err) {
            toast.error(err.response?.data || 'Failed to update.');
        } finally { setSaving(false); }
    };

    return (
        <div className="tt-status-panel">
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <textarea placeholder="Resolution notes (optional)" rows={2}
                value={form.resolutionNotes}
                onChange={e => setForm({ ...form, resolutionNotes: e.target.value })} />
            {form.status === 'REJECTED' && (
                <textarea placeholder="Rejection reason (required)" rows={2}
                    value={form.rejectionReason}
                    onChange={e => setForm({ ...form, rejectionReason: e.target.value })} />
            )}
            <div className="tt-panel-actions">
                <button className="tt-btn-primary" onClick={save} disabled={saving}>
                    {saving ? 'Saving...' : 'Apply'}
                </button>
                <button className="tt-btn-secondary" onClick={onDone}>Cancel</button>
            </div>
        </div>
    );
};

const TechnicianTickets = ({ mode = 'all' }) => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [expandedId, setExpandedId] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [lightboxSrc, setLightboxSrc] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState(null); // { commentId, authorName }

    const fetchTickets = async () => {
        setLoading(true);
        try {
            let endpoint = '/tickets';
            if (mode === 'assigned') endpoint = '/tickets/assigned';
            else if (mode === 'resolved') endpoint = '/tickets?status=RESOLVED';
            const res = await api.get(endpoint);
            setTickets(res.data);
        } catch { toast.error('Failed to load tickets.'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchTickets(); }, [mode]);

    const selfAssign = async (ticketId) => {
        try {
            await api.patch(`/tickets/${ticketId}/assign`, {
                technicianId: user.id,
                technicianName: `${user.firstName} ${user.lastName}`
            });
            toast.success('Ticket assigned to you.');
            fetchTickets();
        } catch (err) { toast.error(err.response?.data || 'Failed to assign.'); }
    };

    const postComment = async (ticketId) => {
        if (!commentText.trim()) return;
        try {
            const body = { content: commentText };
            if (replyingTo) body.replyToCommentId = replyingTo.commentId;
            await api.post(`/tickets/${ticketId}/comments`, body);
            setCommentText('');
            setReplyingTo(null);
            toast.success('Comment posted.');
            fetchTickets();
        } catch (err) { toast.error(err.response?.data || 'Failed to post comment.'); }
    };

    const filtered = filterStatus === 'ALL' ? tickets : tickets.filter(t => t.status === filterStatus);

    return (
        <div className="tt-container">
            {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}
            <div className="tt-toolbar">
                <h2>{mode === 'assigned' ? 'Assigned to Me' : mode === 'resolved' ? 'Resolved Tickets' : 'All Tickets'}</h2>
                <div className="tt-toolbar-right">
                    <select className="tt-filter" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                        <option value="ALL">All Status</option>
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button className="tt-refresh" onClick={fetchTickets}><RefreshCwIcon size={16} /></button>
                    <span className="tt-count">{filtered.length} tickets</span>
                </div>
            </div>

            {loading ? (
                <div className="tt-empty"><p>Loading...</p></div>
            ) : filtered.length === 0 ? (
                <div className="tt-empty"><TicketIcon size={40} /><p>No tickets found.</p></div>
            ) : (
                <div className="tt-list">
                    {filtered.map(ticket => (
                        <div key={ticket.id} className={`tt-card ${expandedId === ticket.id ? 'expanded' : ''}`}>
                            {/* Card header — always visible */}
                            <div className="tt-card-header" onClick={() => setExpandedId(expandedId === ticket.id ? null : ticket.id)}>
                                <div className="tt-card-left">
                                    <span className="tt-id">#{ticket.id?.slice(-6).toUpperCase()}</span>
                                    <span className={`tt-priority ${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
                                    <span className={`tt-status ${ticket.status?.toLowerCase().replace('_','-')}`}>{ticket.status?.replace('_',' ')}</span>
                                </div>
                                <div className="tt-card-title">{ticket.title}</div>
                                <div className="tt-card-right">
                                    <span className="tt-category">{ticket.category}</span>
                                    <span className="tt-date"><ClockIcon size={13} /> {new Date(ticket.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {/* Expanded detail */}
                            {expandedId === ticket.id && (
                                <div className="tt-card-body">
                                    <p className="tt-desc">{ticket.description}</p>

                                    <div className="tt-meta-row">
                                        {ticket.location && <span><MapPinIcon size={13} /> {ticket.location}</span>}
                                        <span><UserIcon size={13} /> Submitted by: {ticket.submittedByName || '—'}</span>
                                        {ticket.contactEmail && <span>✉ {ticket.contactEmail}</span>}
                                    </div>

                                    {ticket.resolutionNotes && (
                                        <div className="tt-resolution"><strong>Resolution:</strong> {ticket.resolutionNotes}</div>
                                    )}
                                    {ticket.rejectionReason && (
                                        <div className="tt-rejection"><strong>Rejection:</strong> {ticket.rejectionReason}</div>
                                    )}

                                    {ticket.attachments?.length > 0 && (
                                        <div className="tt-attachments">
                                            {ticket.attachments.map((f, i) => (
                                                <div key={i} className="tt-thumb-wrap"
                                                    onClick={() => setLightboxSrc(`${IMG_BASE}${f}`)}>
                                                    <img
                                                        src={`${IMG_BASE}${f}`}
                                                        alt={`Attachment ${i + 1}`}
                                                        className="tt-thumb"
                                                    />
                                                    <span className="tt-thumb-label">Image {i + 1}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="tt-actions">
                                        {!ticket.assignedTo && (
                                            <button className="tt-btn-teal" onClick={() => selfAssign(ticket.id)}>
                                                <ActivityIcon size={15} /> Assign to Me
                                            </button>
                                        )}
                                        {ticket.assignedTo === user?.id && (
                                            <span className="tt-assigned-badge"><CheckIcon size={13} /> Assigned to you</span>
                                        )}
                                        <button className="tt-btn-primary" onClick={() => setUpdatingId(updatingId === ticket.id ? null : ticket.id)}>
                                            <EditIcon size={15} /> Update Status
                                        </button>
                                    </div>

                                    {updatingId === ticket.id && (
                                        <StatusUpdatePanel ticket={ticket} onDone={() => { setUpdatingId(null); fetchTickets(); }} />
                                    )}

                                    {/* Full comments section with reply */}
                                    <div className="tt-comments-section">
                                        <strong className="tt-comments-title">
                                            Comments ({ticket.comments?.length || 0})
                                        </strong>

                                        {ticket.comments?.length === 0 && (
                                            <p className="tt-no-comments">No comments yet. Be the first to respond.</p>
                                        )}

                                        {ticket.comments?.map(c => (
                                            <div key={c.commentId}
                                                className={`tt-comment ${c.replyToCommentId ? 'tt-comment-reply' : ''}`}>
                                                <div className="tt-comment-header">
                                                    <span className="tt-comment-author">{c.authorName}</span>
                                                    <span className="tt-comment-role">{c.authorRole}</span>
                                                    <span className="tt-comment-time">
                                                        {new Date(c.createdAt).toLocaleString()}
                                                        {c.edited && ' (edited)'}
                                                    </span>
                                                    <button className="tt-reply-btn"
                                                        onClick={() => {
                                                            setReplyingTo({ commentId: c.commentId, authorName: c.authorName });
                                                            setCommentText('');
                                                        }}>
                                                        ↩ Reply
                                                    </button>
                                                </div>
                                                {c.replyToCommentId && c.replyToAuthorName && (
                                                    <div className="tt-reply-quote">
                                                        ↩ replying to <strong>{c.replyToAuthorName}</strong>
                                                    </div>
                                                )}
                                                <p className="tt-comment-content">{c.content}</p>
                                            </div>
                                        ))}

                                        {/* Add comment / reply box */}
                                        <div className="tt-add-comment">
                                            {replyingTo && expandedId === ticket.id && (
                                                <div className="tt-replying-banner">
                                                    ↩ Replying to <strong>{replyingTo.authorName}</strong>
                                                    <button onClick={() => { setReplyingTo(null); setCommentText(''); }}>✕</button>
                                                </div>
                                            )}
                                            <textarea
                                                value={expandedId === ticket.id ? commentText : ''}
                                                onChange={e => setCommentText(e.target.value)}
                                                placeholder={replyingTo && expandedId === ticket.id
                                                    ? `Reply to ${replyingTo.authorName}...`
                                                    : 'Add a comment...'}
                                                rows={2}
                                            />
                                            <button className="tt-btn-primary"
                                                onClick={() => postComment(ticket.id)}>
                                                {replyingTo && expandedId === ticket.id ? 'Post Reply' : 'Post Comment'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TechnicianTickets;
