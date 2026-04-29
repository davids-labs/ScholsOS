import React from 'react';
import { Sidebar } from '../navigation/Sidebar';
import { TopCommandBar } from '../navigation/TopCommandBar';
import { CommandMenu } from '../command-menu/CommandMenu'; // Assuming CommandMenu is in command-menu folder

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden">
            {/* Sidebar - Fixed width like Linear */}
            <Sidebar />

            <div className="flex flex-col flex-1 min-w-0">
                {/* Top Bar for Command/Search */}
                <TopCommandBar />

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto relative">
                    <div className="h-full flex flex-row">
                        {/* Main List Area */}
                        <div className="flex-1 border-r border-slate-800/50 overflow-y-auto">
                            {children}
                        </div>

                        {/* Detail Pane Placeholder */}
                        <div id="detail-pane-anchor" className="w-[400px] hidden lg:block bg-slate-900/30" />
                    </div>
                </main>
            </div>
        </div>
        <CommandMenu />
    );
};