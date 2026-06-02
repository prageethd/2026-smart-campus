import React from 'react';
import { BrandIcon, GlobeIcon, SystemIcon, InfoIcon } from '../common/SystemIcons';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-main">
                    <div className="footer-column">
                        <div className="footer-logo">
                            <BrandIcon size={24} color="#6366f1" />
                            <span>SCOH Elite</span>
                        </div>
                        <p className="footer-description">
                            Professional University Resource & Operations Management System. 
                            Built for high-performance campus environments.
                        </p>
                    </div>

                    <div className="footer-column">
                        <h4>Platform</h4>
                        <ul className="footer-links">
                            <li><a href="/">Dashboard</a></li>
                            <li><a href="/booking">Reservations</a></li>
                            <li><a href="/system">System Pulse</a></li>
                            <li><a href="/status">Health Check</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>Resources</h4>
                        <ul className="footer-links">
                            <li><a href="#">Documentation</a></li>
                            <li><a href="#">Support Hub</a></li>
                            <li><a href="#">API Reference</a></li>
                            <li><a href="#">Security</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>Contact</h4>
                        <ul className="footer-links">
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Use</a></li>
                            <li><a href="#">Accessibility</a></li>
                            <li><a href="#">Contact Us</a></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <div className="copyright">
                        © 2026 Smart Campus Operations Hub. All rights reserved.
                    </div>
                    <div className="footer-meta">
                        <span className="badge">v4.0.5</span>
                        <span className="badge">Stable Build</span>
                        <div style={{ display: 'flex', gap: '16px', marginLeft: '16px' }}>
                            <GlobeIcon size={18} cursor="pointer" />
                            <SystemIcon size={18} cursor="pointer" />
                            <InfoIcon size={18} cursor="pointer" />
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
