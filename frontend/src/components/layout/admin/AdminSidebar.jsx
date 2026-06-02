import React from 'react';
import { 
    LayoutDashboardIcon, 
    UsersIcon, 
    SettingsIcon, 
    ShieldCheckIcon, 
    ActivityIcon,
    HomeIcon,
    LogOutIcon,
    BuildingIcon,
    SidebarCloseIcon,
    SidebarOpenIcon,
    CalendarIcon,
    TicketIcon,
    BriefcaseIcon,
    ZapIcon
} from '../../common/SystemIcons';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import './AdminLayout.css';

const AdminSidebar = ({ isCollapsed, setIsCollapsed }) => {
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
                { name: 'Dashboard', icon: LayoutDashboardIcon, path: '/admin/dashboard' },
            ]
        },
        {
            title: 'MANAGEMENT',
            items: [
                { name: 'User Management', icon: UsersIcon, path: '/admin/users' },
                { name: 'Faculty Control', icon: BuildingIcon, path: '/admin/faculties' },
                { name: 'Facility Utilization', icon: CalendarIcon, path: '/admin/bookings' },
                { name: 'Incident Nexus', icon: TicketIcon, path: '/admin/tickets' },
                { name: 'Expert Registry', icon: BriefcaseIcon, path: '/admin/technicians' },
            ]
        },
        {
            title: 'SYSTEM',
            items: [
                { name: 'Usage Analytics', icon: ZapIcon, path: '/admin/analytics' },
                { name: 'Platform Settings', icon: SettingsIcon, path: '/admin/settings' },
            ]
        }
    ];

    return (
        <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-toggle-wrapper">
                <button 
                    className="sidebar-toggle-main" 
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                    {isCollapsed ? <SidebarOpenIcon size={20} /> : <SidebarCloseIcon size={20} />}
                </button>
            </div>

            <div className="sidebar-header">
                <div className="sidebar-brand">
                    <ShieldCheckIcon size={28} className="brand-icon" />
                    {!isCollapsed && <span>SCOH <span>ADMIN</span></span>}
                </div>
            </div>
            
            <nav className="sidebar-nav">
                {navSections.map((section) => (
                    <div key={section.title} className="nav-section">
                        {!isCollapsed && <h3 className="section-title">{section.title}</h3>}
                        <div className="section-items">
                            {section.items.map((item) => (
                                <button 
                                    key={item.name}
                                    onClick={() => navigate(item.path)}
                                    className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                                    title={isCollapsed ? item.name : ""}
                                >
                                    <item.icon size={20} />
                                    {!isCollapsed && <span>{item.name}</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button 
                    onClick={() => navigate('/')} 
                    className="nav-item secondary"
                    title={isCollapsed ? "Exit to Site" : ""}
                >
                    <HomeIcon size={20} />
                    {!isCollapsed && <span>Exit to Site</span>}
                </button>
                <button 
                    onClick={handleLogout} 
                    className="nav-item logout"
                    title={isCollapsed ? "Secure Logout" : ""}
                >
                    <LogOutIcon size={20} />
                    {!isCollapsed && <span>Secure Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
