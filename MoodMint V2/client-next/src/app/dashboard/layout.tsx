"use client";

import { SocketProvider } from "@/context/socket-provider";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SocketProvider>
            <div className="min-h-screen bg-background text-foreground">
                {children}
            </div>
        </SocketProvider>
    );
}
