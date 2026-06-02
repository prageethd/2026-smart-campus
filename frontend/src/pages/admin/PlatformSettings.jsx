import React, { useState } from 'react';
import { 
    Settings, 
    ShieldCheck, 
    Activity, 
    Globe, 
    Lock, 
    Bell,
    Save,
    RefreshCw
} from 'lucide-react';
import AdminManagement from './AdminManagement';
import SystemLogs from './SystemLogs';
import './AdminShared.css';
import './PlatformSettings.css';

const GeneralSettingsView = () => {
    return (
        <div className="settings-view-container">
            <div className="settings-grid">
                <div className="settings-card glass-card">
                    <div className="card-header">
                        <div className="header-icon"><Globe size={20} /></div>
                        <h3>Platform Identity</h3>
                    </div>
                    <div className="settings-form">
                        <div className="form-group">
                            <label>System Name</label>
                            <input type="text" defaultValue="Smart Campus Operations Hub (SCOH)" />
                        </div>
                        <div className="form-group">
                            <label>Organization URL</label>
                            <input type="text" defaultValue="scoh.university.edu" />
                        </div>
                    </div>
                </div>

                <div className="settings-card glass-card">
                    <div className="card-header">
                        <div className="header-icon"><Lock size={20} /></div>
                        <h3>Security & Access</h3>
                    </div>
                    <div className="settings-form">
                        <div className="form-group toggle-group">
                            <div className="toggle-label">
                                <strong>Maintenance Mode</strong>
                                <p>Restrict platform access to Super Admins only.</p>
                            </div>
                            <label className="switch">
                                <input type="checkbox" />
                                <span className="slider"></span>
                            </label>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Session Timeout (min)</label>
                                <input type="number" defaultValue={60} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="settings-card glass-card">
                    <div className="card-header">
                        <div className="header-icon"><Bell size={20} /></div>
                        <h3>System Communication</h3>
                    </div>
                    <div className="settings-form">
                        <div className="form-group toggle-group">
                            <div className="toggle-label">
                                <strong>Global Notifications</strong>
                                <p>Enable real-time operational alerts for all admins.</p>
                            </div>
                            <label className="switch">
                                <input type="checkbox" defaultChecked />
                                <span className="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="settings-footer">
                <button className="btn-secondary-elite">
                    <RefreshCw size={18} />
                    <span>Revert Changes</span>
                </button>
                <button className="btn-primary-elite">
                    <Save size={18} />
                    <span>Synchronize Platform</span>
                </button>
            </footer>
        </div>
    );
};

const PlatformSettings = () => {
    const [activeTab, setActiveTab] = useState('settings');

    const tabs = [
        { id: 'settings', label: 'General Configuration', icon: Settings },
        { id: 'management', label: 'Administrative Registry', icon: ShieldCheck },
        { id: 'logs', label: 'System Audit Logs', icon: Activity }
    ];

    return (
        <div className="admin-dashboard-view">
            <div className="admin-hero-section">
                <div className="admin-welcome-text">
                    <h1>Platform <span>Governance Hub</span></h1>
                    <p>Centralized command for system synchronization, delegatory management, and auditing.</p>
                </div>
            </div>

            <div className="hub-navigation-tabs">
                {tabs.map((tab) => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`hub-tab-item ${activeTab === tab.id ? 'active' : ''}`}
                    >
                        <tab.icon size={18} />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            <div className="hub-content-area">
                {activeTab === 'settings' && <GeneralSettingsView />}
                {activeTab === 'management' && <AdminManagement isEmbedded={true} />}
                {activeTab === 'logs' && <SystemLogs isEmbedded={true} />}
            </div>
        </div>
    );
};

export default PlatformSettings;
