import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingRedirectGuard from './components/auth/LandingRedirectGuard';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/admin/AdminLayout';
import TechnicianLayout from './components/layout/technician/TechnicianLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import AdminErrorRecovery from './components/common/AdminErrorRecovery';

// Pages
import HomePage from './pages/home/HomePage';
import CataloguePage from './pages/catalogue/CataloguePage';
import BookingPage from './pages/booking/BookingPage';
import TicketingPage from './pages/ticketing/TicketingPage.jsx';
import SystemCheck from './pages/system/SystemCheck';
import AdminDashboard from './pages/admin/AdminDashboard';
import PlatformSettings from './pages/admin/PlatformSettings';
import AnalyticsPage from './pages/admin/AnalyticsPage';

import UserManagement from './pages/admin/UserManagement';
import FacultyManagement from './pages/admin/FacultyManagement';
import BookingManagement from './pages/admin/BookingManagement';
import TicketManagement from './pages/admin/TicketManagement';
import TechnicianManagement from './pages/admin/TechnicianManagement';
import AddResourcePage from './pages/admin/AddResourcePage';
import EditResourcePage from './pages/admin/EditResourcePage';

// Technician pages
import TechnicianDashboard from './pages/technician/TechnicianDashboard';
import TechnicianTickets from './pages/technician/TechnicianTickets';
import TechnicianProfilePage from './pages/technician/TechnicianProfilePage';
import ProfilePage from './pages/student/ProfilePage';

const App = () => {
    return (
        <Router>
            <Routes>
                {/* Admin Routes (Wrapped in ProtectedRoute and AdminLayout) */}
                <Route 
                    path="/admin/dashboard" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Administrative Dashboard">
                                    <AdminDashboard />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/users" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="User Registry Management">
                                    <UserManagement />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/faculties" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Faculty Governance Hub">
                                    <FacultyManagement />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/bookings" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Facility Utilization Management">
                                    <BookingManagement />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/tickets" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Incident & Ticket Registry">
                                    <TicketManagement />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/technicians" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Expert Technician Registry">
                                    <TechnicianManagement />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/settings" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Platform Settings Hub">
                                    <PlatformSettings />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route
                    path="/admin/analytics"
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Usage Analytics">
                                    <AnalyticsPage />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    }
                />
                <Route 
                    path="/admin/faculties/add-resource" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Add New Resource">
                                    <AddResourcePage />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />
                <Route 
                    path="/admin/faculties/edit-resource/:id" 
                    element={
                        <ErrorBoundary fallback={AdminErrorRecovery}>
                            <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN', 'Super Administrator', 'System Admin']}>
                                <AdminLayout pageTitle="Edit Resource">
                                    <EditResourcePage />
                                </AdminLayout>
                            </ProtectedRoute>
                        </ErrorBoundary>
                    } 
                />

                {/* Technician Routes */}
                <Route path="/technician/dashboard" element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                        <ProtectedRoute allowedRoles={['TECHNICIAN', 'STAFF']}>
                            <TechnicianLayout pageTitle="Technician Dashboard">
                                <TechnicianDashboard />
                            </TechnicianLayout>
                        </ProtectedRoute>
                    </ErrorBoundary>
                } />
                <Route path="/technician/tickets" element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                        <ProtectedRoute allowedRoles={['TECHNICIAN', 'STAFF']}>
                            <TechnicianLayout pageTitle="All Tickets">
                                <TechnicianTickets mode="all" />
                            </TechnicianLayout>
                        </ProtectedRoute>
                    </ErrorBoundary>
                } />
                <Route path="/technician/tickets/assigned" element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                        <ProtectedRoute allowedRoles={['TECHNICIAN', 'STAFF']}>
                            <TechnicianLayout pageTitle="Assigned to Me">
                                <TechnicianTickets mode="assigned" />
                            </TechnicianLayout>
                        </ProtectedRoute>
                    </ErrorBoundary>
                } />
                <Route path="/technician/tickets/resolved" element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                        <ProtectedRoute allowedRoles={['TECHNICIAN', 'STAFF']}>
                            <TechnicianLayout pageTitle="Resolved Tickets">
                                <TechnicianTickets mode="resolved" />
                            </TechnicianLayout>
                        </ProtectedRoute>
                    </ErrorBoundary>
                } />
                <Route path="/technician/profile" element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                        <ProtectedRoute allowedRoles={['TECHNICIAN', 'STAFF']}>
                            <TechnicianLayout pageTitle="My Profile">
                                <TechnicianProfilePage />
                            </TechnicianLayout>
                        </ProtectedRoute>
                    </ErrorBoundary>
                } />

                {/* Public / Student Routes (Wrapped in MainLayout and ErrorBoundary) */}
                <Route 
                  path="/" 
                  element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                      <LandingRedirectGuard>
                        <MainLayout><HomePage /></MainLayout>
                      </LandingRedirectGuard>
                    </ErrorBoundary>
                  } 
                />
                <Route 
                  path="/home" 
                  element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                      <LandingRedirectGuard>
                        <MainLayout><HomePage /></MainLayout>
                      </LandingRedirectGuard>
                    </ErrorBoundary>
                  } 
                />
                <Route path="/catalogue" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><CataloguePage /></MainLayout></ErrorBoundary>} />
                <Route path="/about" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><div className="page-placeholder" style={{ padding: '100px', textAlign: 'center' }}><h1>About SCOH Elite</h1><p>Our mission is to provide professional-grade campus management.</p></div></MainLayout></ErrorBoundary>} />
                <Route path="/contact" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><div className="page-placeholder" style={{ padding: '100px', textAlign: 'center' }}><h1>Contact Us</h1><p>Reach out to the Smart Campus Hub support team.</p></div></MainLayout></ErrorBoundary>} />
                <Route path="/booking" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><BookingPage /></MainLayout></ErrorBoundary>} />
                <Route path="/booking/:resourceId" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><BookingPage /></MainLayout></ErrorBoundary>} />
                <Route path="/ticketing" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><TicketingPage /></MainLayout></ErrorBoundary>} />
                <Route path="/profile" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><ProfilePage /></MainLayout></ErrorBoundary>} />
                <Route path="/system" element={<ErrorBoundary fallback={AdminErrorRecovery}><MainLayout><SystemCheck /></MainLayout></ErrorBoundary>} />
                
                {/* Catch-all for 404 with ErrorBoundary */}
                <Route 
                  path="*" 
                  element={
                    <ErrorBoundary fallback={AdminErrorRecovery}>
                      <MainLayout><div style={{ padding: '100px', textAlign: 'center' }}><h1>404: Elite Logic Failure</h1><p>The requested coordinate does not exist in the SCOH Nexus.</p></div></MainLayout>
                    </ErrorBoundary>
                  } 
                />
            </Routes>
        </Router>
    );
};

export default App;
