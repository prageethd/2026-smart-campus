import React, { useState } from 'react';
import { 
    ArrowRightIcon, 
    ShieldIcon, 
    ZapIcon,
    HomeIcon,
    UserIcon,
    BookIcon,
    BriefcaseIcon,
    GlobeIcon,
    EyeIcon,
    EyeOffIcon
} from '../common/SystemIcons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import './RegisterModal.css';
import registerHero from '../../assets/registration-hero.png';

const PasswordStrengthMeter = ({ password }) => {
    const getStrength = (pass) => {
        let strength = 0;
        if (!pass) return 0;
        if (pass.length > 5) strength++;
        if (pass.length > 8) strength++;
        if (/[A-Z]/.test(pass)) strength++;
        if (/[0-9]/.test(pass)) strength++;
        if (/[^A-Za-z0-9]/.test(pass)) strength++;
        return strength;
    };

    const strength = getStrength(password);
    const labels = ["Weak", "Fair", "Good", "Strong", "Elite"];
    const colors = ["#ef4444", "#f59e0b", "#eab308", "#10b981", "#6366f1"];

    return (
        <div className="strength-meter" style={{ marginTop: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <span style={{ color: '#64748b' }}>Security Level</span>
                <span style={{ color: password ? colors[strength > 0 ? strength - 1 : 0] : '#cbd5e1' }}>
                    {password ? labels[strength > 0 ? strength - 1 : 0] : 'Requirement: 6+ characters'}
                </span>
            </div>
            <div style={{ display: 'flex', gap: '4px', height: '6px' }}>
                {[1, 2, 3, 4, 5].map((level) => (
                    <div 
                        key={level}
                        style={{ 
                            flex: 1, 
                            borderRadius: '10px', 
                            backgroundColor: level <= strength ? colors[strength > 0 ? strength - 1 : 0] : '#e2e8f0',
                            transition: 'all 0.3s ease'
                        }}
                    ></div>
                ))}
            </div>
        </div>
    );
};

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        role: 'STUDENT', // Default role
        studentId: '',
        year: '',
        semester: '',
        faculty: '',
        staffId: '',
        department: '',
        contactNo: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localError, setLocalError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    if (!isOpen) return null;

    const validateStep = (currentStep) => {
        setLocalError(null);
        if (currentStep === 1) {
            if (!formData.firstName || !formData.lastName || !formData.email || !formData.contactNo) {
                setLocalError("Please fill all personal details.");
                return false;
            }
            // Email Validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                setLocalError("Please enter a valid email address.");
                return false;
            }
            // Contact Validation
            const phoneRegex = /^\+?\d{10,15}$/;
            if (!phoneRegex.test(formData.contactNo)) {
                setLocalError("Invalid contact number. Use format: +94770000000 or 0770000000.");
                return false;
            }
        }
        if (currentStep === 2) {
            if (formData.role === 'STUDENT') {
                const idRegex = /^[A-Z]{2}\d{8}$/;
                if (!idRegex.test(formData.studentId)) {
                    setLocalError("Invalid Student ID format. Required: 2 letters + 8 digits (e.g., IT23760110).");
                    return false;
                }
                if (!formData.faculty) {
                    setLocalError("Please select your faculty.");
                    return false;
                }
            } else if (formData.role === 'STAFF') {
                const staffIdRegex = /^STF\d{5}$/;
                if (!staffIdRegex.test(formData.staffId)) {
                    setLocalError("Invalid Staff ID. Required format: STF + 5 digits (e.g., STF10234).");
                    return false;
                }
                if (!formData.department) {
                    setLocalError("Please select your department.");
                    return false;
                }
            }
        }
        if (currentStep === 3) {
            if (!formData.password || !formData.confirmPassword) {
                setLocalError("Please set and confirm your password.");
                return false;
            }
            if (formData.password !== formData.confirmPassword) {
                setLocalError("Passwords do not match.");
                return false;
            }
            if (formData.password.length < 6) {
                setLocalError("Password must be at least 6 characters.");
                return false;
            }
        }
        return true;
    };

    const handleChange = (e) => {
        setLocalError(null);
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const selectRole = (role) => {
        setFormData({ ...formData, role });
    };

    const nextStep = () => {
        if (validateStep(step)) {
            if (step < 3) setStep(step + 1);
        }
    };

    const prevStep = () => {
        setLocalError(null);
        if (step > 1) setStep(step - 1);
    };

    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError(null);
        if (!validateStep(3)) return;

        setIsSubmitting(true);
        // Special cleanup: only send fields relevant to the role
        const payload = { ...formData };
        if (formData.role !== 'STUDENT') {
            delete payload.studentId;
            delete payload.year;
            delete payload.semester;
            delete payload.faculty;
        }
        if (formData.role !== 'STAFF') {
            delete payload.staffId;
            delete payload.department;
        }

        const result = await register(payload);
        
        if (result.success) {
            onClose();
            onSwitchToLogin();
        } else {
            setLocalError(result.message);
        }
        setIsSubmitting(false);
    };

    return (
        <div className="register-modal-overlay">
            <div className="register-modal-container">
                <button className="modal-close-btn" onClick={onClose} aria-label="Return Home">
                    <HomeIcon size={20} />
                </button>

                <div className="modal-visual">
                    <img src={registerHero} alt="Campus Tech" className="modal-visual-image" />
                    <div className="modal-visual-content">
                        <ZapIcon size={48} style={{ marginBottom: '24px', opacity: 0.8 }} />
                        <h2>Experience <span>University</span> Connectivity</h2>
                        <p>Join the university digital ecosystem and unlock smart facilities, specialized labs, and academic resources.</p>
                    </div>
                </div>

                <div className="modal-form-area">
                    <header className="process-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <div style={{ 
                                background: '#eef2ff', 
                                color: '#6366f1', 
                                padding: '8px', 
                                borderRadius: '12px',
                                display: 'flex'
                            }}>
                                <UserIcon size={20} />
                            </div>
                            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 900 }}>University Access</h1>
                        </div>
                        <p style={{ color: '#64748b', fontWeight: 500 }}>
                            Step {step} of 3: {step === 1 ? 'Role & Personal Bio' : step === 2 ? 'Identity & Verification' : 'Account Security'}
                        </p>
                    </header>

                    <div className="modal-stepper">
                        <div className={`modal-step-dot ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}></div>
                        <div className={`modal-step-dot ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}></div>
                        <div className={`modal-step-dot ${step >= 3 ? 'active' : ''}`}></div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        {localError && (
                            <div className="form-error-alert" style={{ 
                                backgroundColor: '#fef2f2', 
                                border: '1px solid #fee2e2', 
                                color: '#b91c1c', 
                                padding: '12px 16px', 
                                borderRadius: '12px', 
                                marginBottom: '20px',
                                fontSize: '0.85rem',
                                fontWeight: '600'
                            }}>
                                ⚠️ {localError}
                            </div>
                        )}

                        {step === 1 && (
                            <>
                                <label className="form-label" style={{ marginBottom: '16px' }}>Select Your Role</label>
                                <div className="role-selection-grid">
                                    <div className={`role-card role-student ${formData.role === 'STUDENT' ? 'active' : ''}`} onClick={() => selectRole('STUDENT')}>
                                        <div className="role-icon-wrapper"><BookIcon size={20} /></div>
                                        <h3>Student</h3>
                                        <p>Academic & Research access</p>
                                    </div>
                                    <div className={`role-card role-staff ${formData.role === 'STAFF' ? 'active' : ''}`} onClick={() => selectRole('STAFF')}>
                                        <div className="role-icon-wrapper"><BriefcaseIcon size={20} /></div>
                                        <h3>Staff</h3>
                                        <p>Faculty & Admin portal</p>
                                    </div>
                                    <div className={`role-card role-visitor ${formData.role === 'VISITOR' ? 'active' : ''}`} onClick={() => selectRole('VISITOR')}>
                                        <div className="role-icon-wrapper"><GlobeIcon size={20} /></div>
                                        <h3>Visitor</h3>
                                        <p>Guest & Event registration</p>
                                    </div>
                                </div>

                                <div className="modal-form-grid">
                                    <div className="modal-form-group">
                                        <label className="form-label">First Name</label>
                                        <input type="text" name="firstName" className="form-input" placeholder="Ex: John" value={formData.firstName} onChange={handleChange} required />
                                    </div>
                                    <div className="modal-form-group">
                                        <label className="form-label">Last Name</label>
                                        <input type="text" name="lastName" className="form-input" placeholder="Ex: Doe" value={formData.lastName} onChange={handleChange} required />
                                    </div>
                                    <div className="modal-form-group modal-full-width">
                                        <label className="form-label">Contact Number</label>
                                        <input type="tel" name="contactNo" className="form-input" placeholder="+94 7X XXX XXXX" value={formData.contactNo} onChange={handleChange} required />
                                    </div>
                                    <div className="modal-form-group modal-full-width">
                                        <label className="form-label">Email Address</label>
                                        <input type="email" name="email" className="form-input" placeholder="name@university.com" value={formData.email} onChange={handleChange} required />
                                    </div>
                                </div>
                            </>
                        )}

                        {step === 2 && (
                            <div className="modal-form-grid">
                                {formData.role === 'STUDENT' ? (
                                    <>
                                        <div className="modal-form-group modal-full-width">
                                            <label className="form-label">Student ID Number</label>
                                            <input type="text" name="studentId" className="form-input" placeholder="IT23760110" value={formData.studentId} onChange={handleChange} required />
                                        </div>
                                        <div className="modal-form-group modal-full-width">
                                            <label className="form-label">Faculty / Department</label>
                                            <select name="faculty" className="form-input" value={formData.faculty} onChange={handleChange} required>
                                                <option value="">Select Faculty</option>
                                                <option value="IT">Faculty of Computing (IT)</option>
                                                <option value="Business">Faculty of Business</option>
                                                <option value="Engineering">Faculty of Engineering</option>
                                                <option value="Science">Faculty of Science</option>
                                            </select>
                                        </div>
                                        <div className="modal-form-group">
                                            <label className="form-label">Academic Year</label>
                                            <select name="year" className="form-input" value={formData.year} onChange={handleChange} required>
                                                <option value="">Year</option>
                                                <option value="1">Year 1</option>
                                                <option value="2">Year 2</option>
                                                <option value="3">Year 3</option>
                                                <option value="4">Year 4</option>
                                            </select>
                                        </div>
                                        <div className="modal-form-group">
                                            <label className="form-label">Semester</label>
                                            <select name="semester" className="form-input" value={formData.semester} onChange={handleChange} required>
                                                <option value="">Sem</option>
                                                <option value="1">Sem 1</option>
                                                <option value="2">Sem 2</option>
                                            </select>
                                        </div>
                                    </>
                                ) : formData.role === 'STAFF' ? (
                                    <>
                                        <div className="modal-form-group modal-full-width">
                                            <label className="form-label">Staff / Employee ID</label>
                                            <input type="text" name="staffId" className="form-input" placeholder="EMP102934" value={formData.staffId} onChange={handleChange} required />
                                        </div>
                                        <div className="modal-form-group modal-full-width">
                                            <label className="form-label">Department / Office</label>
                                            <select name="department" className="form-input" value={formData.department} onChange={handleChange} required>
                                                <option value="">Select Department</option>
                                                <option value="Academic">Academic Affairs</option>
                                                <option value="Finance">Finance Department</option>
                                                <option value="IT_Services">IT Service Hub</option>
                                                <option value="Research">Research & Innovation</option>
                                            </select>
                                        </div>
                                    </>
                                ) : (
                                    <div className="modal-form-group modal-full-width">
                                        <div style={{ padding: '40px', textAlign: 'center', background: '#f8fafc', borderRadius: '32px', border: '2px dashed #e2e8f0' }}>
                                            <GlobeIcon size={40} style={{ color: '#6366f1', marginBottom: '16px' }} />
                                            <p style={{ fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>Visitor Access</p>
                                            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>No additional identification is required for visitor accounts. You may proceed to set up your password.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {step === 3 && (
                            <div className="modal-form-grid">
                                <div className="modal-form-group modal-full-width">
                                    <label className="form-label">Account Password</label>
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
                                            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                        >
                                            {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                    <PasswordStrengthMeter password={formData.password} />
                                </div>
                                <div className="modal-form-group modal-full-width" style={{ marginTop: '10px' }}>
                                    <label className="form-label">Confirm Password</label>
                                    <div style={{ position: 'relative' }}>
                                        <input 
                                            type={showConfirmPassword ? "text" : "password"} 
                                            name="confirmPassword" 
                                            className="form-input" 
                                            placeholder="••••••••" 
                                            value={formData.confirmPassword} 
                                            onChange={handleChange} 
                                            required 
                                            style={{ paddingRight: '45px' }}
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                        >
                                            {showConfirmPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                                        </button>
                                    </div>
                                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                                        <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px', fontWeight: '600' }}>Passwords do not match</p>
                                    )}
                                </div>
                                <div className="modal-form-group modal-full-width" style={{ marginTop: '20px', padding: '20px', background: '#f8fafc', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <ShieldIcon size={24} color="#6366f1" />
                                        <div>
                                            <p style={{ fontWeight: '800', fontSize: '0.9rem', color: '#0f172a', margin: 0 }}>Secure Hub Connection</p>
                                            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0' }}>Your university profile uses 256-bit encryption. All interactions are protected by system security protocols.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="process-footer">
                            {step > 1 && (
                                <button type="button" onClick={prevStep} className="btn-back">
                                    Back
                                </button>
                            )}
                            
                            {step < 3 ? (
                                <button type="button" onClick={nextStep} className="btn-next">
                                    Continue <ArrowRightIcon size={18} />
                                </button>
                            ) : (
                                <button type="submit" className="btn-next btn-submit" disabled={isSubmitting} style={{ flex: 1 }}>
                                    {isSubmitting ? 'Finalizing Profile...' : 'Complete Registration'}
                                </button>
                            )}
                        </div>
                        
                        {step === 1 && (
                            <p style={{ 
                                textAlign: 'center', 
                                marginTop: '20px', 
                                fontSize: '0.9rem', 
                                color: '#64748b', 
                                fontWeight: '600' 
                            }}>
                                Already have an account? 
                                <button 
                                    type="button" 
                                    onClick={() => { onClose(); onSwitchToLogin(); }}
                                    style={{ 
                                        background: 'none', 
                                        border: 'none', 
                                        color: '#6366f1', 
                                        fontWeight: '800', 
                                        cursor: 'pointer',
                                        marginLeft: '4px'
                                    }}
                                >
                                    Log In
                                </button>
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RegisterModal;
