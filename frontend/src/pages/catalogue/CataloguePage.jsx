import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { School, FlaskConical, MonitorPlay, Wrench, Tag, CalendarCheck, MapPin, Users, Clock, CalendarX2 } from 'lucide-react';
import api from '../../services/api';
import './CataloguePage.css';
import '../admin/FacultyManagement.css';

const getTypeIcon = (type, size = 28) => {
    const map = { LECTURE_HALL: School, LABORATORY: FlaskConical, MEETING_ROOM: MonitorPlay, EQUIPMENT: Wrench };
    const Icon = map[type] || Tag;
    return <Icon size={size} strokeWidth={1.5} />;
};

const STATUS_COLORS = {
    ACTIVE:          '#10b981',
    OUT_OF_SERVICE:  '#ef4444',
    MAINTENANCE:     '#f59e0b',
};

const POYA_DAYS = new Set([
  '2025-01-13','2025-02-12','2025-03-13','2025-04-12','2025-05-12',
  '2025-06-11','2025-07-10','2025-08-09','2025-09-07','2025-10-06',
  '2025-11-05','2025-12-04',
  '2026-01-03','2026-02-01','2026-03-03','2026-04-01','2026-05-01',
  '2026-05-31','2026-06-29','2026-07-29','2026-08-27','2026-09-26',
  '2026-10-25','2026-11-24','2026-12-23',
]);

