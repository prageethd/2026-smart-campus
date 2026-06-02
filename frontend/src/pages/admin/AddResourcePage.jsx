import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import BlockedDatesCalendar from '../../components/common/BlockedDatesCalendar';
import './AdminShared.css';
import './AdminManagement.css';
import './AddResourcePage.css';

const BASE_TYPES = [
    { value: 'LECTURE_HALL', label: 'Lecture hall', icon: '🏛️' },
    { value: 'LABORATORY',   label: 'Laboratory',   icon: '🔬' },
    { value: 'MEETING_ROOM', label: 'Meeting room',  icon: '🪟' },
    { value: 'EQUIPMENT',    label: 'Equipment',     icon: '📦' },
];

const STATUSES = [
    { value: 'ACTIVE',         label: 'Active',          dot: '#10b981' },
    { value: 'OUT_OF_SERVICE', label: 'Out of service',  dot: '#ef4444' },
    { value: 'MAINTENANCE',    label: 'Maintenance',     dot: '#f59e0b' },
];

const MAX_IMAGES = 3;
const MAX_DESC   = 500;

const AddResourcePage = ({ editId } = {}) => {
    const navigate = useNavigate();
    const isEdit = Boolean(editId);

    const [form, setForm] = useState({
        name: '', type: '', location: '', roomNumber: '',
        capacity: '', status: 'ACTIVE',
        openFrom: '08:00', openUntil: '18:00', description: '',
    });
    const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

    // Load existing data when editing
    const [existingUrls, setExistingUrls] = useState([]);
    const [loadingEdit, setLoadingEdit] = useState(isEdit);

    // All state that the edit useEffect needs — must be declared BEFORE the effect
    const [images, setImages]     = useState([]);
    const [dragging, setDragging] = useState(false);
    const fileInputRef = useRef();
    const [blockedEntries, setBlockedEntries] = useState([]);
    const [resourceTypes, setResourceTypes] = useState(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('scoh_custom_types') || '[]');
            return [...BASE_TYPES, ...stored];
        } catch { return BASE_TYPES; }
    });
    const [addingCustomType, setAddingCustomType] = useState(false);
    const [customTypeInput, setCustomTypeInput]   = useState('');
    const [savedNames, setSavedNames]       = useState(['Quantum Study Hub', 'AI & Robotics Lab', 'Conference Room A']);
    const [nameDropOpen, setNameDropOpen]   = useState(false);
    const [addingNewName, setAddingNewName] = useState(false);
    const [newNameInput, setNewNameInput]   = useState('');
    const nameDropRef = useRef();
    const [showDetails, setShowDetails] = useState(false);
    const [activeDays, setActiveDays] = useState(['Mo','Tu','We','Th','Fr']);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/resources/${editId}`)
            .then(({ data }) => {
                setForm({
                    name:        data.name        || '',
                    type:        data.type        || '',
                    location:    data.location    || '',
                    roomNumber:  data.roomNumber  || '',
                    capacity:    data.capacity != null ? String(data.capacity) : '',
                    status:      data.status      || 'ACTIVE',
                    openFrom:    data.openFrom    || '08:00',
                    openUntil:   data.openUntil   || '18:00',
                    description: data.description || '',
                });
                setExistingUrls(data.imageUrls || []);
                setSavedNames(prev => {
                    const name = data.name;
                    return prev.includes(name) ? prev : [name, ...prev];
                });
                setActiveDays(data.availableDays || ['Mo','Tu','We','Th','Fr']);
                setBlockedEntries(data.blockedDates || []);
                setLoadingEdit(false);
            })
            .catch(() => { toast.error('Failed to load resource.'); navigate('/admin/faculties'); });
    }, [editId]);
    const handleAddCustomType = () => {
        const trimmed = customTypeInput.trim();
        if (!trimmed) return;
        const value = trimmed.toUpperCase().replace(/\s+/g, '_');
        if (!resourceTypes.find(t => t.value === value)) {
            const newType = { value, label: trimmed, icon: '🏷️', custom: true };
            const updated = [...resourceTypes, newType];
            setResourceTypes(updated);
            localStorage.setItem('scoh_custom_types', JSON.stringify(updated.filter(t => t.custom)));
        }
        set('type', value);
        setAddingCustomType(false);
        setCustomTypeInput('');
    };

    useEffect(() => {
        const handler = (e) => {
            if (nameDropRef.current && !nameDropRef.current.contains(e.target)) setNameDropOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSelectName = (name) => { set('name', name); setNameDropOpen(false); };
    const handleAddNewName = () => {
        const trimmed = newNameInput.trim();
        if (!trimmed) return;
        if (!savedNames.includes(trimmed)) setSavedNames(prev => [...prev, trimmed]);
        set('name', trimmed);
        setNewNameInput(''); setAddingNewName(false); setNameDropOpen(false);
    };

    // Guard — show loading until edit data is fetched
    if (loadingEdit) return <div className="admin-dashboard-view" style={{ padding: '40px', color: '#64748b' }}>Loading...</div>;

    // Image helpers
    const addFiles = (files) => {
        const valid = Array.from(files)
            .filter(f => ['image/jpeg','image/png','image/webp'].includes(f.type) && f.size <= 5 * 1024 * 1024)
            .slice(0, MAX_IMAGES - images.length);
        if (!valid.length) return;
        setImages(prev => [...prev, ...valid.map(f => ({ file: f, url: URL.createObjectURL(f) }))].slice(0, MAX_IMAGES));
    };
    const removeImage = (idx) => {
        setImages(prev => { URL.revokeObjectURL(prev[idx].url); return prev.filter((_, i) => i !== idx); });
    };
    const onDrop = (e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); };

    // Validation
    const validate = () => {
        if (!form.name.trim()) {
            toast.error('Resource name is required.'); return false;
        }
        if (!form.type) {
            toast.error('Please select a resource type.'); return false;
        }
        if (!form.location.trim()) {
            toast.error('Location / building is required.'); return false;
        }
        if (form.capacity !== '' && (isNaN(form.capacity) || Number(form.capacity) < 0 || Number(form.capacity) > 5000)) {
            toast.error('Capacity must be a number between 0 and 5000.'); return false;
        }
        if (activeDays.length === 0) {
            toast.error('Please select at least one available day.'); return false;
        }
        if (form.openFrom && form.openUntil && form.openUntil <= form.openFrom) {
            toast.error('"Open until" must be later than "Open from".'); return false;
        }
        return true;
    };

    // Submit — POST for add, PUT for edit
    const handleSave = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => fd.append(k, v));
            images.forEach(img => fd.append('images', img.file));
            if (blockedEntries.length > 0) {
                fd.append('blockedDates', JSON.stringify(blockedEntries));
            }
            if (isEdit) {
                await api.put(`/resources/${editId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success('Resource updated successfully.');
            } else {
                await api.post('/resources', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success('Resource saved successfully.');
            }
            navigate('/admin/faculties', { state: { refresh: Date.now() } });
        } catch (err) {
            console.error('Failed to save resource:', err);
            toast.error('Failed to save resource. Please try again.');
        }
    };

    const handleReset = () => {
        setForm({ name:'', type:'', location:'', roomNumber:'', capacity:'', status:'ACTIVE', openFrom:'08:00', openUntil:'18:00', description:'' });
        images.forEach(i => URL.revokeObjectURL(i.url));
        setImages([]);
        setBlockedEntries([]);
    };

    return (
        <div className="admin-dashboard-view">
            <div className="ar-page">
                <div className="ar-header">
                    <div>
                        <h2>{isEdit ? 'Edit resource' : 'Add new resource'}</h2>
                        <p>{isEdit ? 'Update the details of this resource.' : 'Fill in the details to add a resource to the facilities catalogue.'}</p>
                    </div>
                    {isEdit && (
                        <button type="button" className="btn-primary-elite" onClick={() => navigate('/admin/faculties')}>
                            ← Back
                        </button>
                    )}
                </div>

                <form className="ar-form" onSubmit={handleSave} onReset={handleReset}>

                    <div className="ar-two-col">
                        {/* LEFT COLUMN */}
                        <div className="ar-col">

                    {/* BASIC INFORMATION */}
                    <section className="ar-section">
                        <span className="ar-section-label">BASIC INFORMATION</span>

                        {/* Resource name dropdown */}
                        <div className="ar-field">
                            <label>Resource name <span className="ar-req">*</span></label>
                            <div className="ar-name-dropdown" ref={nameDropRef}>
                                <button type="button"
                                    className={`ar-input ar-name-trigger ${!form.name ? 'placeholder' : ''}`}
                                    onClick={() => { setNameDropOpen(o => !o); setAddingNewName(false); }}>
                                    <span>{form.name || 'Select or add a resource name...'}</span>
                                    <span className="ar-chevron">{nameDropOpen ? '▲' : '▼'}</span>
                                </button>
                                {nameDropOpen && (
                                    <div className="ar-name-menu">
                                        {savedNames.map(name => (
                                            <div key={name}
                                                className={`ar-name-option ${form.name === name ? 'selected' : ''}`}
                                                onClick={() => handleSelectName(name)}>
                                                {name}
                                            </div>
                                        ))}
                                        {!addingNewName ? (
                                            <div className="ar-name-option ar-name-add" onClick={() => setAddingNewName(true)}>
                                                + Add New Resource Name
                                            </div>
                                        ) : (
                                            <div className="ar-name-new-row">
                                                <input className="ar-input" type="text" placeholder="Enter new name..."
                                                    value={newNameInput} onChange={e => setNewNameInput(e.target.value)}
                                                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddNewName(); } }}
                                                    autoFocus />
                                                <button type="button" className="btn-primary-elite ar-name-confirm" onClick={handleAddNewName}>Add</button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <input type="text" value={form.name} onChange={() => {}} style={{ display: 'none' }} />
                        </div>

                        {/* Resource type dropdown */}
                        <div className="ar-field">
                            <label>Resource type <span className="ar-req">*</span></label>
                            {!addingCustomType ? (
                                <div className="ar-select-wrapper">
                                    <select className="ar-input ar-select-native" value={form.type}
                                        onChange={e => {
                                            if (e.target.value === '__custom__') setAddingCustomType(true);
                                            else set('type', e.target.value);
                                        }}>
                                        <option value="">— Select a type —</option>
                                        {resourceTypes.map(t => (
                                            <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                                        ))}
                                        <option value="__custom__">＋ Add custom type...</option>
                                    </select>
                                    <span className="ar-chevron">▼</span>
                                </div>
                            ) : (
                                <div className="ar-type-custom-row">
                                    <input className="ar-input" type="text" placeholder="Enter custom type name..."
                                        value={customTypeInput} onChange={e => setCustomTypeInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomType(); } }}
                                        autoFocus />
                                    <button type="button" className="btn-primary-elite ar-name-confirm" onClick={handleAddCustomType}>Add</button>
                                    <button type="button" className="ar-btn-reset" onClick={() => { setAddingCustomType(false); setCustomTypeInput(''); }}>✕</button>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* LOCATION & CAPACITY */}
                    <section className="ar-section">
                        <span className="ar-section-label">LOCATION &amp; CAPACITY</span>
                        <div className="ar-row">
                            <div className="ar-field">
                                <label>Location / building <span className="ar-req">*</span></label>
                                <input className="ar-input" type="text" placeholder="e.g. Block C, Floor 2"
                                    value={form.location} onChange={e => set('location', e.target.value)} />
                            </div>
                            <div className="ar-field">
                                <label>Room / unit number</label>
                                <input className="ar-input" type="text" placeholder="e.g. C-204"
                                    value={form.roomNumber} onChange={e => set('roomNumber', e.target.value)} />
                            </div>
                        </div>
                        <div className="ar-field" style={{ maxWidth: '260px' }}>
                            <label>Seating capacity</label>
                            <input className="ar-input" type="number" min="0" placeholder="e.g. 40"
                                value={form.capacity} onChange={e => set('capacity', e.target.value)} />
                            <span className="ar-hint">Leave blank for equipment with no seating.</span>
                        </div>
                    </section>

                    {/* STATUS */}
                    <section className="ar-section">
                        <span className="ar-section-label">STATUS</span>
                        <div className="ar-status-group">
                            {STATUSES.map(s => (
                                <button key={s.value} type="button"
                                    className={`ar-status-btn ${form.status === s.value ? 'active' : ''}`}
                                    onClick={() => set('status', s.value)}>
                                    <span className="ar-status-dot" style={{ background: s.dot }}></span>
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </section>

                        </div>{/* end LEFT COLUMN */}

                        {/* RIGHT COLUMN */}
                        <div className="ar-col">

                    {/* AVAILABILITY & BLOCKED DATES */}
                    <section className="ar-section">
                        <span className="ar-section-label">AVAILABILITY &amp; BLOCKED DATES</span>

                        {/* Regular hours */}
                        <div className="ar-row ar-time-row">
                            <div className="ar-field">
                                <label>Open from</label>
                                <input className="ar-input ar-time-input" type="time"
                                    value={form.openFrom} onChange={e => set('openFrom', e.target.value)} />
                            </div>
                            <span className="ar-to">to</span>
                            <div className="ar-field">
                                <label>Open until</label>
                                <input className="ar-input ar-time-input" type="time"
                                    value={form.openUntil} onChange={e => set('openUntil', e.target.value)} />
                            </div>
                        </div>

                        {/* Day-of-week toggles */}
                        <div className="ar-field">
                            <label>Available days</label>
                            <div className="ar-day-row">
                                {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => (
                                    <button key={d} type="button"
                                        className={`ar-day-btn ${activeDays.includes(d) ? 'active' : ''}`}
                                        onClick={() => setActiveDays(prev =>
                                            prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
                                        )}>
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Blocked dates calendar */}
                        <BlockedDatesCalendar blockedEntries={blockedEntries} onChange={setBlockedEntries} />
                    </section>

                    {/* RESOURCE IMAGES */}
                    <section className="ar-section">
                        <span className="ar-section-label">RESOURCE IMAGES</span>
                        <div className={`ar-dropzone ${dragging ? 'dragging' : ''}`}
                            onClick={() => (existingUrls.length + images.length) < MAX_IMAGES && fileInputRef.current.click()}
                            onDragOver={e => { e.preventDefault(); setDragging(true); }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={onDrop}>
                            {existingUrls.length === 0 && images.length === 0 ? (
                                <>
                                    <span className="ar-drop-icon">🖼️</span>
                                    <p>Drag &amp; drop images here, or click to browse</p>
                                    <span className="ar-drop-hint">JPG, PNG, WEBP — max 5 MB each · up to {MAX_IMAGES} images</span>
                                </>
                            ) : (
                                <div className="ar-preview-row">
                                    {existingUrls.map((url, i) => (
                                        <div key={`ex-${i}`} className="ar-preview-item">
                                            <img src={`http://localhost:8081${url}`} alt="" />
                                            <button type="button" className="ar-remove-img"
                                                onClick={e => { e.stopPropagation(); setExistingUrls(prev => prev.filter((_,j) => j !== i)); }}>✕</button>
                                        </div>
                                    ))}
                                    {images.map((img, idx) => (
                                        <div key={idx} className="ar-preview-item">
                                            <img src={img.url} alt={`preview-${idx}`} />
                                            <button type="button" className="ar-remove-img"
                                                onClick={e => { e.stopPropagation(); removeImage(idx); }}>✕</button>
                                        </div>
                                    ))}
                                    {(existingUrls.length + images.length) < MAX_IMAGES && <div className="ar-add-more">+ Add</div>}
                                </div>
                            )}
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp"
                            multiple style={{ display: 'none' }}
                            onChange={e => { addFiles(e.target.files); e.target.value = ''; }} />
                    </section>

                    {/* ADDITIONAL DETAILS — collapsible */}
                    <section className="ar-section ar-section-accordion">
                        <button type="button" className="ar-accordion-toggle"
                            onClick={() => setShowDetails(o => !o)}>
                            <span>Additional details <span className="ar-optional">(optional)</span></span>
                            <span className="ar-accordion-chevron">{showDetails ? '▲' : '▼'}</span>
                        </button>
                        {showDetails && (
                            <div className="ar-accordion-body">
                                <div className="ar-field">
                                    <label>Description</label>
                                    <textarea className="ar-textarea"
                                        placeholder="Describe the resource — facilities, special equipment, access notes, etc."
                                        maxLength={MAX_DESC} value={form.description}
                                        onChange={e => set('description', e.target.value)} />
                                    <span className="ar-char-count">{form.description.length} / {MAX_DESC}</span>
                                </div>
                            </div>
                        )}
                    </section>

                        </div>{/* end RIGHT COLUMN */}
                    </div>{/* end ar-two-col */}

                    {/* ACTIONS — full width footer */}
                    <div className="ar-actions">
                        <button
                            type={isEdit ? 'button' : 'reset'}
                            className="ar-btn-reset"
                            onClick={isEdit ? () => navigate('/admin/faculties') : undefined}
                        >
                            {isEdit ? 'Cancel' : 'Reset'}
                        </button>
                        <button type="submit" className="btn-primary-elite">{isEdit ? 'Update' : 'Save resource'}</button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddResourcePage;
