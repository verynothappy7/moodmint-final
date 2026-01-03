import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Analytics } from './pages/Analytics';
import { AllMoments } from './pages/analytics/AllMoments';
import { AllDonations } from './pages/analytics/AllDonations';
import { AllChatters } from './pages/analytics/AllChatters';
import { Settings } from './pages/Settings';
import { Help } from './pages/Help';
import { Landing } from './pages/Landing';
import { Pricing } from './pages/Pricing';
import { PublicLayout } from './layouts/PublicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Overlay } from './pages/Overlay';

function App() {
    return (
        <SocketProvider>
            <Router>
                <Routes>
                    {/* Public Routes */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Landing />} />
                        <Route path="/pricing" element={<Pricing />} />
                    </Route>

                    {/* FORCE EXPOSE DASHBOARD FOR USER VERIFICATION */}
                    <Route element={<DashboardLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/analytics" element={<Analytics />} />
                    </Route>

                    {/* Protected Dashboard Routes - Replaced with Guard */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/home" element={<Home />} />
                        <Route path="/overlay" element={<Overlay />} />
                        <Route element={<DashboardLayout />}>
                            <Route path="/analytics/moments" element={<AllMoments />} />
                            <Route path="/analytics/donations" element={<AllDonations />} />
                            <Route path="/analytics/chatters" element={<AllChatters />} />
                            <Route path="/settings" element={<Settings />} />
                            <Route path="/help" element={<Help />} />
                        </Route>
                    </Route>
                </Routes>
            </Router>
        </SocketProvider>
    );
}

export default App;
