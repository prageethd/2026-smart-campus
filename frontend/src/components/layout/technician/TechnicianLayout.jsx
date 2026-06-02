import React, { useState } from 'react';
import TechnicianSidebar from './TechnicianSidebar';
import TechnicianNavbar from './TechnicianNavbar';
import './TechnicianLayout.css';

const TechnicianLayout = ({ children, pageTitle }) => {
    const [isCollapsed, setIsCollapsed] = useState(() => {
        return localStorage.getItem('techSidebarCollapsed') === 'true';
    });

    const handleToggle = (val) => {
        setIsCollapsed(val);
        localStorage.setItem('techSidebarCollapsed', val);
    };

    return (
        <div className={`tech-layout ${isCollapsed ? 'collapsed' : ''}`}>
            <TechnicianSidebar isCollapsed={isCollapsed} setIsCollapsed={handleToggle} />
            <div className="tech-main-wrapper">
                <main className="tech-content-area">
                    <TechnicianNavbar pageTitle={pageTitle} />
                    <div className="tech-main-card">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default TechnicianLayout;
