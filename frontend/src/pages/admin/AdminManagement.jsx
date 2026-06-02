import React, { useState, useEffect } from 'react';
import { 
    UsersIcon, 
    ShieldCheckIcon, 
    EditIcon, 
    DeleteIcon as Trash2,
    PlusCircleIcon as PlusCircle
} from '../../components/common/SystemIcons';
import { toast } from 'react-hot-toast';
import AdminRegistrationModal from './AdminRegistrationModal';
import './AdminShared.css';
import './AdminManagement.css';

const AdminManagement = ({ isEmbedded = false }) => {
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
    const [administrators, setAdministrators] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAdmin, setSelectedAdmin] = useState(null);

    useEffect(() => {
        fetchAdministrators();
    }, []);

    const fetchAdministrators = async () => {
        try {
            const response = await fetch('http://localhost:8081/api/platform/admins');
            const data = await response.json();
            // Map backend fields to frontend display names if necessary
            const formattedData = data.map(admin => ({
                ...admin,
                name: `${admin.firstName} ${admin.lastName}`
            }));
            setAdministrators(formattedData);
            setIsLoading(false);
        } catch (error) {
            console.error('Nexus error: Failed to fetch registry:', error);
            setIsLoading(false);
        }
    };

    const handleAddAdmin = (newAdmin) => {
        // Just refresh the list after registration or modification
        fetchAdministrators();
    };

    const handleEditClick = (admin) => {
        setSelectedAdmin(admin);
        setIsRegisterModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsRegisterModalOpen(false);
        setSelectedAdmin(null);
    };

    const handleDeleteAdmin = async (id, name) => {
        if (window.confirm(`Are you sure you want to revoke administrative access for ${name}? This action is permanent.`)) {
            try {
                const response = await fetch(`http://localhost:8081/api/platform/admins/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    setAdministrators(administrators.filter(admin => admin.id !== id));
                    toast.success(`Access revoked for ${name}. System integrity maintained.`);
                }
            } catch (error) {
                toast.error('Revocation failed: Protocol error.');
            }
        }
    };

    return (
        <div className="admin-dashboard-view">
            <AdminRegistrationModal 
                isOpen={isRegisterModalOpen} 
                onClose={handleCloseModal} 
                onRegister={handleAddAdmin}
                editData={selectedAdmin}
            />
            
            {!isEmbedded && (
                <div className="admin-hero-section">
                    <div className="admin-welcome-text">
                        <h1>Administrative <span>Management</span></h1>
                        <p>Configure platform governance layers and authorized system delegates.</p>
                    </div>
                </div>
            )}

            <div className="admin-action-bar" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                <button 
                    className="btn-primary-elite"
                    onClick={() => setIsRegisterModalOpen(true)}
                >
                    <PlusCircle size={18} />
                    <span>Authorize New Admin</span>
                </button>
            </div>

            <div className="admin-main-card" style={{ padding: '0', overflow: 'hidden', border: 'none' }}>
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table">
                        <thead>
                            <tr>
                                <th>Identity</th>
                                <th>Role / Access Level</th>
                                <th>Email Address</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                        <div className="loading-sync">
                                            <ShieldCheckIcon className="pulse-icon" size={24} />
                                            <p>Synchronizing Administrative Registry...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : administrators.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                                        <div className="empty-registry">
                                            <UsersIcon size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                                            <h3>Registry Empty</h3>
                                            <p>No administrative personnel have been authorized in the Nexus yet.</p>
                                            <button 
                                                className="btn-primary-elite" 
                                                style={{ marginTop: '20px', marginInline: 'auto' }}
                                                onClick={() => setIsRegisterModalOpen(true)}
                                            >
                                                Authorize First Admin
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                administrators.map((admin) => (
                                    <tr key={admin.id}>
                                        <td>
                                            <div className="admin-identity-row">
                                                <div className="avatar-small">{admin.name.charAt(0)}</div>
                                                <div className="identity-detail">
                                                    <span className="id-name">{admin.name}</span>
                                                    <span className="id-code">{admin.adminId || admin.id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="role-badge-wrapper">
                                                <ShieldCheckIcon size={14} />
                                                <span>{admin.role}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="email-text">{admin.email}</span>
                                        </td>
                                        <td>
                                            <div className={`status-indicator ${admin.status?.toLowerCase() || 'offline'}`}>
                                                <span className="dot"></span>
                                                <span>{admin.status || 'Offline'}</span>
                                                <small>({admin.lastActive || 'Registry Only'})</small>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-button-group">
                                                <button 
                                                className="btn-icon-table" 
                                                title="Modify Identity"
                                                onClick={() => handleEditClick(admin)}
                                            >
                                                <EditIcon size={16} />
                                            </button>
                                                <button 
                                                    className="btn-icon-table delete" 
                                                    title="Revoke Access"
                                                    onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminManagement;
