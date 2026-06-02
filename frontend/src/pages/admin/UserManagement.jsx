import React, { useState, useEffect } from 'react';
import { 
    UsersIcon, 
    SearchIcon, 
    ShieldCheckIcon, 
    EditIcon, 
    DeleteIcon as Trash2,
    BookOpenIcon,
    SettingsIcon,
    PlusCircleIcon
} from '../../components/common/SystemIcons';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import './AdminShared.css';
import './AdminManagement.css';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterRole, setFilterRole] = useState('ALL');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/users');
            setUsers(response.data);
            setIsLoading(false);
        } catch (error) {
            console.error('Registry sync failure:', error);
            toast.error('Failed to synchronize user registry.');
            setIsLoading(false);
        }
    };

    const handleDeleteUser = async (id, name) => {
        if (window.confirm(`Revoke all access for ${name}? This action is permanent and logged for audit.`)) {
            try {
                await api.delete(`/users/${id}`);
                setUsers(users.filter(u => u.id !== id));
                toast.success(`Access revoked for ${name}.`);
            } catch (error) {
                toast.error('Account revocation failed: Protocol error.');
            }
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = 
            user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
            user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
            user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.adminId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.userId?.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesRole = filterRole === 'ALL' || user.role === filterRole;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="admin-dashboard-view">
            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Identity <span>Registry</span></h1>
                    <p>Manage campus-wide authentication layers and user classifications.</p>
                </div>
                <div className="admin-stats-row" style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
                    <div className="mini-stat-card">
                        <span className="stat-label">Total Registered</span>
                        <span className="stat-value">{users.length}</span>
                    </div>
                    <div className="mini-stat-card highlight">
                        <span className="stat-label">System Active</span>
                        <span className="stat-value">{users.filter(u => u.status === 'ACTIVE').length || 0}</span>
                    </div>
                </div>
            </div>

            <div className="admin-action-bar">
                <div className="search-container-elite">
                    <SearchIcon size={18} />
                    <input 
                        type="text" 
                        placeholder="Search by Identity, Email or ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    {['ALL', 'STUDENT', 'STAFF', 'ADMIN'].map(role => (
                        <button 
                            key={role}
                            className={`filter-btn ${filterRole === role ? 'active' : ''}`}
                            onClick={() => setFilterRole(role)}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            <div className="admin-main-card">
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table">
                        <thead>
                            <tr>
                                <th>Portal Identity</th>
                                <th>Role</th>
                                <th>Academy / Hub</th>
                                <th>System Status</th>
                                <th>Governance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '60px' }}>
                                        <div className="loading-sync">
                                            <ShieldCheckIcon className="pulse-icon" size={32} />
                                            <p>Syncing Registry Nodes...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '80px' }}>
                                        <div className="empty-registry">
                                            <UsersIcon size={48} style={{ opacity: 0.1, marginBottom: '20px' }} />
                                            <h3>No Identities Found</h3>
                                            <p>The search criteria did not match any stored registry nodes.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.id}>
                                        <td>
                                            <div className="admin-identity-row">
                                                <div className="avatar-small">{user.firstName?.charAt(0)}</div>
                                                <div className="identity-detail">
                                                    <span className="id-name">{user.firstName} {user.lastName}</span>
                                                    <span className="id-code">{user.userId || user.adminId || 'EXT-ID'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={`role-badge ${user.role?.toLowerCase()}`}>
                                                {user.role === 'ADMIN' ? <ShieldCheckIcon size={12} /> : <BookOpenIcon size={12} />}
                                                <span>{user.role}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="email-text">{user.faculty || user.department || 'General Hub'}</span>
                                            <span className="sub-text">{user.email}</span>
                                        </td>
                                        <td>
                                            <div className={`status-indicator ${user.status?.toLowerCase() || 'active'}`}>
                                                <span className="dot"></span>
                                                <span>{user.status || 'Active'}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-button-group">
                                                <button className="btn-icon-table" title="Configure Profile">
                                                    <SettingsIcon size={16} />
                                                </button>
                                                <button 
                                                    className="btn-icon-table delete" 
                                                    title="Revoke Permission"
                                                    onClick={() => handleDeleteUser(user.id, `${user.firstName} ${user.lastName}`)}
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

export default UserManagement;
