import React from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSlider from '../../components/home/HeroSlider';
import { 
    BookingIcon, 
    ShieldIcon, 
    GlobeIcon, 
    ServerIcon, 
    SystemIcon 
} from '../../components/common/SystemIcons';
import { useAuth } from '../../context/AuthContext';
import './HomePage.css';

const HomePage = () => {
    const navigate = useNavigate();
    const { setIsRegisterOpen, isAuthenticated } = useAuth();

    return (
        <div className="home-page">
            {/* Full-Page Hero Slider */}
            <HeroSlider />

            {/* Features Section */}
            <section className="features-section">
                <div className="section-container">
                    <div className="section-header">
                        <h2>Precision Management Tools</h2>
                    </div>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <BookingIcon size={24} />
                            </div>
                            <h3>Resource Booking</h3>
                            <p>Reserve facilities and equipment with our intelligent scheduling engine.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <GlobeIcon size={24} />
                            </div>
                            <h3>Campus Operations</h3>
                            <p>Unified dashboard for cross-departmental tasks and university-wide visibility.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <ShieldIcon size={24} />
                            </div>
                            <h3>Elite Security</h3>
                            <p>State-of-the-art authentication and audit logging for mission-critical data.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section style={{ padding: '100px 24px', textAlign: 'center' }}>
                <div className="section-container">
                    <div className="pulse-interactive-card" onClick={() => isAuthenticated ? navigate('/system') : setIsRegisterOpen(true)} style={{ 
                        background: '#0f172a', 
                        borderRadius: '32px', 
                        padding: '80px 40px',
                        color: 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '24px',
                        cursor: 'pointer',
                        transition: 'transform 0.3s ease'
                    }}>
                        <ServerIcon size={48} color="#6366f1" />
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '0' }}>Real-time System Integrity</h2>
                        <p style={{ color: '#94a3b8', maxWidth: '600px', fontSize: '1.1rem' }}>
                            Our infrastructure is monitored 24/7. {isAuthenticated ? 'Access the system pulse to verify database connectivity and elite server uptime in real-time.' : 'Join the Elite network to access the link pulse verify database connectivity and server uptime.'}
                        </p>
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            background: 'rgba(255,255,255,0.05)',
                            padding: '12px 24px',
                            borderRadius: '50px',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                             <div style={{ 
                                width: '10px', 
                                height: '10px', 
                                borderRadius: '50%', 
                                background: '#10b981',
                                boxShadow: '0 0 10px #10b981'
                            }}></div>
                            <span style={{ fontWeight: '600' }}>
                                Core Services: Online {isAuthenticated ? '(Enter System Pulse)' : '(Click to Join)'}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
