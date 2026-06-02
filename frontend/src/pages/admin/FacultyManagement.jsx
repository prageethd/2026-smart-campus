import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { School, FlaskConical, MonitorPlay, Wrench, Tag, Pencil, Eye, EyeOff, Trash2, MapPin, Users, Clock, CalendarX2 } from 'lucide-react';
import './AdminShared.css';
import './AdminManagement.css';
import './FacultyManagement.css';

const getTypeIcon = (type, size = 28) => {
    const map = {
        LECTURE_HALL: School,
        LABORATORY:   FlaskConical,
        MEETING_ROOM: MonitorPlay,
        EQUIPMENT:    Wrench,
    };
    const Icon = map[type] || Tag;
    return <Icon size={size} strokeWidth={1.5} />;
};

const POYA_DAYS = new Set([
  '2025-01-13','2025-02-12','2025-03-13','2025-04-12','2025-05-12',
  '2025-06-11','2025-07-10','2025-08-09','2025-09-07','2025-10-06',
  '2025-11-05','2025-12-04',
  '2026-01-03','2026-02-01','2026-03-03','2026-04-01','2026-05-01',
  '2026-05-31','2026-06-29','2026-07-29','2026-08-27','2026-09-26',
  '2026-10-25','2026-11-24','2026-12-23',
]);

// Returns the next upcoming Poya day (today or future), or null
const getUpcomingPoya = () => {
    const today = new Date(); today.setHours(0,0,0,0);
    const sorted = [...POYA_DAYS].sort();
    const todayKey = today.toISOString().slice(0,10);
    return sorted.find(d => d >= todayKey) || null;
};

// Returns true if today is within the same month as the poya day and on/before it
const isPoyaVisibleNow = (poyaKey) => {
    if (!poyaKey) return false;
    const today = new Date(); today.setHours(0,0,0,0);
    const poya  = new Date(poyaKey + 'T00:00:00');
    return today.getFullYear() === poya.getFullYear() &&
           today.getMonth()    === poya.getMonth()    &&
           today <= poya;
};

