import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { HomeIcon, BookingIcon, SystemIcon, BrandIcon, UserIcon, LogoutIcon, InfoIcon, GlobeIcon, BuildingIcon, TicketIcon, NotificationsIcon, ShieldCheckIcon } from '../common/SystemIcons';
import { useAuth } from '../../context/AuthContext';
import RegisterModal from '../auth/RegisterModal';
import LoginModal from '../auth/LoginModal';
import NotificationDropdown from '../../pages/notifications/NotificationDropdown';
import NotificationModal from '../../pages/notifications/NotificationModal';
import { useNotifications } from '../../context/NotificationContext';
import './Navbar.css';

const Navbar = () => {
    const navigate = useNavigate();
    const [isNotifOpen, setIsNotifOpen] = React.useState(false);
    const [isAllNotifOpen, setIsAllNotifOpen] = React.useState(false);
    const { unreadCount } = useNotifications();
    const { 
        isAuthenticated, 
        user, 
        logout, 
        isLoginOpen, 
        setIsLoginOpen, 
        isRegisterOpen, 
        setIsRegisterOpen 
    } = useAuth();

    const isAdmin = isAuthenticated && ['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin'].includes(user?.role?.toString());

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully.");
        navigate('/');
    };

    return (
        <>
            <nav className="navbar">
                <div className="navbar-container">
                    <div className="navbar-left">
                        <NavLink to="/" className="navbar-brand">
                            <div className="brand-icon">
                                <BrandIcon size={20} />
                            </div>
                            <span>SCOH Elite</span>
                        </NavLink>
                    </div>

                    <div className="navbar-center">
                        <div className="navbar-links">
                            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <HomeIcon className="nav-link-icon" /> Home
                            </NavLink>
                            
                            {isAuthenticated && (
                                <>
                                    <NavLink to="/catalogue" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                        <BuildingIcon className="nav-link-icon" /> Catalogue
                                    </NavLink>
                                    <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                        <BookingIcon className="nav-link-icon" /> Booking
                                    </NavLink>
                                    <NavLink to="/ticketing" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                        <TicketIcon className="nav-link-icon" /> Ticketing
                                    </NavLink>
                                </>
                            )}

                            {isAdmin && (
                                <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ color: '#6366f1', fontWeight: '700' }}>
                                    <ShieldCheckIcon className="nav-link-icon" /> Dashboard
                                </NavLink>
                            )}

                            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <InfoIcon className="nav-link-icon" /> About
                            </NavLink>
                            <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                                <GlobeIcon className="nav-link-icon" /> Contact
                            </NavLink>
                        </div>
                    </div>

                    <div className="navbar-right">
                        <div className="navbar-actions">
                            {isAuthenticated ? (
                                <div className="user-profile-section">
                                    <NavLink to="/profile" className="user-avatar-link" title="View Professional Profile">
                                        <div className="user-avatar">
                                            <UserIcon size={18} />
                                            <span className="user-name">
                                                {user?.adminId || user?.studentId || user?.staffId || user?.id || 'Elite Identity'}
                                            </span>
                                        </div>
                                    </NavLink>
                                    <div className="nav-divider"></div>
                                    <div className="notif-trigger-container" style={{ position: 'relative' }}>
                                        <button 
                                            className={`btn-icon-nav ${isNotifOpen ? 'active' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsNotifOpen(!isNotifOpen);
                                            }}
                                            title="Notifications"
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
                                    <button className="btn-logout" onClick={handleLogout} title="Secure Logout">
                                        <LogoutIcon size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="auth-buttons">
                                    <button className="btn-login" onClick={() => setIsLoginOpen(true)}>Login</button>
                                    <button className="btn-join" onClick={() => setIsRegisterOpen(true)}>Join Elite</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <LoginModal 
                isOpen={isLoginOpen} 
                onClose={() => setIsLoginOpen(false)} 
                onSwitchToRegister={() => { setIsLoginOpen(false); setIsRegisterOpen(true); }}
            />
            
            <RegisterModal 
                isOpen={isRegisterOpen} 
                onClose={() => setIsRegisterOpen(false)} 
                onSwitchToLogin={() => { setIsRegisterOpen(false); setIsLoginOpen(true); }}
            />

            <NotificationModal 
                isOpen={isAllNotifOpen} 
                onClose={() => setIsAllNotifOpen(false)} 
            />
        </>
    );
};

export default Navbar;
