import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserIcon, LogoutIcon, ActivityIcon, NotificationsIcon } from '../../common/SystemIcons';
import { useAuth } from '../../../context/AuthContext';
import NotificationDropdown from '../../../pages/notifications/NotificationDropdown';
import NotificationModal from '../../../pages/notifications/NotificationModal';
import { useNotifications } from '../../../context/NotificationContext';
import './TechnicianLayout.css';

const TechnicianNavbar = ({ pageTitle = 'Technician Portal' }) => {
    const { user, logout } = useAuth();
    const { unreadCount } = useNotifications();
    const navigate = useNavigate();
    const [isNotifOpen, setIsNotifOpen] = React.useState(false);
    const [isAllNotifOpen, setIsAllNotifOpen] = React.useState(false);

    const handleLogout = () => { logout(); navigate('/'); };

    React.useEffect(() => {
        console.log("Technician Notifications Sync:", { unreadCount });
    }, [unreadCount]);

    return (
        <header className="tech-header">
            <div className="tech-header-left">
                <span className="tech-page-title">{pageTitle}</span>
            </div>
            <div className="tech-header-right">
                <div className="tech-capsule-nav">
                    <div className="tech-nav-identity">
                        <UserIcon size={18} />
                        <span>{user?.technicianId || user?.studentId || 'N/A'}</span>
                    </div>

                    <div className="tech-nav-divider"></div>

                    <div className="notif-trigger-container">
                        <button 
                            className={`btn-notif-tech-pill ${isNotifOpen ? 'active' : ''}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsNotifOpen(!isNotifOpen);
                            }}
                            title="Notifications"
                        >
                            <NotificationsIcon size={18} />
                            {unreadCount > 0 && (
                                <span className="unread-pulse-tech"></span>
                            )}
                        </button>
                        <NotificationDropdown 
                            isOpen={isNotifOpen} 
                            onClose={() => setIsNotifOpen(false)} 
                            onViewAll={() => setIsAllNotifOpen(true)}
                        />
                    </div>

                    <div className="tech-nav-divider"></div>

                    <button className="btn-logout-tech-pill" onClick={handleLogout} title="Logout">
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

export default TechnicianNavbar;
