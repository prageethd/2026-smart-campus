import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    NotificationsIcon, 
    SearchIcon,
    UserIcon,
    ShieldIcon,
    LogoutIcon
} from '../../common/SystemIcons';
import { useAuth } from '../../../context/AuthContext';
import NotificationDropdown from '../../../pages/notifications/NotificationDropdown';
import NotificationModal from '../../../pages/notifications/NotificationModal';
import { useNotifications } from '../../../context/NotificationContext';
import './AdminLayout.css';

const AdminNavbar = ({ pageTitle = 'Dashboard Home', hideSearch = false }) => {
    const { user, logout } = useAuth();
    const { unreadCount } = useNotifications();
    const navigate = useNavigate();
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isAllNotifOpen, setIsAllNotifOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="admin-header">
            <div className="header-left">
                <span className="page-title">{pageTitle}</span>
            </div>
            
            <div className="header-center">
                {!hideSearch && (
                    <div className="admin-search-wrapper">
                        <SearchIcon size={18} className="search-icon" />
                        <input 
                            type="text" 
                            placeholder="Search users, facilities, logs..." 
                            className="admin-search-input" 
                        />
                    </div>
                )}
            </div>

            <div className="header-right">
                <div className="admin-profile-section">
                    {/* Admin ID Display */}
                    <div className="admin-identity-badge" title="Verified Administrative Identity">
                        <ShieldIcon size={16} />
                        <span className="admin-id-text">{user?.adminId || 'ADM-ROOT'}</span>
                    </div>

                    <div className="nav-divider"></div>

                    {/* Notifications */}
                    <div className="notif-trigger-container" style={{ position: 'relative' }}>
                        <button 
                            className={`btn-icon-nav ${isNotifOpen ? 'active' : ''}`} 
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsNotifOpen(!isNotifOpen);
                            }}
                            title="Recent Notifications"
                        >
                            <NotificationsIcon size={20} />
                            {unreadCount > 0 && <span className="unread-pulse"></span>}
                        </button>
                        <NotificationDropdown 
                            isOpen={isNotifOpen} 
                            onClose={() => setIsNotifOpen(false)} 
                            onViewAll={() => setIsAllNotifOpen(true)}
                        />
                    </div>

                    <div className="nav-divider"></div>

                    {/* Logout Button (Same as User Section) */}
                    <button 
                        className="btn-logout-nav" 
                        onClick={handleLogout} 
                        title="Secure Session Termination"
                    >
                        <LogoutIcon size={18} />
                    </button>
                </div>
            </div>
            
            <NotificationModal 
                isOpen={isAllNotifOpen} 
                onClose={() => setIsAllNotifOpen(false)} 
            />
        </header>
    );
};

export default AdminNavbar;
