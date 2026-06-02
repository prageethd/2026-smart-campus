import api from './api';

const NOTIFICATION_BASE_URL = '/notifications';

export const notificationService = {
    /**
     * Fetch all notifications for a user
     */
    getNotifications: async (userId) => {
        const response = await api.get(`${NOTIFICATION_BASE_URL}/user/${userId}`);
        return response.data;
    },

    /**
     * Mark a single notification as read
     */
    markAsRead: async (id) => {
        await api.patch(`${NOTIFICATION_BASE_URL}/${id}/read`);
    },

    /**
     * Mark all notifications as read for a user
     */
    markAllAsRead: async (userId) => {
        await api.patch(`${NOTIFICATION_BASE_URL}/user/${userId}/read-all`);
    },

    /**
     * Clear all notifications for a user
     */
    clearAll: async (userId) => {
        await api.delete(`${NOTIFICATION_BASE_URL}/user/${userId}`);
    },

    /**
     * Create an SSE connection for real-time notifications
     */
    subscribeToNotifications: (userId, onNotification) => {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';
        const eventSource = new EventSource(`${baseUrl}${NOTIFICATION_BASE_URL}/stream/${userId}`);

        eventSource.addEventListener('notification', (event) => {
            const notification = JSON.parse(event.data);
            onNotification(notification);
        });

        eventSource.onerror = (error) => {
            console.error('SSE Error:', error);
            eventSource.close();
        };

        return eventSource;
    }
};

export default notificationService;