const fmt12 = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${((h % 12) || 12).toString().padStart(2,'0')}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
const fmtShortDate = (key) =>
    new Date(key + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const STATUS_COLORS = {
    ACTIVE:          '#10b981',
    OUT_OF_SERVICE:  '#ef4444',
    MAINTENANCE:     '#f59e0b',
};

const CardCarousel = ({ imageUrls, typeIcon, onClick }) => {
    const [idx, setIdx] = useState(0);
    const images = imageUrls && imageUrls.length > 0 ? imageUrls : [];

    const prev = (e) => { e.stopPropagation(); setIdx(i => (i - 1 + images.length) % images.length); };
    const next = (e) => { e.stopPropagation(); setIdx(i => (i + 1) % images.length); };

    if (images.length === 0) {
        return (
            <div className="fm-card-img" onClick={onClick}>
                <div className="fm-card-no-img">{typeIcon}</div>
            </div>
        );
    }

    return (
        <div className="fm-card-img fm-carousel" onClick={onClick}>
            <img src={`http://localhost:8081${images[idx]}`} alt={`slide-${idx}`} />
            {images.length > 1 && (
                <>
                    <button className="fm-car-btn fm-car-prev" onClick={prev}>‹</button>
                    <button className="fm-car-btn fm-car-next" onClick={next}>›</button>
                    <div className="fm-car-dots">
                        {images.map((_, i) => (
                            <span key={i} className={`fm-car-dot ${i === idx ? 'active' : ''}`}
                                onClick={e => { e.stopPropagation(); setIdx(i); }} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

const FacultyManagement = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const upcomingPoya    = getUpcomingPoya();
    const showPoyaOnCards = isPoyaVisibleNow(upcomingPoya);
    const poyaFmtDate     = upcomingPoya
        ? new Date(upcomingPoya + 'T00:00:00').toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' })
        : null;
    const [resources, setResources] = useState([]);
    const [selected, setSelected] = useState(null);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [filterStatusType, setFilterStatusType] = useState('ALL');

    const applyFilters = (r) => {
        const matchPublish = filterStatus === 'ALL' || r.status === filterStatus;
        const matchStatus  = filterStatusType === 'ALL' || r.status === filterStatusType;
        return matchPublish && matchStatus;
    };

    const fetchResources = async () => {
        try {
            const { data } = await api.get('/resources');
            setResources(data);
        } catch (err) {
            console.error('Failed to fetch resources:', err);
        }
    };

    useEffect(() => { fetchResources(); }, [location.state]);

    const handleToggleStatus = async (e, r) => {
        e.stopPropagation();
        try {
            const { data } = await api.patch(`/resources/${r.id}/status`);
            setResources(prev => prev.map(x => x.id === r.id ? data : x));
        } catch (err) { console.error('Toggle failed:', err); }
    };

    const handleDelete = async (e, r) => {
        e.stopPropagation();
        if (!window.confirm(`Delete "${r.name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/resources/${r.id}`);
            setResources(prev => prev.filter(x => x.id !== r.id));
        } catch (err) { console.error('Delete failed:', err); }
    };

    return (
        <div className="admin-dashboard-view">

            {/* Stats summary bar */}
            <div className="fm-stats-bar">
                <div className="fm-stat-card fm-stat-total">
                    <span className="fm-stat-value">{resources.length}</span>
                    <span className="fm-stat-label">Total Facilities</span>
                    <span className="fm-stat-trend" style={{ color: '#6366f1' }}>All resources</span>
                </div>
                <div className="fm-stat-card fm-stat-active">
                    <span className="fm-stat-value">{resources.filter(r => r.status === 'ACTIVE').length}</span>
                    <span className="fm-stat-label">Currently Active</span>
                    <span className="fm-stat-trend" style={{ color: '#10b981' }}>● Live & available</span>
                </div>
                <div className="fm-stat-card fm-stat-maintenance">
                    <span className="fm-stat-value">{resources.filter(r => r.status === 'MAINTENANCE').length}</span>
                    <span className="fm-stat-label">Under Maintenance</span>
                    <span className="fm-stat-trend" style={{ color: '#f59e0b' }}>● In progress</span>
                </div>
                <div className="fm-stat-card fm-stat-oos">
                    <span className="fm-stat-value">{resources.filter(r => r.status === 'OUT_OF_SERVICE').length}</span>
                    <span className="fm-stat-label">Out of Service</span>
                    <span className="fm-stat-trend" style={{ color: '#ef4444' }}>● Unavailable</span>
                </div>
            </div>

            {/* Existing button — untouched */}
            <div className="admin-action-bar" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-primary-elite" onClick={() => navigate('/admin/faculties/add-resource')}>
                    <span>+ Add Resource</span>
                </button>
            </div>

            {/* Combined filter bar */}
            <div className="fm-filter-bar">
                <div className="filter-group">
                    {[
                        { label: 'All',         value: 'ALL' },
                        { label: 'Published',   value: 'ACTIVE' },
                        { label: 'Unpublished', value: 'OUT_OF_SERVICE' },
                    ].map(f => (
                        <button key={f.value}
                            className={`filter-btn ${filterStatus === f.value ? 'active' : ''}`}
                            onClick={() => setFilterStatus(f.value)}>
                            {f.label}
                        </button>
                    ))}
                </div>

                <div className="fm-filter-divider" />

                <div className="filter-group">
                    {[
                        { label: 'All',            value: 'ALL' },
                        { label: 'Active',         value: 'ACTIVE' },
                        { label: 'Out of Service', value: 'OUT_OF_SERVICE' },
                        { label: 'Maintenance',    value: 'MAINTENANCE' },
                    ].map(f => (
                        <button key={f.value}
                            className={`filter-btn ${filterStatusType === f.value ? 'active' : ''}`}
                            onClick={() => setFilterStatusType(f.value)}>
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Resource cards grid */}
            {resources.length > 0 && (
                <div className="fm-grid">
                    {resources
                        .filter(applyFilters)
                        .map(r => (
                        <div key={r.id} className="fm-card" onClick={() => setSelected(r)}>
                            <div className="fm-carousel-wrapper">
                                <CardCarousel
                                    imageUrls={r.imageUrls}
                                    typeIcon={getTypeIcon(r.type, 32)}
                                    onClick={() => setSelected(r)}
                                />
                                <span className="fm-status-dot" style={{ background: STATUS_COLORS[r.status] || '#94a3b8' }}></span>
                            </div>
                            <div className="fm-card-body">
                                <span className="fm-card-type">{getTypeIcon(r.type, 13)} {r.type?.replace(/_/g, ' ')}</span>
                                <h3 className="fm-card-name">{r.name}</h3>
                                {r.location && (
                                    <span className="fm-card-location">
                                        <MapPin size={11} strokeWidth={2} /> {r.location}
                                    </span>
                                )}
                                {(r.capacity != null || r.openFrom) && (
                                    <span className="fm-card-meta">
                                        {r.capacity != null && <><Users size={11} strokeWidth={2} /> {r.capacity} seats</>}
                                        {r.capacity != null && r.openFrom && <span className="fm-meta-sep">·</span>}
                                        {r.openFrom && <><Clock size={11} strokeWidth={2} /> {r.openFrom}–{r.openUntil}</>}
                                    </span>
                                )}
                                <span className={`fm-status-pill fm-status-pill-${r.status?.toLowerCase().replace('_','-')}`}>
                                    {r.status?.replace(/_/g, ' ')}
                                </span>
                                {r.blockedDates && r.blockedDates.length > 0 && (
                                    <div className="fm-blocked-preview">
                                        <CalendarX2 size={11} strokeWidth={2} />
                                        <span>
                                            {r.blockedDates.slice(0, 2).map((b, i) => (
                                                <span key={i} className={`fm-blocked-tag ${POYA_DAYS.has(b.date) ? 'poya' : ''}`}>
                                                    {POYA_DAYS.has(b.date) ? '🌕 Poya · ' : ''}{fmtShortDate(b.date)} {fmt12(b.from)}–{fmt12(b.until)}
                                                </span>
                                            ))}
                                            {r.blockedDates.length > 2 && (
                                                <span className="fm-blocked-more">+{r.blockedDates.length - 2} more</span>
                                            )}
                                        </span>
                                    </div>
                                )}
                                {showPoyaOnCards && (
                                    <div className="fm-poya-banner">
                                        <span className="fm-poya-icon">🌕</span>
                                        <span>
                                            <strong>Poya Day</strong> — {poyaFmtDate} · All day blocked
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="fm-card-actions" onClick={e => e.stopPropagation()}>
                                <button className="fm-action-btn edit"
                                    title="Edit"
                                    onClick={e => { e.stopPropagation(); navigate(`/admin/faculties/edit-resource/${r.id}`); }}>
                                    <Pencil size={13} strokeWidth={2} /> Edit
                                </button>
                                <button
                                    className={`fm-action-btn publish ${r.status === 'ACTIVE' ? 'is-published' : 'is-unpublished'}`}
                                    title={r.status === 'ACTIVE' ? 'Unpublish' : 'Publish'}
                                    onClick={e => handleToggleStatus(e, r)}>
                                    {r.status === 'ACTIVE'
                                        ? <><EyeOff size={13} strokeWidth={2} /> Unpublish</>
                                        : <><Eye size={13} strokeWidth={2} /> Publish</>}
                                </button>
                                <button className="fm-action-btn delete"
                                    title="Delete"
                                    onClick={e => handleDelete(e, r)}>
                                    <Trash2 size={13} strokeWidth={2} /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Detail modal */}
            {selected && (
                <div className="fm-modal-overlay" onClick={() => setSelected(null)}>
                    <div className="fm-modal" onClick={e => e.stopPropagation()}>
                        <button className="fm-modal-close" onClick={() => setSelected(null)}>✕</button>

                        {selected.imageUrls && selected.imageUrls.length > 0 && (
                            <div className="fm-modal-images">
                                {selected.imageUrls.map((url, i) => (
                                    <img key={i} src={`http://localhost:8081${url}`} alt={`img-${i}`} />
                                ))}
                            </div>
                        )}

                        <div className="fm-modal-body">
                            <div className="fm-modal-header">
                                <span className="fm-card-type">{getTypeIcon(selected.type, 14)} {selected.type?.replace(/_/g, ' ')}</span>
                                <h2>{selected.name}</h2>
                                <span className={`fm-status-pill fm-status-pill-${selected.status?.toLowerCase().replace('_','-')}`}>
                                    {selected.status?.replace(/_/g, ' ')}
                                </span>
                            </div>

                            <div className="fm-modal-details">
                                {/* Location & Room */}
                                {selected.location && (
                                    <div className="fm-detail-row">
                                        <span>Location</span>
                                        <span>{selected.location}{selected.roomNumber ? ` · ${selected.roomNumber}` : ''}</span>
                                    </div>
                                )}

                                {/* Capacity */}
                                {selected.capacity != null && (
                                    <div className="fm-detail-row">
                                        <span>Capacity</span>
                                        <span>{selected.capacity} seats</span>
                                    </div>
                                )}

                                {/* Availability hours */}
                                {selected.openFrom && (
                                    <div className="fm-detail-row">
                                        <span>Open hours</span>
                                        <span>{fmt12(selected.openFrom)} – {fmt12(selected.openUntil)}</span>
                                    </div>
                                )}

                                {/* Description */}
                                {selected.description && (
                                    <div className="fm-detail-row fm-detail-desc">
                                        <span>Description</span>
                                        <span>{selected.description}</span>
                                    </div>
                                )}
                            </div>

                            {/* Blocked dates section */}
                            {((selected.blockedDates && selected.blockedDates.length > 0) || showPoyaOnCards) && (
                                <div className="fm-modal-blocked">
                                    <div className="fm-modal-blocked-title">
                                        <CalendarX2 size={14} strokeWidth={2} /> Blocked Dates
                                    </div>

                                    {/* Poya auto-block */}
                                    {showPoyaOnCards && (
                                        <div className="fm-modal-blocked-row poya">
                                            <span className="fm-modal-blocked-date">
                                                🌕 {poyaFmtDate}
                                            </span>
                                            <span className="fm-modal-blocked-time">All day — Poya holiday</span>
                                            <span className="fm-modal-blocked-badge poya">Auto</span>
                                        </div>
                                    )}

                                    {/* Manual blocked entries */}
                                    {selected.blockedDates && selected.blockedDates.map((b, i) => (
                                        <div key={i} className={`fm-modal-blocked-row ${POYA_DAYS.has(b.date) ? 'poya' : ''}`}>
                                            <span className="fm-modal-blocked-date">
                                                {POYA_DAYS.has(b.date) ? '🌕 ' : '🚫 '}
                                                {new Date(b.date + 'T00:00:00').toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' })}
                                            </span>
                                            <span className="fm-modal-blocked-time">{fmt12(b.from)} – {fmt12(b.until)}</span>
                                            {POYA_DAYS.has(b.date) && <span className="fm-modal-blocked-badge poya">Poya</span>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacultyManagement;
