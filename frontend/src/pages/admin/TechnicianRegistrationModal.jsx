import React, { useState, useEffect } from 'react';
import { X, Wrench, User, Mail, Key, Fingerprint, ShieldAlert, Zap, RefreshCw, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import './AdminRegistrationModal.css';

const SPECIALTIES = ['TECHNICAL', 'MAINTENANCE', 'FACILITY', 'SAFETY'];
const TEC_ID_REGEX = /^TEC2026-\d{3,5}$/;

const EMPTY_FORM = {
    firstName: '', lastName: '', technicianId: '',
    email: '', specialty: 'TECHNICAL', contactNo: '',
    password: '', confirmPassword: ''
};

// editData = technician object when editing, null when adding
const TechnicianRegistrationModal = ({ isOpen, onClose, onSaved, editData = null }) => {
    const isEdit = !!editData;

    const [form, setForm]               = useState(EMPTY_FORM);
    const [errors, setErrors]           = useState({});
    const [submitting, setSubmitting]   = useState(false);
    const [loadingId, setLoadingId]     = useState(false);
    const [suggestedId, setSuggestedId] = useState('');
    const [idTouched, setIdTouched]     = useState(false);

    useEffect(() => {
        if (!isOpen) {
            document.body.style.overflow = '';
            return;
        }
        document.body.style.overflow = 'hidden';
        setErrors({});
        setIdTouched(false);

        if (isEdit) {
            // pre-fill with existing data, leave passwords blank
            setForm({
                firstName:    editData.firstName    || '',
                lastName:     editData.lastName     || '',
                technicianId: editData.technicianId || '',
                email:        editData.email        || '',
                specialty:    editData.specialty    || 'TECHNICAL',
                contactNo:    editData.contactNo    || '',
                password:     '',
                confirmPassword: ''
            });
            setSuggestedId(editData.technicianId || '');
        } else {
            setForm(EMPTY_FORM);
            fetchNextId();
        }

        return () => { document.body.style.overflow = ''; };
    }, [isOpen, editData]);

    const fetchNextId = async () => {
        setLoadingId(true);
        try {
            const { data } = await api.get('/users/technicians/next-id');
            setSuggestedId(data);
            setForm(f => ({ ...f, technicianId: data }));
        } catch {
            toast.error('Failed to generate Technician ID.');
        } finally { setLoadingId(false); }
    };

    const idValid   = TEC_ID_REGEX.test(form.technicianId);
    const idIsMatch = form.technicianId === suggestedId;

    const validate = () => {
        const e = {};
        if (!form.firstName.trim() || form.firstName.length < 2) e.firstName   = 'Min 2 characters.';
        if (!form.lastName.trim()  || form.lastName.length  < 2) e.lastName    = 'Min 2 characters.';
        if (!TEC_ID_REGEX.test(form.technicianId))               e.technicianId = 'Format: TEC2026-XXX (e.g. TEC2026-001).';
        if (!/\S+@\S+\.\S+/.test(form.email))                    e.email       = 'Invalid email format.';
        if (!/^\+?\d{10,15}$/.test(form.contactNo))              e.contactNo   = 'Invalid contact number.';
        // password only required on add; on edit only if typed
        if (!isEdit || form.password) {
            if (form.password.length < 8)                         e.password    = 'Min 8 characters.';
            if (form.password !== form.confirmPassword)           e.confirmPassword = 'Passwords do not match.';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        if (name === 'technicianId') setIdTouched(true);
        setErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!validate()) { toast.error('Please fix the errors before submitting.'); return; }
        setSubmitting(true);
        try {
            const payload = {
                firstName:    form.firstName,
                lastName:     form.lastName,
                technicianId: form.technicianId,
                email:        form.email,
                specialty:    form.specialty,
                contactNo:    form.contactNo,
                role:         'TECHNICIAN',
                // only send password if provided
                ...(form.password ? { password: form.password } : {})
            };

            if (isEdit) {
                await api.put(`/users/${editData.id}`, payload);
                toast.success(`${form.firstName} updated successfully.`);
            } else {
                await api.post('/users/technicians', { ...payload, password: form.password });
                toast.success(`Technician ${form.firstName} registered successfully.`);
            }

            if (onSaved) onSaved();
            // onSaved handles closing for edit; call onClose for add fallback
            else onClose();
        } catch (err) {
            const msg = err.response?.data || (isEdit ? 'Update failed.' : 'Registration failed.');
            toast.error(typeof msg === 'string' ? msg : 'Operation failed.');
        } finally { setSubmitting(false); }
    };

    if (!isOpen) return null;

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal-container" onClick={e => e.stopPropagation()}>
                <header className="admin-modal-header">
                    <div className="header-badge" style={{ background: isEdit ? '#eff6ff' : '#ecfdf5', color: isEdit ? '#6366f1' : '#10b981' }}>
                        <Wrench size={24} />
                    </div>
                    <div className="header-info">
                        <h2>Technician <span>{isEdit ? 'Edit' : 'Registration'}</span></h2>
                        <p>{isEdit ? `Editing profile for ${editData.firstName} ${editData.lastName}` : 'Add a new technician to the Smart Campus registry'}</p>
                    </div>
                    <button className="btn-close-modal" onClick={onClose}><X size={20} /></button>
                </header>

                <form className="admin-registration-form" onSubmit={handleSubmit}>
                    {/* Name row */}
                    <div className="form-row">
                        <div className={`input-field ${errors.firstName ? 'error' : ''}`}>
                            <label><User size={14} /> First Name</label>
                            <input name="firstName" placeholder="Ex: John" value={form.firstName} onChange={handleChange} required />
                            {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                        </div>
                        <div className={`input-field ${errors.lastName ? 'error' : ''}`}>
                            <label><User size={14} /> Last Name</label>
                            <input name="lastName" placeholder="Ex: Smith" value={form.lastName} onChange={handleChange} required />
                            {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                        </div>
                    </div>

                    {/* ID + Specialty row */}
                    <div className="form-row">
                        <div className={`input-field ${errors.technicianId ? 'error' : ''}`}>
                            <label><Fingerprint size={14} /> Technician ID</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    name="technicianId"
                                    placeholder="TEC2026-001"
                                    value={loadingId ? 'Generating...' : form.technicianId}
                                    onChange={handleChange}
                                    disabled={loadingId || isEdit}
                                    style={{
                                        paddingRight: '72px',
                                        borderColor: idTouched ? (idValid ? '#10b981' : '#ef4444') : undefined,
                                        background:  idTouched ? (idValid ? '#f0fdf4' : '#fef2f2') : (isEdit ? '#f1f5f9' : undefined),
                                        cursor: isEdit ? 'not-allowed' : undefined
                                    }}
                                    required
                                />
                                {!loadingId && idTouched && !isEdit && (
                                    <span style={{ position: 'absolute', right: '40px', top: '50%', transform: 'translateY(-50%)', color: idValid ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center' }}>
                                        {idValid ? <CheckCircle size={16} /> : <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>✕</span>}
                                    </span>
                                )}
                                {!isEdit && (
                                    <button type="button" title={`Reset to suggested: ${suggestedId}`}
                                        onClick={() => { setForm(f => ({ ...f, technicianId: suggestedId })); setIdTouched(false); setErrors(p => ({ ...p, technicianId: undefined })); }}
                                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: '2px' }}>
                                        <RefreshCw size={14} />
                                    </button>
                                )}
                            </div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, marginTop: '2px', color: idTouched && !idValid ? '#ef4444' : '#94a3b8' }}>
                                {isEdit ? 'Technician ID cannot be changed'
                                    : idTouched && !idValid ? 'Format: TEC2026-XXX (e.g. TEC2026-005)'
                                    : idIsMatch ? `System suggested: ${suggestedId}`
                                    : `Custom ID — suggested was ${suggestedId}`}
                            </span>
                            {errors.technicianId && <span className="error-message">{errors.technicianId}</span>}
                        </div>
                        <div className="input-field">
                            <label><Zap size={14} /> Expertise Layer</label>
                            <select name="specialty" value={form.specialty} onChange={handleChange} required>
                                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="input-field full-width">
                        <label><Mail size={14} /> Email Address</label>
                        <input name="email" type="email" placeholder="tech.name@scoh.edu"
                            value={form.email} onChange={handleChange}
                            className={errors.email ? 'error' : ''} required />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    {/* Contact */}
                    <div className="input-field full-width">
                        <label><User size={14} /> Contact Number</label>
                        <input name="contactNo" placeholder="+94 7X XXX XXXX"
                            value={form.contactNo} onChange={handleChange}
                            className={errors.contactNo ? 'error' : ''} required />
                        {errors.contactNo && <span className="error-message">{errors.contactNo}</span>}
                    </div>

                    {/* Password */}
                    <div className="form-row">
                        <div className={`input-field ${errors.password ? 'error' : ''}`}>
                            <label><Key size={14} /> {isEdit ? 'New Password (optional)' : 'Password'}</label>
                            <input name="password" type="password" placeholder="••••••••"
                                value={form.password} onChange={handleChange} required={!isEdit} />
                            {errors.password && <span className="error-message">{errors.password}</span>}
                        </div>
                        <div className={`input-field ${errors.confirmPassword ? 'error' : ''}`}>
                            <label><Key size={14} /> Confirm Password</label>
                            <input name="confirmPassword" type="password" placeholder="••••••••"
                                value={form.confirmPassword} onChange={handleChange}
                                required={!isEdit || !!form.password} />
                            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                        </div>
                    </div>

                    <footer className="admin-modal-footer">
                        <div className="security-notice">
                            <ShieldAlert size={16} />
                            <span>{isEdit ? 'Changes will be saved to the registry immediately.' : 'This action is logged in the system audit trail.'}</span>
                        </div>
                        <button type="submit" className="btn-submit-elite" disabled={submitting}
                            style={{ background: submitting ? undefined : (isEdit ? '#6366f1' : '#10b981') }}>
                            {submitting ? (isEdit ? 'Saving...' : 'Registering...') : (isEdit ? 'Save Changes' : 'Register Technician')}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default TechnicianRegistrationModal;
