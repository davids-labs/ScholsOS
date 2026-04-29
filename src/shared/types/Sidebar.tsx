import React from 'react';
dddimport { Link } from 'react-router-dom';

export const Sidebar: React.FC = () => {
    return (
        <aside className="w-[240px] flex-shrink-0 border-r border-slate-800/50 p-4">
            <h2 className="text-lg font-semibold text-slate-50 mb-4">Schols OS</h2>
            <nav>
                <div className="space-y-4">
                    <ul className="space-y-2">
                        <li><Link to="/dashboard" className="block text-slate-300 hover:text-slate-50">Dashboard</Link></li>
                        <li><Link to="/inbox" className="block text-slate-300 hover:text-slate-50">Inbox / Triage</Link></li>
                        <li><Link to="/my-day" className="block text-slate-300 hover:text-slate-50">My Day</Link></li>
                        <li><Link to="/sessions" className="block text-slate-300 hover:text-slate-50">Now Playing</Link></li>
                    </ul>

                    <div className="text-xs font-semibold text-slate-400 uppercase">Vault</div>
                    <ul className="space-y-2">
                        <li><Link to="/papers" className="block text-slate-300 hover:text-slate-50">Papers</Link></li>
                        <li><Link to="/questions" className="block text-slate-300 hover:text-slate-50">Questions</Link></li>
                        <li><Link to="/topics" className="block text-slate-300 hover:text-slate-50">Topic Nodes</Link></li>
                        <li><Link to="/materials" className="block text-slate-300 hover:text-slate-50">Materials</Link></li>
                        {/* Add Derivations, Founding Docs, Drill Bank later */}
                    </ul>

                    <div className="text-xs font-semibold text-slate-400 uppercase">Review</div>
                    <ul className="space-y-2">
                        <li><Link to="/drills" className="block text-slate-300 hover:text-slate-50">Drill Bank</Link></li>
                        <li><Link to="/errors" className="block text-slate-300 hover:text-slate-50">Error Ledger</Link></li>
                        <li><Link to="/progress" className="block text-slate-300 hover:text-slate-50">Analytics</Link></li>
                        {/* Add Weekly Audit later */}
                    </ul>

                    <div className="text-xs font-semibold text-slate-400 uppercase">App</div>
                    <ul className="space-y-2">
                        <li><Link to="/settings" className="block text-slate-300 hover:text-slate-50">Settings</Link></li>
                        {/* Add Import/Export, Sync, Focus Rules later */}
                    </ul>
                </div>
            </nav>
        </aside>
    );
};