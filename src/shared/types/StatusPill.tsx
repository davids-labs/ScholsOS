import React from 'react';
import { STATUS_COLORS } from '../../../shared/types/status';
import { cn } from '../../lib/utils'; // Assuming a standard utility for Tailwind classes

interface StatusPillProps {
    status: string;
    className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({ status, className }) => {
    const colorClasses = STATUS_COLORS[status] || 'text-slate-400 bg-slate-400/10';

    return (
        <span className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border border-transparent",
            colorClasses,
            className
        )}>
            {status}
        </span>
    );
};