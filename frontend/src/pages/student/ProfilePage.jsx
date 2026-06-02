import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import ProfileUpdateModal from './ProfileUpdateModal';
import { 
    UserIcon, 
    MailIcon, 
    BookOpenIcon, 
    CalendarIcon, 
    PhoneIcon, 
    InfoIcon,
    ShieldIcon,
    BookingIcon,
    ArrowRightIcon,
    EditIcon,
    DeleteIcon,
    LogoutIcon
} from '../../components/common/SystemIcons';
import './ProfilePage.css';

const ProfilePage = () => {
    const { user, isAuthenticated, loading, logout, updateUserSync } = useAuth();
    const navigate = useNavigate();
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [myBookings, setMyBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated) {
            api.get('/bookings/my')
                .then(res => setMyBookings(res.data))
                .catch(() => setMyBookings([]))
                .finally(() => setBookingsLoading(false));
        }
    }, [isAuthenticated]);

    if (loading) {
        return <div className="profile-loading">Loading Professional Profile...</div>;
    }

    if (!isAuthenticated || !user) {
        return (
            <div className="profile-error-container">
                <div className="profile-error-card">
                    <ShieldIcon size={48} className="error-icon" />
                    <h2>Access Restricted</h2>
                    <p>Please log in to view your professional campus profile.</p>
                </div>
            </div>
        );
    }

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleDeleteAccount = async () => {
        const userId = user.id || user._id; // Enhanced ID detection
        if (!userId) {
            toast.error("User identity missing. Please re-login.");
            return;
        }

        const confirmed = window.confirm(
            "CRITICAL: Are you absolutely sure you want to delete your professional campus account? This action is permanent and cannot be undone."
        );

        if (confirmed) {
            try {
                await api.delete(`/users/${userId}`);
                toast.success("Account permanently removed. We're sorry to see you go.");
                handleLogout();
            } catch (error) {
                toast.error("Account deletion failed. Please contact campus support.");
                console.error("Deletion error:", error);
            }
        }
    };

    const isStaff = user?.role === 'STAFF';
    const isStudent = user?.role === 'STUDENT';

    const detailItems = [
        { icon: <UserIcon size={20} />, label: 'Full Name', value: `${user?.firstName || ''} ${user?.lastName || ''}` },
        { icon: <UserIcon size={20} />, label: 'User Role', value: user?.role || 'Guest' },
        { icon: <MailIcon size={20} />, label: 'Campus Email', value: user?.email },
        { icon: <PhoneIcon size={20} />, label: 'Contact No', value: user?.contactNo },
        ...(isStudent ? [
            { icon: <InfoIcon size={20} />, label: 'Student ID', value: user?.studentId || 'N/A' },
            { icon: <BookOpenIcon size={20} />, label: 'Faculty', value: user?.faculty || 'N/A' },
            { icon: <CalendarIcon size={20} />, label: 'Academic Year', value: `${user?.year || 'N/A'} - Semester ${user?.semester || 'N/A'}` }
        ] : isStaff ? [
            { icon: <InfoIcon size={20} />, label: 'Staff ID', value: user?.staffId || 'N/A' },
            { icon: <BookOpenIcon size={20} />, label: 'Department', value: user?.department || 'N/A' }
        ] : [])
    ];

    return (
        <div className="profile-page-container dashboard-expanded">
            {/* Full Width Professional Header */}
            <div className="profile-header-glance">
                <div className="profile-banner">
                    <div className="profile-banner-actions">
                        <button 
                            className="banner-action-btn edit" 
                            title="Update Professional Profile" 
                            onClick={() => setIsUpdateModalOpen(true)}
                        >
                            <EditIcon size={20} />
                        </button>
                        <button className="banner-action-btn logout" title="Secure Logout" onClick={handleLogout}>
                            <LogoutIcon size={20} />
                        </button>
                        <button className="banner-action-btn delete" title="Permanently Delete Account" onClick={handleDeleteAccount}>
                            <DeleteIcon size={20} />
                        </button>
                    </div>
                </div>
                <div className="profile-avatar-wrapper">
                    <div className="profile-avatar-large">
                        {(user?.firstName?.charAt(0) || 'S')}{(user?.lastName?.charAt(0) || 'C')}
                    </div>
                </div>
                <div className="profile-title-section">
                    <h1>{user?.firstName || 'User'} {user?.lastName || ''}</h1>
                    <span className="profile-subtitle">
                        {isStaff ? user?.department : isStudent ? user?.faculty : 'Guest'} • {isStaff ? user?.staffId : isStudent ? user?.studentId : 'External'}
                    </span>
                </div>
            </div>

            <div className="profile-content-grid dashboard-split">
                {/* Left Column: Personal Identity & Stats */}
                <div className="profile-left-column">
                    <div className="profile-main-card">
                        <div className="card-header">
                            <UserIcon size={18} />
                            <h3>Professional Identity</h3>
                        </div>
                        <div className="details-grid">
                            {detailItems.map((item, index) => (
                                <div key={index} className="detail-item">
                                    <div className="item-icon">{item.icon}</div>
                                    <div className="item-info">
                                        <label>{item.label}</label>
                                        <span>{item.value}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="status-card">
                        <div className="card-header">
                            <ShieldIcon size={18} />
                            <h3>Verification Level</h3>
                        </div>
                        <div className="status-badge active">
                            <span className="pulse-dot"></span>
                            Verified Elite Member
                        </div>
                    </div>

                    <div className="quick-stats-card no-shadow">
                        <div className="card-header">
                            <InfoIcon size={18} />
                            <h3>Institutional Metrics</h3>
                        </div>
                        <div className="stat-row">
                            <label>Member Since</label>
                            <span>April 2026</span>
                        </div>
                        <div className="stat-row">
                            <label>Current Status</label>
                            <span>{user?.role === 'STUDENT' ? 'Undergraduate' : user?.role === 'STAFF' ? 'Academic Staff' : 'Guest'}</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Member Activity Dashboard (Primary View) */}
                <div className="profile-right-column">
                    <div className="bookings-card primary-view-card">
                        <div className="card-header">
                            <CalendarIcon size={20} />
                            <h3>Member Bookings Management</h3>
                        </div>
                        
                        <div className="bookings-list dashboard-view">
                            {bookingsLoading ? (
                                <div className="bookings-loading">Loading bookings...</div>
                            ) : myBookings.length === 0 ? (
                                <div className="bookings-empty">
                                    <BookingIcon size={40} />
                                    <p>No bookings found. Start by making a booking.</p>
                                </div>
                            ) : (
                                myBookings.slice(0, 5).map((booking) => {
                                    const start = new Date(booking.startTime);
                                    const end = new Date(booking.endTime);
                                    const dateStr = start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
                                    const timeStr = `${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
                                    const statusClass = booking.status === 'APPROVED' ? 'confirmed' : booking.status === 'PENDING' ? 'pending' : booking.status === 'REJECTED' ? 'rejected' : 'cancelled';
                                    const statusLabel = booking.status === 'APPROVED' ? 'Confirmed Access' : booking.status === 'PENDING' ? 'Pending Review' : booking.status === 'REJECTED' ? 'Rejected' : 'Cancelled';

                                    return (
                                        <div key={booking.id} className="booking-item widescreen" onClick={() => navigate('/booking', { state: { tab: 'my', bookingId: booking.id } })} style={{ cursor: 'pointer' }}>
                                            <div className="booking-icon-shield">
                                                <BookingIcon size={24} />
                                            </div>
                                            <div className="booking-details-expanded">
                                                <div className="booking-main-info">
                                                    <h4>{booking.resourceName}</h4>
                                                    <p><CalendarIcon size={14} /> {dateStr} {booking.resourceLocation ? `• Venue: ${booking.resourceLocation}` : ''}</p>
                                                </div>
                                                <div className="booking-side-info">
                                                    <span className={`booking-status-tag ${statusClass}`}>{statusLabel}</span>
                                                    <p className="booking-window">{timeStr}</p>
                                                </div>
                                            </div>
                                            <ArrowRightIcon size={20} className="booking-arrow" />
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <div className="bookings-footer-expanded">
                            <button className="btn-dashboard-action" onClick={() => navigate('/booking')}>
                                Enterprise Booking Command Center <ArrowRightIcon size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <ProfileUpdateModal 
                isOpen={isUpdateModalOpen}
                onClose={() => setIsUpdateModalOpen(false)}
                user={user}
                onUpdateSync={updateUserSync}
            />
        </div>
    );
};

export default ProfilePage;
