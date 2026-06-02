import React, { useState, useEffect } from 'react';
import { 
    X, 
    ShieldCheck, 
    User, 
    Mail, 
    Key, 
    Fingerprint,
    ShieldAlert
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import './AdminRegistrationModal.css';

const AdminRegistrationModal = ({ isOpen, onClose, onRegister, editData = null }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        adminId: '',
        email: '',
        role: 'System Admin',
        password: '',
        confirmPassword: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGeneratingId, setIsGeneratingId] = useState(false);
    const [errors, setErrors] = useState({});

    const isEditMode = !!editData;

    useEffect(() => {
        if (isOpen) {
            if (editData) {
                setFormData({
                    firstName: editData.firstName || '',
                    lastName: editData.lastName || '',
                    adminId: editData.adminId || '',
                    email: editData.email || '',
                    role: editData.role || 'ADMIN',
                    password: '',
                    confirmPassword: ''
                });
                setErrors({});
            } else {
                setFormData({
                    firstName: '',
                    lastName: '',
                    adminId: '',
                    email: '',
                    role: 'ADMIN',
                    password: '',
                    confirmPassword: ''
                });
                setErrors({});
                fetchNextId();
            }
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen, editData]);

    const validateField = (name, value) => {
        let error = "";
        if (name === "firstName" || name === "lastName") {
            if (value.length < 2) error = "Identity segment too short (min 2 chars).";
        } else if (name === "email") {
            if (!/\S+@\S+\.\S+/.test(value)) error = "Invalid Nexus contact format.";
        } else if (name === "password") {
            // Password only required in registration mode or if explicitly typed in edit mode
            if (!isEditMode || value.length > 0) {
                if (value.length < 8) error = "Security criteria not met (min 8 chars).";
            }
        } else if (name === "confirmPassword") {
            if (value !== formData.password) error = "Security codes do not match.";
        }
        setErrors(prev => ({ ...prev, [name]: error }));
        return error === "";
    };

    const fetchNextId = async () => {
        setIsGeneratingId(true);
        try {
            const response = await fetch('http://localhost:8081/api/platform/admins/next-id');
            const nextId = await response.text();
            setFormData(prev => ({ ...prev, adminId: nextId }));
        } catch (error) {
            console.error('Failed to resolve next administrative identity:', error);
            toast.error("Nexus sequence error: Failed to auto-generate Admin ID.");
        } finally {
            setIsGeneratingId(false);
        }
    };

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        validateField(name, value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Final validation check
        let isValid = true;
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key]);
            if (error === false) isValid = false;
        });

        if (!isValid) {
            toast.error("Process blocked: Please resolve security alerts.");
            return;
        }

        setIsSubmitting(true);
        
        try {
            const url = isEditMode 
                ? `http://localhost:8081/api/platform/admins/${editData.id}`
                : 'http://localhost:8081/api/platform/admins';
            
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    adminId: formData.adminId,
                    email: formData.email,
                    role: formData.role,
                    password: formData.password || null // Send null if empty in edit mode
                })
            });

            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(errorData || 'Administrative operation failed.');
            }

            const result = await response.json();
            
            if (onRegister) onRegister(result);
            
            toast.success(isEditMode 
                ? `Governance record updated for ${formData.firstName}`
                : `Administrative access authorized for ${formData.firstName}`
            );
            
            setIsSubmitting(false);
            onClose();
        } catch (err) {
            toast.error(err.message);
            setIsSubmitting(false);
        }
    };

    return (
        <div className="admin-modal-overlay" onClick={onClose}>
            <div className="admin-modal-container" onClick={e => e.stopPropagation()}>
                <header className="admin-modal-header">
                    <div className="header-badge">
                        <ShieldCheck size={24} />
                    </div>
                    <div className="header-info">
                        <h2>Administrative <span>{isEditMode ? 'Modification' : 'Authorization'}</span></h2>
                        <p>{isEditMode ? 'Update platform governance identity' : 'Configure a new platform governance identity'}</p>
                    </div>
                    <button className="btn-close-modal" onClick={onClose}><X size={20} /></button>
                </header>

                <form className="admin-registration-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className={`input-field ${errors.firstName ? 'error' : ''}`}>
                            <label><User size={14} /> First Name</label>
                            <input type="text" name="firstName" placeholder="Ex: John" value={formData.firstName} onChange={handleChange} required />
                            {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                        </div>
                        <div className={`input-field ${errors.lastName ? 'error' : ''}`}>
                            <label><User size={14} /> Last Name</label>
                            <input type="text" name="lastName" placeholder="Ex: Smith" value={formData.lastName} onChange={handleChange} required />
                            {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="input-field">
                            <label><Fingerprint size={14} /> Admin ID Number</label>
                            <input 
                                type="text" 
                                name="adminId" 
                                placeholder={isGeneratingId ? "Resolving sequence..." : "ADM-XXXX"} 
                                value={formData.adminId} 
                                readOnly 
                                className="input-readonly"
                                required 
                            />
                        </div>
                        <div className="input-field">
                            <label><ShieldAlert size={14} /> Authority Role</label>
                            <select name="role" value={formData.role} onChange={handleChange} required>
                                <option value="SUPER_ADMIN">Super Administrator</option>
                                <option value="ADMIN">System Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="input-field full-width">
                        <label><Mail size={14} /> Administrative Email</label>
                        <input 
                            type="email" 
                            name="email" 
                            className={errors.email ? 'error' : ''}
                            placeholder="admin.name@scoh.edu" 
                            value={formData.email} 
                            onChange={handleChange} 
                            required 
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    <div className="form-row">
                        <div className={`input-field ${errors.password ? 'error' : ''}`}>
                            <label><Key size={14} /> {isEditMode ? 'Change Password (Optional)' : 'Initial Password'}</label>
                            <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required={!isEditMode} />
                            {errors.password && <span className="error-message">{errors.password}</span>}
                        </div>
                        <div className={`input-field ${errors.confirmPassword ? 'error' : ''}`}>
                            <label><Key size={14} /> {isEditMode ? 'Confirm New Password' : 'Confirm Security Code'}</label>
                            <input type="password" name="confirmPassword" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} required={formData.password.length > 0} />
                            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                        </div>
                    </div>

                    <footer className="admin-modal-footer">
                        <div className="security-notice">
                            <ShieldAlert size={16} />
                            <span>This action will be logged in the permanent system audit trail.</span>
                        </div>
                        <button type="submit" className="btn-submit-elite" disabled={isSubmitting}>
                            {isSubmitting ? 'Verifying Integrity...' : (isEditMode ? 'Confirm Modification' : 'Confirm Authorization')}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default AdminRegistrationModal;
