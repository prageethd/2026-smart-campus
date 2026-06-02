import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

/**
 * LandingRedirectGuard
 * 
 * Automatically redirects authenticated professional users (Admin/Technician) 
 * to their respective dashboards if they land on the home or root path.
 * This ensures they always land in their "Command Center" even if the login
 * path drops them at the root.
 */
const LandingRedirectGuard = ({ children }) => {
    const { user, isAuthenticated, loading, logout, setIsLoginOpen } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Redirection logic for professional roles landing on public root
        const isRootPath = location.pathname === '/' || location.pathname === '/home';
        
        if (!loading && isAuthenticated && user && isRootPath) {
            const role = user.role?.toUpperCase() || "";
            const intent = sessionStorage.getItem('login_section_intent');
            sessionStorage.removeItem('login_section_intent'); // Consume intent immediately

            const isFreshLogin = sessionStorage.getItem('fresh_login') === 'true';
            sessionStorage.removeItem('fresh_login'); // Consume toast flag

            const isAdmin = role.includes('ADMIN');
            const isTech = role.includes('TECH') || role.includes('STAFF');
            const isMember = !isAdmin && !isTech;

            // 1. Handle Explicit Admin Intent
            if (intent === 'admin') {
                if (isAdmin) {
                    if (isFreshLogin) {
                        toast.success(`Command Center Authenticated: Welcome, ${user.firstName}!`, { icon: '🛡️', duration: 4000 });
                    }
                    navigate('/admin/dashboard', { replace: true });
                } else {
                    toast.error("Access Denied: Administrative credentials not found. Please ensure you select the correct login section.", { duration: 6000 });
                    logout();
                    setIsLoginOpen(true);
                    navigate('/', { replace: true });
                }
            } 
            // 2. Handle Explicit Tech Intent
            else if (intent === 'tech') {
                if (isTech) {
                    if (isFreshLogin) {
                        toast.success(`Node Access Granted: Welcome, ${user.firstName}!`, { icon: '⚙️', duration: 4000 });
                    }
                    navigate('/technician/dashboard', { replace: true });
                } else {
                    toast.error("Access Denied: Technician credentials not found. Please ensure you select the correct login section.", { duration: 6000 });
                    logout();
                    setIsLoginOpen(true);
                    navigate('/', { replace: true });
                }
            }
            // 3. Handle Explicit Campus Intent (Student/Staff view)
            else if (intent === 'campus') {
                if (isMember) {
                    if (isFreshLogin) {
                        toast.success(`Connected to Academic Hub: Welcome, ${user.firstName}!`, { icon: '🎓', duration: 4000 });
                    }
                } else {
                    toast.error("Registry Mismatch: Professional identity detected. Please use your Administrative or Technician portal for full access.", { duration: 6000 });
                    logout();
                    setIsLoginOpen(true);
                    navigate('/', { replace: true });
                }
            }
            // 4. Manual/Direct Navigation Protection (No-Auto-Redirect)
            else if (isAdmin || isTech) {
                toast.error("Identity Registry Mismatch: This account belongs to a professional Operational Node. Access to standard Campus portal denied.", { duration: 6000 });
                logout();
                setIsLoginOpen(true);
                navigate('/', { replace: true });
            }
        }
    }, [isAuthenticated, user, loading, navigate, location.pathname, logout, setIsLoginOpen]);

    return children;
};

export default LandingRedirectGuard;
