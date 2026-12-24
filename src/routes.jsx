import './styles/index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import App from './pages/App.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import DetailMember from './pages/member/DetailMember.jsx';
import Member from './pages/member/Member.jsx';
import Register from './pages/auth/Register.jsx';
import RegistrationSuccess from './pages/auth/RegistrationSuccess.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import OurProject from './pages/project/OurProject.jsx';
import DetailProject from './pages/project/DetailProject.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import ErrorHandlerPage from './pages/error/ErrorHandlerPage.jsx';
import NotFoundRedirect from './components/error/NotFoundRedirect.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import ProtectedRoute from './utils/ProtectRoute';
import KickRequests from './pages/admin/KickRequests.jsx';
import CreateKickRequest from './pages/admin/CreateKickRequest.jsx';
import ConfirmPelamar from './pages/admin/ConfirmPelamar.jsx';
import MemberSettings from './pages/admin/MemberSettings.jsx';
import Profile from './pages/profile/Profile.jsx';
import CreateProject from './pages/project/CreateProject.jsx';
import DetailProjectCreate from './pages/project/DetailProjectCreate.jsx';
import EditProjectDescription from './pages/project/EditProjectDescription.jsx';
import Settings from './pages/admin/Settings.jsx';
import Contact from './pages/public/Contact.jsx';
import AuthLayout from './components/layout/AuthLayout.jsx';
import ErrorBoundary from './components/error/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ADMIN_ROLES } from './constants/roles.js';
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <Router>
                        <Routes>
                            <Route path="/" element={<App />} />
                            <Route element={<ProtectedRoute roles={ADMIN_ROLES}><AuthLayout /></ProtectedRoute>}>
                                <Route path="member-management/kick-request" element={<KickRequests />} />
                                <Route path="member-management/kick-request/create" element={<CreateKickRequest />} />
                                <Route path="member-management/confirm-pelamar" element={<ConfirmPelamar />} />
                                <Route path="member-management/member-settings" element={<MemberSettings />} />
                                <Route path="settings" element={<Settings />} />
                            </Route>
                            <Route element={<ProtectedRoute><AuthLayout /></ProtectedRoute>}>
                                <Route path="dashboard" element={<Dashboard />} />
                                <Route path="profile" element={<Profile />} />
                                <Route path="create-project" element={<CreateProject />} />
                                <Route path="create-project/:projectHashedId" element={<DetailProjectCreate />} />
                            </Route>
                            <Route path="create-project/:projectHashedId/edit-description" element={<ProtectedRoute><EditProjectDescription /></ProtectedRoute>} />

                            <Route path="people" element={<Member />} />
                            <Route path="people/:userHashedId" element={<DetailMember />} />
                            <Route path="register" element={<Register />} />
                            <Route path="login" element={<LoginPage />} />
                            <Route path="project" element={<OurProject />} />
                            <Route path="projects/:projectHashedId" element={<DetailProject />} />
                            <Route path="contact" element={<Contact />} />
                            <Route path="about" element={<AboutPage />} />
                            <Route path="reset-password" element={<ResetPasswordPage />} />
                            <Route path="forgot-password" element={<Navigate to="/reset-password" replace />} />
                            <Route path="error" element={<ErrorHandlerPage />} />
                            <Route path="registration-success" element={<RegistrationSuccess />} />
                            <Route
                                path="registration-succes"
                                element={<Navigate to="/registration-success" replace />}
                            />
                            <Route path="*" element={<NotFoundRedirect />} />
                        </Routes>
                    </Router>
                </AuthProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    </React.StrictMode>
);