const fmt12 = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${((h % 12) || 12).toString().padStart(2,'0')}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
const fmtShortDate = (key) =>
    new Date(key + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const getUpcomingPoya = () => {
    const today = new Date(); today.setHours(0,0,0,0);
    const todayKey = today.toISOString().slice(0,10);
    return [...POYA_DAYS].sort().find(d => d >= todayKey) || null;
};
const isPoyaVisibleNow = (poyaKey) => {
    if (!poyaKey) return false;
    const today = new Date(); today.setHours(0,0,0,0);
    const poya  = new Date(poyaKey + 'T00:00:00');
    return today.getFullYear() === poya.getFullYear() &&
           today.getMonth()    === poya.getMonth()    &&
           today <= poya;
};

export default function CataloguePage() {
    const navigate = useNavigate();
    const [resources, setResources] = useState([]);
    const [selected, setSelected] = useState(null);
    const [search, setSearch] = useState({ type: '', capacity: '', location: '' });

    const upcomingPoya    = getUpcomingPoya();
    const showPoyaOnCards = isPoyaVisibleNow(upcomingPoya);
    const poyaFmtDate     = upcomingPoya
        ? new Date(upcomingPoya + 'T00:00:00').toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' })
        : null;

    useEffect(() => {
        api.get('/resources')
            .then(({ data }) => setResources(data.filter(r => r.status === 'ACTIVE')))
            .catch(err => console.error('Failed to load resources:', err));
    }, []);

    const handleBook = (r) => {
        navigate(
            `/booking?resourceId=${encodeURIComponent(r.id)}` +
            `&resourceName=${encodeURIComponent(r.name)}` +
            `&resourceCategory=${encodeURIComponent(r.type || '')}` +
            `&resourceLocation=${encodeURIComponent(r.location || '')}`
        );
    };

    return (
        <div className="cat-page">
            <div className="cat-hero">
                <div className="cat-hero-inner">
                    <span className="cat-hero-badge">FACILITY CATALOGUE</span>
                    <h1>Campus <span>Resources</span></h1>
                    <p>Browse and book available facilities across the Smart Campus.</p>
                </div>
            </div>

            {resources.length > 0 && (
                <div className="cat-cards-section">

                    {/* Three-part filter bar */}
                    <div className="cat-filter-bar">
                        <div className="cat-filter-field">
                            <label className="cat-filter-label">Resource Type</label>
                            <select
                                className="cat-filter-select"
                                value={search.type}
                                onChange={e => setSearch(s => ({ ...s, type: e.target.value }))}
                            >
                                <option value="">All Types</option>
                                <option value="LECTURE_HALL">🏛️ Lecture Hall</option>
                                <option value="LABORATORY">🔬 Laboratory</option>
                                <option value="MEETING_ROOM">🪟 Meeting Room</option>
                                <option value="EQUIPMENT">📦 Equipment</option>
                            </select>
                        </div>

                        <div className="cat-filter-divider" />

                        <div className="cat-filter-field">
                            <label className="cat-filter-label">Min Capacity</label>
                            <input
                                className="cat-filter-input"
                                type="number"
                                min="0"
                                placeholder="e.g. 20"
                                value={search.capacity}
                                onChange={e => setSearch(s => ({ ...s, capacity: e.target.value }))}
                            />
                        </div>

                        <div className="cat-filter-divider" />

                        <div className="cat-filter-field">
                            <label className="cat-filter-label">Location</label>
                            <input
                                className="cat-filter-input"
                                type="text"
                                placeholder="e.g. Block C, Floor 2"
                                value={search.location}
                                onChange={e => setSearch(s => ({ ...s, location: e.target.value }))}
                            />
                        </div>

                        {(search.type || search.capacity || search.location) && (
                            <button
                                className="cat-filter-clear"
                                onClick={() => setSearch({ type: '', capacity: '', location: '' })}
                            >
                                ✕ Clear
                            </button>
                        )}
                    </div>

                    <div className="fm-grid">
                        {resources
                            .filter(r => {
                                const matchType     = !search.type     || r.type === search.type;
                                const matchCapacity = !search.capacity || (r.capacity != null && r.capacity >= parseInt(search.capacity));
                                const matchLocation = !search.location || r.location?.toLowerCase().includes(search.location.toLowerCase());
                                return matchType && matchCapacity && matchLocation;
                            })
                            .map(r => (
                            <div key={r.id} className="fm-card" onClick={() => setSelected(r)}>
                                <div className="fm-card-img">
                                    {r.imageUrls && r.imageUrls.length > 0
                                        ? <img src={`http://localhost:8081${r.imageUrls[0]}`} alt={r.name} />
                                        : <div className="fm-card-no-img">{getTypeIcon(r.type, 32)}</div>
                                    }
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
                                                        {POYA_DAYS.has(b.date) ? '🌕 ' : ''}{fmtShortDate(b.date)} {fmt12(b.from)}–{fmt12(b.until)}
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
                                            <span><strong>Poya Day</strong> — {poyaFmtDate} · All day blocked</span>
                                        </div>
                                    )}
                                </div>
                                <div className="fm-card-actions" onClick={e => e.stopPropagation()}>
                                    <button
                                        className="fm-action-btn cat-book-btn-card"
                                        onClick={e => { e.stopPropagation(); handleBook(r); }}
                                    >
                                        <CalendarCheck size={13} strokeWidth={2} /> Book Now
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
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
                                {selected.location && (
                                    <div className="fm-detail-row">
                                        <span>Location</span>
                                        <span>{selected.location}{selected.roomNumber ? ` · ${selected.roomNumber}` : ''}</span>
                                    </div>
                                )}
                                {selected.capacity != null && (
                                    <div className="fm-detail-row">
                                        <span>Capacity</span>
                                        <span>{selected.capacity} seats</span>
                                    </div>
                                )}
                                {selected.openFrom && (
                                    <div className="fm-detail-row">
                                        <span>Open hours</span>
                                        <span>{fmt12(selected.openFrom)} – {fmt12(selected.openUntil)}</span>
                                    </div>
                                )}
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
                                    {showPoyaOnCards && (
                                        <div className="fm-modal-blocked-row poya">
                                            <span className="fm-modal-blocked-date">🌕 {poyaFmtDate}</span>
                                            <span className="fm-modal-blocked-time">All day — Poya holiday</span>
                                            <span className="fm-modal-blocked-badge poya">Auto</span>
                                        </div>
                                    )}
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

                            <div style={{ padding: '0 24px 24px' }}>
                                <button
                                    className="btn-primary-elite"
                                    style={{ width: '100%', justifyContent: 'center' }}
                                    onClick={() => { setSelected(null); handleBook(selected); }}
                                >
                                    <CalendarCheck size={16} strokeWidth={2} /> Book This Resource
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
