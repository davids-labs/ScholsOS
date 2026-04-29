import React from 'react';
import { cn } from '../../lib/utils';

interface DetailPaneProps {
    title?: string;
    children: React.ReactNode;
    className?: string;
}

export const DetailPane: React.FC<DetailPaneProps> = ({ title, children, className }) => {
    return (
        <div className={cn("w-[400px] bg-slate-900/30 border-l border-slate-800/50 p-4 overflow-y-auto", className)}>
            {title && <h2 className="text-lg font-semibold text-slate-50 mb-4">{title}</h2>}
            {children}
        </div>
    );
};