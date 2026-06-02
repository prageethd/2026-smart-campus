import React, { useState, useEffect } from 'react';
import {
    SearchIcon, ShieldCheckIcon,
    RefreshCwIcon, UserIcon, DeleteIcon, PlusCircleIcon, EditIcon
} from '../../components/common/SystemIcons';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import TechnicianRegistrationModal from './TechnicianRegistrationModal';
import './AdminShared.css';
import './AdminManagement.css';

const SPECIALTY_COLORS = {
    TECHNICAL:   { bg: '#eef2ff', color: '#6366f1' },
    MAINTENANCE: { bg: '#fef3c7', color: '#d97706' },
    FACILITY:    { bg: '#ecfdf5', color: '#10b981' },
    SAFETY:      { bg: '#fee2e2', color: '#ef4444' },
};

const TechnicianManagement = () => {
    const [technicians, setTechnicians]   = useState([]);
    const [searchQuery, setSearchQuery]   = useState('');
    const [filterSpec, setFilterSpec]     = useState('ALL');
    const [isLoading, setIsLoading]       = useState(true);
    const [showModal, setShowModal]       = useState(false);
    const [editTarget, setEditTarget]     = useState(null);

    useEffect(() => { fetchTechnicians(); }, []);

    const fetchTechnicians = async () => {
        setIsLoading(true);
        try {
            const { data } = await api.get('/users/technicians');
            setTechnicians(Array.isArray(data) ? data : []);
        } catch (err) {
            toast.error('Failed to load technician registry.');
            setTechnicians([]);
        } finally { setIsLoading(false); }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Remove ${name} from the technician registry? This cannot be undone.`)) return;
        try {
            await api.delete(`/users/${id}`);
            toast.success(`${name} removed from registry.`);
            fetchTechnicians();
        } catch { toast.error('Failed to remove technician.'); }
    };

    const filtered = technicians.filter(t => {
        const q = searchQuery.toLowerCase();
        const matchSearch = !q ||
            `${t.firstName} ${t.lastName}`.toLowerCase().includes(q) ||
            t.technicianId?.toLowerCase().includes(q) ||
            t.email?.toLowerCase().includes(q);
        const matchSpec = filterSpec === 'ALL' || t.specialty === filterSpec;
        return matchSearch && matchSpec;
    });

    return (
        <div className="admin-dashboard-view">
            <TechnicianRegistrationModal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setEditTarget(null); }}
                onSaved={() => { setShowModal(false); setEditTarget(null); fetchTechnicians(); }}
                editData={editTarget}
            />

            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Technical <span>Registry</span></h1>
                    <p>Interface with the specialized human capital of the Smart Campus Nexus.</p>
                </div>
                <div className="admin-stats-row" style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
                    <div className="mini-stat-card">
                        <span className="stat-label">Total Technicians</span>
                        <span className="stat-value">{technicians.length}</span>
                    </div>
                    {['TECHNICAL','MAINTENANCE','FACILITY','SAFETY'].map(s => (
                        <div key={s} className="mini-stat-card">
                            <span className="stat-label">{s}</span>
                            <span className="stat-value">{technicians.filter(t => t.specialty === s).length}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="admin-action-bar">
                <div className="search-container-elite">
                    <SearchIcon size={18} />
                    <input type="text" placeholder="Search by name, ID or email..."
                        value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <div className="filter-group">
                    {['ALL','TECHNICAL','MAINTENANCE','FACILITY','SAFETY'].map(s => (
                        <button key={s}
                            className={`filter-btn ${filterSpec === s ? 'active' : ''}`}
                            onClick={() => setFilterSpec(s)}>
                            {s}
                        </button>
                    ))}
                </div>
                <button className="btn-primary-elite" onClick={() => setShowModal(true)}>
                    <PlusCircleIcon size={18} />
                    <span>Add Technician</span>
                </button>
            </div>

            <div className="admin-main-card">
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table">
                        <thead>
                            <tr>
                                <th>Identity</th>
                                <th>Expertise Layer</th>
                                <th>Contact</th>
                                <th>Technician ID</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '60px' }}>
                                        <div className="loading-sync">
                                            <ShieldCheckIcon className="pulse-icon" size={32} />
                                            <p>Loading Technician Registry...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '80px' }}>
                                        <div className="empty-registry">
                                            <UserIcon size={48} style={{ opacity: 0.1, marginBottom: '20px' }} />
                                            <h3>No Technicians Found</h3>
                                            <p>No technicians match your current filters.</p>
                                            <button className="btn-primary-elite"
                                                style={{ marginTop: '20px', marginInline: 'auto' }}
                                                onClick={() => setShowModal(true)}>
                                                <PlusCircleIcon size={16} /> Add First Technician
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.map(tech => {
                                const sc = SPECIALTY_COLORS[tech.specialty] || { bg: '#f1f5f9', color: '#475569' };
                                return (
                                    <tr key={tech.id}>
                                        <td>
                                            <div className="admin-identity-row">
                                                <div className="avatar-small"><UserIcon size={14} /></div>
                                                <div className="identity-detail">
                                                    <span className="id-name">{tech.firstName} {tech.lastName}</span>
                                                    <span className="id-code">{tech.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{
                                                background: sc.bg, color: sc.color,
                                                padding: '4px 12px', borderRadius: '8px',
                                                fontSize: '0.75rem', fontWeight: 800,
                                                textTransform: 'uppercase', letterSpacing: '0.05em'
                                            }}>
                                                {tech.specialty || '—'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="email-text">{tech.contactNo || '—'}</span>
                                        </td>
                                        <td>
                                            <span className="id-code" style={{ fontSize: '0.85rem' }}>
                                                {tech.technicianId || '—'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-button-group">
                                                <button className="btn-icon-table" title="Edit Technician"
                                                    onClick={() => { setEditTarget(tech); setShowModal(true); }}>
                                                    <EditIcon size={16} />
                                                </button>
                                                <button className="btn-icon-table delete" title="Remove Technician"
                                                    onClick={() => handleDelete(tech.id, `${tech.firstName} ${tech.lastName}`)}>
                                                    <DeleteIcon size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TechnicianManagement;
