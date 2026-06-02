import React, { useState, useEffect } from 'react';
import './ProfileUpdateModal.css';
import { UserIcon, BookOpenIcon, PhoneIcon, ShieldIcon, LogoutIcon } from '../../components/common/SystemIcons';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ProfileUpdateModal = ({ isOpen, onClose, user, onUpdateSync }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        role: '',
        contactNo: '',
        faculty: '',
        department: '',
        year: '',
        semester: ''
    });

    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user && isOpen) {
            setFormData({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                role: user.role || 'STUDENT',
                contactNo: user.contactNo || '',
                faculty: user.faculty || '',
                department: user.department || '',
                year: user.year || '',
                semester: user.semester || ''
            });
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const userId = user.id || user._id; // Fallback for various backend serialization formats
            if (!userId) {
                toast.error("User identity missing. Please re-login.");
                return;
            }
            const response = await api.put(`/users/${userId}`, formData);
            onUpdateSync(response.data);
            toast.success("Professional profile updated successfully!");
            onClose();
        } catch (error) {
            const errorMessage = error.response?.data || "Failed to update profile. Please check your network.";
            toast.error(typeof errorMessage === 'string' ? errorMessage : "Update failed. Reference backend logs.");
            console.error("Update error:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="profile-update-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title">
                        <ShieldIcon size={22} className="title-icon" />
                        <h2>Update Professional Identity</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="update-form">
                    <div className="form-section">
                        <h3><UserIcon size={16} /> Basic Identity</h3>
                        <div className="form-row">
                            <div className="form-group">
                                <label>First Name</label>
                                <input 
                                    type="text" 
                                    name="firstName" 
                                    value={formData.firstName} 
                                    onChange={handleChange}
                                    placeholder="Enter first name"
                                    required 
                                />
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                <input 
                                    type="text" 
                                    name="lastName" 
                                    value={formData.lastName} 
                                    onChange={handleChange}
                                    placeholder="Enter last name"
                                    required 
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>User Role (Fixed)</label>
                                <input 
                                    type="text" 
                                    value={formData.role} 
                                    disabled 
                                    className="read-only-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Contact Number</label>
                                <div className="input-with-icon">
                                    <PhoneIcon size={14} className="input-icon" />
                                    <input 
                                        type="text" 
                                        name="contactNo" 
                                        value={formData.contactNo} 
                                        onChange={handleChange}
                                        placeholder="e.g. +94 77 123 4567"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3><BookOpenIcon size={16} /> Institutional Scope</h3>
                        
                        {formData.role === 'STUDENT' ? (
                            <>
                                <div className="form-group full-width">
                                    <label>Faculty</label>
                                    <select name="faculty" value={formData.faculty} onChange={handleChange}>
                                        <option value="">Select Faculty</option>
                                        <option value="Computing">Faculty of Computing</option>
                                        <option value="Business">Faculty of Business</option>
                                        <option value="Engineering">Faculty of Engineering</option>
                                        <option value="Science">Faculty of Science</option>
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Academic Year</label>
                                        <input 
                                            type="number" 
                                            name="year" 
                                            value={formData.year} 
                                            onChange={handleChange}
                                            placeholder="Year (1-4)"
                                            min="1" max="4"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Semester</label>
                                        <input 
                                            type="number" 
                                            name="semester" 
                                            value={formData.semester} 
                                            onChange={handleChange}
                                            placeholder="Sem (1-2)"
                                            min="1" max="2"
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="form-group full-width">
                                <label>Department</label>
                                <select name="department" value={formData.department} onChange={handleChange}>
                                    <option value="">Select Department</option>
                                    <option value="IT">Department of IT</option>
                                    <option value="Management">Department of Management</option>
                                    <option value="Finance">Department of Finance</option>
                                    <option value="Humanities">Department of Humanities</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose} disabled={isSaving}>Cancel</button>
                        <button type="submit" className="btn-save" disabled={isSaving}>
                            {isSaving ? "Saving Identity..." : "Commit Profile Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProfileUpdateModal;
