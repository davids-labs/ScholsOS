import React from 'react';
import { AppShell } from './components/app-shell/AppShell';
import { Dashboard } from './routes/Dashboard'; // Placeholder for Plan 01 routes

export const App: React.FC = () => {
    return (
        <AppShell>
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
                <p className="text-slate-400">Welcome to Schols OS. Press Ctrl+K to begin.</p>
                {/* Main route content will go here */}
            </div>
        </AppShell>
    );
};