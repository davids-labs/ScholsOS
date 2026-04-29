import React from 'react';
import { cn } from '../../lib/utils';

interface PrimaryActionBarProps {
    children: React.ReactNode;
    className?: string;
}

export const PrimaryActionBar: React.FC<PrimaryActionBarProps> = ({ children, className }) => {
    return (
        <div className={cn("flex items-center gap-2 p-4 border-b border-slate-800/50", className)}>
            {children}
        </div>
    );
};