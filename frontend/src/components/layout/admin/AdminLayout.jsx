import React, { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminNavbar from './AdminNavbar';
import { useLocation } from 'react-router-dom';
import './AdminLayout.css';

const HIDE_SEARCH_PATHS = ['/admin/bookings', '/admin/tickets', '/admin/technicians', '/admin/analytics'];

const AdminLayout = ({ children, pageTitle }) => {
    const [isCollapsed, setIsCollapsed] = useState(() => {
        const saved = localStorage.getItem('adminSidebarCollapsed');
        return saved === 'true';
    });
    const location = useLocation();
    const hideSearch = HIDE_SEARCH_PATHS.includes(location.pathname);

    const handleToggleCollapse = (val) => {
        setIsCollapsed(val);
        localStorage.setItem('adminSidebarCollapsed', val);
    };

    return (
        <div className={`admin-layout ${isCollapsed ? 'collapsed' : ''}`}>
            <AdminSidebar isCollapsed={isCollapsed} setIsCollapsed={handleToggleCollapse} />
            <div className="admin-main-wrapper">
                <main className="admin-content-area">
                    <AdminNavbar pageTitle={pageTitle} hideSearch={hideSearch} />
                    <div className="admin-main-card">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
