import React from 'react';
import './NotificationModal.css';
import { 
    XIcon, 
    BellIcon, 
    CheckCircleIcon, 
    TrashIcon, 
    ZapIcon, 
    BookingIcon, 
    InfoIcon 
} from '../../components/common/SystemIcons';
import { useNotifications } from '../../context/NotificationContext';

const NotificationModal = ({ isOpen, onClose }) => {
    const { 
        notifications, 
        markAsRead, 
        markAllAsRead, 
        clearAll 
    } = useNotifications();

    if (!isOpen) return null;

    const getIcon = (type) => {
        switch (type) {
            case "SUCCESS": return <BookingIcon size={24} className="modal-notif-icon success" />;
            case "WARNING": return <ZapIcon size={24} className="modal-notif-icon alert" />;
            default: return <InfoIcon size={24} className="modal-notif-icon info" />;
        }
    };

    const formatFullDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="notif-modal-overlay" onClick={onClose}>
            <div className="notif-modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="notif-modal-header">
                    <div className="title-section">
                        <BellIcon size={24} />
                        <h2>System Notifications Registry</h2>
                    </div>
                    <div className="header-actions">
                        <button className="btn-modal-action" onClick={markAllAsRead} title="Mark All as Read">
                            <CheckCircleIcon size={18} /> Mark All Read
                        </button>
                        <button className="btn-modal-action danger" onClick={clearAll} title="Clear All History">
                            <TrashIcon size={18} /> Clear Registry
                        </button>
                        <button className="btn-close-modal" onClick={onClose}>
                            <XIcon size={20} />
                        </button>
                    </div>
                </div>

                <div className="notif-modal-content">
                    {notifications.length > 0 ? (
                        <div className="notif-grid">
                            {notifications.map(n => (
                                <div 
                                    key={n.id} 
                                    className={`notif-card ${!n.isRead ? 'unread' : ''}`}
                                    onClick={() => !n.isRead && markAsRead(n.id)}
                                >
                                    <div className="card-icon">
                                        {getIcon(n.type)}
                                    </div>
                                    <div className="card-body">
                                        <div className="card-meta">
                                            <span className="notif-type-tag">{n.type}</span>
                                            <span className="notif-date">{formatFullDate(n.createdAt)}</span>
                                        </div>
                                        <h3 className="notif-title">{n.title}</h3>
                                        <p className="notif-msg">{n.message}</p>
                                    </div>
                                    {!n.isRead && <div className="unread-indicator"></div>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="modal-empty-state">
                            <BellIcon size={64} className="empty-icon" />
                            <h3>No Notifications Found</h3>
                            <p>Your audit trail is currently clear. Any future system alerts or activity logs will appear here.</p>
                        </div>
                    )}
                </div>

                <div className="notif-modal-footer">
                    <p>Displaying {notifications.length} professional logs from your active session.</p>
                    <button className="btn-close-footer" onClick={onClose}>Close Registry</button>
                </div>
            </div>
        </div>
    );
};

export default NotificationModal;
