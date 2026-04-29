import React from 'react';

export const TopCommandBar: React.FC = () => {
    return (
        <header className="flex items-center h-12 border-b border-slate-800/50 px-4">
            <span className="text-sm text-slate-400">Press Ctrl+K for commands...</span>
        </header>
    );
};