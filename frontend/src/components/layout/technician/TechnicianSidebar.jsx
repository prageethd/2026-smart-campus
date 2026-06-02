import React from 'react';
import {
    LayoutDashboardIcon, TicketIcon, UserIcon,
    HomeIcon, LogOutIcon, SidebarCloseIcon, SidebarOpenIcon,
    ActivityIcon, ClockIcon, CheckIcon
} from '../../common/SystemIcons';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import './TechnicianLayout.css';

const TechnicianSidebar = ({ isCollapsed, setIsCollapsed }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => { 
        logout(); 
        toast.success("Logged out successfully.");
        navigate('/'); 
    };

    const navSections = [
        {
            title: 'CORE',
            items: [
                { name: 'Dashboard',       icon: LayoutDashboardIcon, path: '/technician/dashboard' },
            ]
        },
        {
            title: 'TICKETS',
            items: [
                { name: 'All Tickets',     icon: TicketIcon,          path: '/technician/tickets' },
                { name: 'Assigned to Me',  icon: ActivityIcon,        path: '/technician/tickets/assigned' },
                { name: 'Resolved',        icon: CheckIcon,           path: '/technician/tickets/resolved' },
            ]
        },
        {
            title: 'ACCOUNT',
            items: [
                { name: 'My Profile',      icon: UserIcon,            path: '/technician/profile' },
            ]
        }
    ];

    return (
        <aside className={`tech-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="tech-sidebar-toggle-wrapper">
                <button
                    className="tech-sidebar-toggle"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? 'Expand' : 'Collapse'}
                >
                    {isCollapsed ? <SidebarOpenIcon size={20} /> : <SidebarCloseIcon size={20} />}
                </button>
            </div>

            <div className="tech-sidebar-header">
                <div className="tech-sidebar-brand">
                    <TicketIcon size={26} className="tech-brand-icon" />
                    {!isCollapsed && <span>SCOH <span>TECH</span></span>}
                </div>
            </div>

            <nav className="tech-sidebar-nav">
                {navSections.map(section => (
                    <div key={section.title} className="tech-nav-section">
                        {!isCollapsed && <h3 className="tech-section-title">{section.title}</h3>}
                        <div className="tech-section-items">
                            {section.items.map(item => (
                                <button
                                    key={item.name}
                                    onClick={() => navigate(item.path)}
                                    className={`tech-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                                    title={isCollapsed ? item.name : ''}
                                >
                                    <item.icon size={20} />
                                    {!isCollapsed && <span>{item.name}</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="tech-sidebar-footer">
                <button onClick={() => navigate('/')} className="tech-nav-item secondary" title={isCollapsed ? 'Exit to Site' : ''}>
                    <HomeIcon size={20} />
                    {!isCollapsed && <span>Exit to Site</span>}
                </button>
                <button onClick={handleLogout} className="tech-nav-item logout" title={isCollapsed ? 'Logout' : ''}>
                    <LogOutIcon size={20} />
                    {!isCollapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default TechnicianSidebar;
