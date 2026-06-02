import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ZapIcon, UserIcon, ShieldCheckIcon } from '../common/SystemIcons';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './HeroSlider.css';

// Import assets
import hero1 from '../../assets/campus-hero.png';
import hero2 from '../../assets/campus-tech-lab.png';
import hero3 from '../../assets/campus-night.png';

const slides = [
    {
        id: 1,
        title: <>Empowering <span>Smart Campus</span> Operations.</>,
        description: 'The ultimate high-performance hub for university resource management, real-time status monitoring, and seamless operation workflows.',
        image: hero1,
        badge: 'System Version 4.0.5'
    },
    {
        id: 2,
        title: <>Advanced <span>Digital Infrastructure</span> Hub.</>,
        description: 'Leverage mission-critical laboratory resources and high-performance computing power to drive campus-wide innovation.',
        image: hero2,
        badge: 'Innovation Node'
    },
    {
        id: 3,
        title: <>Seamless <span>Night-Cycle</span> Automation.</>,
        description: 'Automated campus facilities and security services operating 24/7 to ensure maximum safety and resource availability.',
        image: hero3,
        badge: '24/7 Operations'
    }
];

const HeroSlider = () => {
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);
    const { setIsLoginOpen, setIsRegisterOpen, isAuthenticated, user } = useAuth();
    
    const isAdmin = isAuthenticated && ['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin'].includes(user?.role);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const goToSlide = (index) => {
        setCurrentSlide(index);
    };

    return (
        <section className="hero-slider">
            {slides.map((slide, index) => (
                <div 
                    key={slide.id} 
                    className={`slide ${index === currentSlide ? 'active' : ''}`}
                >
                    <img src={slide.image} alt={slide.badge} className="slide-image" />
                    <div className="slide-overlay"></div>
                    
                    <div className="slide-content">
                        <div className="badge-new">
                            <ZapIcon size={14} fill="currentColor" />
                            <span>{slide.badge} is now live</span>
                        </div>
                        <h1 className="slide-title">{slide.title}</h1>
                        <p className="slide-description">{slide.description}</p>
                        
                        <div className="hero-actions">
                            {isAuthenticated ? (
                                isAdmin ? (
                                    <button onClick={() => navigate('/admin/dashboard')} className="btn-hero-primary" style={{ cursor: 'pointer', border: 'none', background: '#6366f1' }}>
                                        Enter Administrative Command Center <ShieldCheckIcon size={20} />
                                    </button>
                                ) : (
                                    <button onClick={() => navigate('/catalogue')} className="btn-hero-primary" style={{ cursor: 'pointer', border: 'none', background: '#6366f1' }}>
                                        Explore Nexus Hub <ArrowRightIcon size={20} />
                                    </button>
                                )
                            ) : (
                                <>
                                    <button onClick={() => setIsRegisterOpen(true)} className="btn-hero-primary" style={{ cursor: 'pointer', border: 'none' }}>
                                        Get Started <ArrowRightIcon size={20} />
                                    </button>
                                    <button onClick={() => setIsLoginOpen(true)} className="btn-hero-login" style={{ cursor: 'pointer', border: 'none' }}>
                                        <UserIcon size={18} /> Login
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ))}

            <div className="slider-controls">
                {slides.map((_, index) => (
                    <button 
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`slider-dot ${index === currentSlide ? 'active' : ''}`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};

export default HeroSlider;
