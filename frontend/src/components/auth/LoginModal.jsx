import React, { useState } from 'react';
import { 
    ArrowRightIcon, 
    ShieldIcon, 
    ZapIcon,
    HomeIcon,
    UserIcon,
    KeyIcon,
    EyeIcon,
    EyeOffIcon,
    ShieldCheckIcon,
    SettingsIcon,
    ActivityIcon,
    UsersIcon
} from '../common/SystemIcons';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './LoginModal.css';
import loginHero from '../../assets/registration-hero.png';

const GoogleIcon = () => (
    <svg className="google-icon" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);

const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('campus'); // campus, tech, admin
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        adminId: '',
        technicianId: '',
        role: 'ADMIN' // Default for Admin tab
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localError, setLocalError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    // Safety Check: If already authenticated or modal closed, don't render internal logic
    if (!isOpen || isAuthenticated) return null;

    const handleChange = (e) => {
        setLocalError(null);
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleGoogleLogin = (e) => {
        // Ensure intent is saved before browser navigates away
        sessionStorage.setItem('login_section_intent', activeTab);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError(null);
        setIsSubmitting(true);

        try {
            // Save intent for manual login as well to be processed by LandingGuard
            sessionStorage.setItem('login_section_intent', activeTab);

            const payload = {
                password: formData.password
            };

            if (activeTab === 'admin') {
                payload.adminId = formData.adminId;
            } else {
                payload.email = formData.email;
            }

            const response = await api.post('/auth/login', payload);
            const { token, user } = response.data;
            
            login(token, user, rememberMe);
            onClose();

            // All successful logins (Manual and Google) now land at the root (/)
            // This forces every session through the LandingRedirectGuard for security intent verification
            navigate('/', { replace: true });

        } catch (error) {
            console.error("Login Authentication Failure:", error);
            const errorData = error.response?.data;
            let msg = 'Login failed. Please check your credentials.';
            
            if (typeof errorData === 'object' && errorData !== null) {
                // Safely extract the most descriptive error part
                const mainMsg = errorData.message || errorData.error || 'System Gateway Failure';
                const details = errorData.details ? `: ${errorData.details}` : '';
                msg = `${mainMsg}${details}`;
            } else if (typeof errorData === 'string' && errorData.trim() !== '') {
                msg = errorData;
            } else if (error.message) {
                msg = error.message;
            }
            
            setLocalError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-modal-overlay">
            <div className="login-modal-container">
                <button className="modal-close-btn" onClick={onClose} aria-label="Return Home">
                    <HomeIcon size={20} />
                </button>

                {/* Left Side: Visual/Hero */}
                <div className="modal-visual">
                    <img src={loginHero} alt="Campus Tech" className="modal-visual-image" />
                    <div className="modal-visual-content">
                        {activeTab === 'campus' && <ZapIcon size={48} className="visual-icon" />}
                        {activeTab === 'tech' && <ActivityIcon size={48} className="visual-icon" />}
                        {activeTab === 'admin' && <ShieldCheckIcon size={48} className="visual-icon" />}
                        
                        <h2>
                            {activeTab === 'campus' && <>Access <span>Campus Services</span></>}
                            {activeTab === 'tech' && <>Technician <span>Operations Node</span></>}
                            {activeTab === 'admin' && <>Admin <span>Control Center</span></>}
                        </h2>
                        <p>
                            {activeTab === 'campus' && 'Log in to manage bookings, track academic progress, and monitor campus resources.'}
                            {activeTab === 'tech' && 'Access maintenance logs, resolve tickets, and manage facility infrastructure.'}
                            {activeTab === 'admin' && 'Enterprise-level system management, user audits, and security configuration.'}
                        </p>
                    </div>
                </div>

                {/* Right Side: Form Area */}
                <div className="modal-form-area">
                    {/* Tab Switcher */}
                    <div className="login-tabs">
                        <button 
                            className={`login-tab ${activeTab === 'campus' ? 'active' : ''}`}
                            onClick={() => setActiveTab('campus')}
                        >
                            <UsersIcon size={18} /> Campus
                        </button>
                        <button 
                            className={`login-tab ${activeTab === 'tech' ? 'active' : ''}`}
                            onClick={() => setActiveTab('tech')}
                        >
                            <SettingsIcon size={18} /> Tech
                        </button>
                        <button 
                            className={`login-tab ${activeTab === 'admin' ? 'active' : ''}`}
                            onClick={() => setActiveTab('admin')}
                        >
                            <ShieldIcon size={18} /> Admin
                        </button>
                    </div>

                    <header className="process-header">
                        <h1>
                            {activeTab === 'campus' && 'Member Login'}
                            {activeTab === 'tech' && 'Technician Login'}
                            {activeTab === 'admin' && 'System Admin Login'}
                        </h1>
                        <p>Enter your professional credentials to authenticate.</p>
                    </header>

                    <form onSubmit={handleSubmit} className="login-actual-form">
                        {localError && (
                            <div className="form-error-alert">
                                ⚠️ {localError}
                            </div>
                        )}

                        <div className="modal-form-grid">
                            {/* Role Select for Admin */}
                            {activeTab === 'admin' && (
                                <div className="modal-form-group modal-full-width">
                                    <label className="form-label">Administrative Role</label>
                                    <select 
                                        name="role" 
                                        className="form-input form-select"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="ADMIN">System Admin</option>
                                        <option value="SUPER_ADMIN">Super Administrator</option>
                                    </select>
                                </div>
                            )}

                            {activeTab !== 'admin' && (
                                <div className="modal-form-group modal-full-width">
                                    <label className="form-label">Email Address</label>
                                    <input 
                                        type="email" 
                                        name="email" 
                                        className="form-input" 
                                        placeholder="user@university.com" 
                                        value={formData.email} 
                                        onChange={handleChange} 
                                        required 
                                    />
                                </div>
                            )}

                            {/* Admin ID Field */}
                            {activeTab === 'admin' && (
                                <div className="modal-form-group modal-full-width">
                                    <label className="form-label">Admin Security ID</label>
                                    <input 
                                        type="text" 
                                        name="adminId" 
                                        className="form-input" 
                                        placeholder="ADM2026-XXX" 
                                        value={formData.adminId} 
                                        onChange={handleChange} 
                                        required 
                                    />
                                </div>
                            )}

                            {/* Tech ID Field */}
                            {activeTab === 'tech' && (
                                <div className="modal-form-group modal-full-width">
                                    <label className="form-label">Technician Node ID</label>
                                    <input 
                                        type="text" 
                                        name="technicianId" 
                                        className="form-input" 
                                        placeholder="TEC2026-XXX" 
                                        value={formData.technicianId} 
                                        onChange={handleChange} 
                                        required 
                                    />
                                </div>
                            )}

                            {/* Password Field */}
                            <div className="modal-form-group modal-full-width">
                                <label className="form-label">Identity Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        name="password" 
                                        className="form-input" 
                                        placeholder="••••••••" 
                                        value={formData.password} 
                                        onChange={handleChange} 
                                        required 
                                        style={{ paddingRight: '45px' }}
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="password-toggle-btn"
                                    >
                                        {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="form-options-row" style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: '20px',
                            fontSize: '0.85rem',
                            color: '#64748b'
                        }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input 
                                    type="checkbox" 
                                    checked={rememberMe} 
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    style={{ width: '16px', height: '16px', accentColor: '#6366f1' }}
                                />
                                Stay Connected
                            </label>
                            {activeTab === 'campus' && (
                                <button type="button" className="btn-text-elite" style={{ fontSize: '0.85rem' }}>
                                    Identity Recovery?
                                </button>
                            )}
                        </div>

                        <div className="form-action-area">
                            <button type="submit" className="login-submit-btn" disabled={isSubmitting}>
                                {isSubmitting ? 'Authenticating Access...' : 'Establish Connection'} <ArrowRightIcon size={18} />
                            </button>
                            
                            <div className="modal-divider">or secure log-in with</div>
                            <a 
                                href="http://localhost:8081/oauth2/authorization/google" 
                                className="google-login-btn"
                                onClick={handleGoogleLogin}
                            >
                                <GoogleIcon /> Login with Google
                            </a>
                            
                            {activeTab === 'campus' && (
                                <p className="switch-auth-text">
                                    New to SCOH Elite? <button type="button" onClick={onSwitchToRegister}>Join Academic Hub</button>
                                </p>
                            )}
                            
                            {(activeTab === 'admin' || activeTab === 'tech') && (
                                <p className="admin-help-text">
                                    Difficulty accessing your node? Contact system ops at <span>ops@scoh.elite</span>
                                </p>
                            )}
                        </div>

                        <div className="security-badge">
                            <ShieldIcon size={16} /> Encrypted ELITE Protocol Active
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginModal;
