import { Navigate, Outlet } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Activity } from 'lucide-react';

export const ProtectedRoute = () => {
    const { user, isLoadingAuth } = useSocket();

    if (isLoadingAuth) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <Activity className="w-10 h-10 text-mint-500 animate-bounce" />
                    <p className="text-slate-400 font-medium">Verifying Credentials...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        // [Verified Redirect] User requested auto-redirect to Twitch if not logged in
        window.location.href = `${import.meta.env.VITE_SERVER_URL || 'http://localhost:3002'}/auth/twitch`;
        return null;
    }

    return <Outlet />;
};
