import React, { useState, useEffect } from 'react';
import { 
    ActivityIcon, 
    ShieldCheckIcon, 
    ClockIcon,
    ServerIcon,
    SearchIcon,
    FilterIcon as Filter
} from '../../components/common/SystemIcons';
import './AdminShared.css';
import './AdminManagement.css';

const SystemLogs = ({ isEmbedded = false }) => {
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState('admin'); // 'admin' or 'user'

    useEffect(() => {
        fetchLogs();
    }, [activeSubTab]);

    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            const endpoint = activeSubTab === 'admin' 
                ? 'http://localhost:8081/api/platform/audit/admin-logins' 
                : 'http://localhost:8081/api/platform/audit/user-logins';
            
            const response = await fetch(endpoint);
            const data = await response.json();
            
            // Map backend logs to a unified UI display format
            const formattedLogs = data.map(log => {
                const dt = new Date(log.timestamp);
                
                if (activeSubTab === 'admin') {
                    return {
                        id: log.id,
                        time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                        date: dt.toISOString().split('T')[0],
                        type: 'Security',
                        message: `Administrative authorization verified: ${log.status}`,
                        status: log.status,
                        actor: log.adminEmail.split('@')[0],
                        role: 'Administrator',
                        platform: log.loginMethod || 'Nexus Gateway'
                    };
                } else {
                    return {
                        id: log.id,
                        time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                        date: dt.toISOString().split('T')[0],
                        type: 'Access',
                        message: `User authentication: ${log.loginType}`,
                        status: log.status,
                        actor: log.email.split('@')[0],
                        role: 'Personnel',
                        platform: log.ipAddress || 'External IP'
                    };
                }
            });
            
            setLogs(formattedLogs);
            setIsLoading(false);
        } catch (error) {
            console.error('Audit failure: Could not retrieve logs:', error);
            setIsLoading(false);
        }
    };

    return (
        <div className="admin-dashboard-view">
            {!isEmbedded && (
                <div className="admin-hero-section">
                    <div className="admin-welcome-text">
                        <h1>System <span>Audit Logs</span></h1>
                        <p>Comprehensive trace of administrative operations and system-level events for governance verification.</p>
                    </div>
                    
                    {/* Sub-Tab Switcher */}
                    <div className="admin-audit-switcher">
                        <button 
                            className={`audit-tab ${activeSubTab === 'admin' ? 'active' : ''}`}
                            onClick={() => setActiveSubTab('admin')}
                        >
                            <ShieldCheckIcon size={16} /> Elite Administrative Console
                        </button>
                        <button 
                            className={`audit-tab ${activeSubTab === 'user' ? 'active' : ''}`}
                            onClick={() => setActiveSubTab('user')}
                        >
                            <ActivityIcon size={16} /> Human Resources Activity
                        </button>
                    </div>

                    <div className="filter-group">
                        <div className="search-pill">
                            <SearchIcon size={16} />
                            <input type="text" placeholder="Search logs..." />
                        </div>
                        <button className="btn-icon-alt"><Filter size={18} /></button>
                    </div>
                </div>
            )}

            <div className="admin-main-card" style={{ padding: '0', overflow: 'hidden', border: 'none' }}>
                <div className="table-responsive-wrapper">
                    <table className="elite-admin-table log-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>{activeSubTab === 'admin' ? 'Security Layer' : 'Access Node'}</th>
                                <th>Trace Description</th>
                                <th>Outcome</th>
                                <th>Actor & Context</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                        <div className="loading-sync">
                                            <ActivityIcon className="pulse-icon" size={24} />
                                            <p>Synchronizing Audit Trail...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                                        <div className="empty-registry">
                                            <ShieldCheckIcon size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                                            <h3>Stream Inactive</h3>
                                            <p>No activity detected in the {activeSubTab === 'admin' ? 'Administrative' : 'Human Resources'} stream yet.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <div className="timestamp-cell">
                                                <span className="log-time">{log.time}</span>
                                                <span className="log-date">{log.date}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={`type-tag ${log.type.toLowerCase()}`}>
                                                {log.type === 'Security' && <ShieldCheckIcon size={12} />}
                                                {log.type === 'System' && <ServerIcon size={12} />}
                                                {log.type === 'Access' && <ActivityIcon size={12} />}
                                                <span>{log.type}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="log-message">{log.message}</span>
                                        </td>
                                        <td>
                                            <span className={`outcome-chip ${log.status.toLowerCase()}`}>{log.status}</span>
                                        </td>
                                        <td>
                                            <div className="actor-info-cell">
                                                <span className="actor-name">{log.actor}</span>
                                                <div className="actor-context-wrapper">
                                                    <span className={`actor-role-badge ${log.role.toLowerCase().replace(' ', '-')}`}>{log.role}</span>
                                                    <span className="id-code">{log.platform}</span>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SystemLogs;
