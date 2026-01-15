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

// [BACKDOOR] Component to bounce to Twitch Auth
const AuthRedirect = () => {
    React.useEffect(() => {
        window.location.href = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/auth/twitch`;
    }, []);
    return <div className="p-10 text-center text-white">Redirecting to Twitch...</div>;
};

function App() {
    return (
        <SocketProvider>
            <Router>
                <Routes>
                    {/* Public Routes */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Landing />} />
                        <Route path="/pricing" element={<Pricing />} />
                        {/* [BACKDOOR] Secret Login for Admin */}
                        <Route path="/secret-login" element={<AuthRedirect />} />
                    </Route>



                    {/* Protected Dashboard Routes - Replaced with Guard */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/home" element={<Home />} />
                        <Route path="/overlay" element={<Overlay />} />
                        <Route element={<DashboardLayout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/analytics" element={<Analytics />} />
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
