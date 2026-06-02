/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [authError, setAuthError] = useState(null);

    // Coordinate state across multiple browser tabs via standard Ref lifecycle
    const authChannelRef = useRef(null);
 
    useEffect(() => {
        // Initialize channel inside the effect to handle React's double-mount in dev mode
        authChannelRef.current = new BroadcastChannel('scoh_auth_sync');
        
        const handleSync = (event) => {
            if (event.data.type === 'LOGOUT') {
                setUser(null);
                setIsAuthenticated(false);
            } else if (event.data.type === 'LOGIN' && !isAuthenticated) {
                checkSession();
            }
        };

        authChannelRef.current.onmessage = handleSync;

        return () => {
            if (authChannelRef.current) {
                authChannelRef.current.close();
                authChannelRef.current = null;
            }
        };
    }, [isAuthenticated]);

    useEffect(() => {
        // Check for token in URL (from OAuth2 redirection)
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get('token');
        const error = params.get('error');
        
        if (urlToken) {
            sessionStorage.setItem('token', urlToken);
            sessionStorage.setItem('fresh_login', 'true'); // Mark for LandingGuard success toast
            // Clean up the URL
            window.history.replaceState({}, document.title, window.location.pathname);
            checkSession();
        } else if (error === 'OAUTH2_FAILURE' || error === 'NOT_REGISTERED') {
            const rawMessage = params.get('message');
            const displayMessage = rawMessage 
                ? `OAuth Mismatch: ${rawMessage}` 
                : "Google login rejected. If you recently registered as an Admin, please RESTART your backend server to sync the new security registries.";
            
            toast.error(displayMessage, { duration: 8000 });
            // Clean up the URL
            window.history.replaceState({}, document.title, window.location.pathname);
            setLoading(false);
        } else {
            // Support both persistent and temporary sessions
            const token = sessionStorage.getItem('token') || localStorage.getItem('token');
            if (token) {
                checkSession();
            } else {
                setLoading(false);
            }
        }
    }, []);

    const checkSession = async () => {
        try {
            const response = await api.get('/auth/me');
            setUser(response.data);
            setIsAuthenticated(true);
            setAuthError(null);
            return response.data;
        } catch (error) {
            if (error.response && error.response.status === 401) {
                sessionStorage.removeItem('token');
                localStorage.removeItem('token');
                setUser(null);
                setIsAuthenticated(false);
                setAuthError(null);
            } else {
                const msg = error.response?.data?.message || error.response?.data || error.message || "Unknown Connection Failure";
                setAuthError(msg);
                setIsAuthenticated(false);
            }
            return null;
        } finally {
            setLoading(false);
        }
    };

    const login = (token, userData, rememberMe = false) => {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('token', token);
        sessionStorage.setItem('fresh_login', 'true'); 
        setUser(userData);
        setIsAuthenticated(true);
        setAuthError(null);
        authChannelRef.current?.postMessage({ type: 'LOGIN' });
    };

    const register = async (formData) => {
        try {
            await api.post('/users/register', formData);
            toast.success("Registration successful! Please log in.");
            return { success: true };
        } catch (error) {
            let message = "Registration failed. Please try again.";
            if (error.response?.data) {
                if (typeof error.response.data === 'object' && !error.response.data.message) {
                    message = Object.values(error.response.data)[0];
                } else {
                    message = typeof error.response.data === 'string' 
                        ? error.response.data 
                        : (error.response.data.message || error.response.data.error || JSON.stringify(error.response.data));
                }
            }
            toast.error(message);
            return { success: false, message };
        }
    };

    const logout = () => {
        sessionStorage.removeItem('token');
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
        authChannelRef.current?.postMessage({ type: 'LOGOUT' });
        // Toast is removed here to allow silent logout on security mismatches.
        // UI-initiated logouts will show a toast in their respective components.
    };

    const updateUserSync = (newData) => {
        setUser(newData);
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isAuthenticated, 
            loading, 
            authError,
            login, 
            register,
            logout,
            updateUserSync,
            isLoginOpen,
            setIsLoginOpen,
            isRegisterOpen,
            setIsRegisterOpen
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
