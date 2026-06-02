import React, { useEffect, useRef } from 'react';
import './NotificationDropdown.css';
import { 
    NotificationsIcon, 
    CheckIcon, 
    ZapIcon, 
    BookingIcon, 
    InfoIcon,
    ArrowRightIcon,
    DeleteIcon
} from '../../components/common/SystemIcons';
import { useNotifications } from '../../context/NotificationContext';

const NotificationDropdown = ({ isOpen, onClose, onViewAll }) => {
    const dropdownRef = useRef(null);
    const { 
        notifications, 
        unreadCount, 
        markAsRead, 
        markAllAsRead, 
        clearAll 
    } = useNotifications();

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isOpen && dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const getIcon = (type) => {
        switch (type) {
            case "SUCCESS": return <BookingIcon className="notif-icon success" />;
            case "WARNING": return <ZapIcon className="notif-icon alert" />;
            default: return <InfoIcon className="notif-icon info" />;
        }
    };

    const formatTimestamp = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <div 
            className="notif-dropdown-wrapper" 
            ref={dropdownRef}
            onClick={(e) => e.stopPropagation()}
        >
            <div className="notif-dropdown-header">
                <div className="header-title">
                    <h3>Notifications</h3>
                    {unreadCount > 0 && <span className="unread-badge">{unreadCount} New</span>}
                </div>
                <div className="header-actions">
                    <button className="btn-notif-action" onClick={markAllAsRead} title="Mark all as read">
                        <CheckIcon size={16} />
                    </button>
                    <button className="btn-notif-action clear" onClick={clearAll} title="Clear all notifications">
                        <DeleteIcon size={16} />
                    </button>
                </div>
            </div>

            <div className="notif-list-container">
                {notifications.length > 0 ? (
                    <div className="notif-list">
                        {notifications.map(n => (
                            <div 
                                key={n.id} 
                                className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                                onClick={() => !n.isRead && markAsRead(n.id)}
                            >
                                <div className="notif-icon-col">
                                    {getIcon(n.type)}
                                </div>
                                <div className="notif-content-col">
                                    <div className="notif-header">
                                        <span className="notif-title">{n.title}</span>
                                        <span className="notif-time">{formatTimestamp(n.createdAt)}</span>
                                    </div>
                                    <p className="notif-message">{n.message}</p>
                                </div>
                                <button 
                                    className="btn-remove-notif" 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // Optional: Add single delete if needed
                                    }} 
                                    title="Remove"
                                >
                                    <DeleteIcon size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="notif-empty-state">
                        <NotificationsIcon size={48} className="empty-icon" />
                        <p>No new alerts at this time.</p>
                    </div>
                )}
            </div>

            <div className="notif-dropdown-footer">
                <button 
                    className="btn-view-all" 
                    onClick={() => {
                        onViewAll?.();
                        onClose();
                    }}
                >
                    View All Activity <ArrowRightIcon size={14} />
                </button>
            </div>
        </div>
    );
};

export default NotificationDropdown;
