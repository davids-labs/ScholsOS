import React from 'react';
import { Priority } from '../../../shared/types/base';
import { cn } from '../../lib/utils';

interface PriorityBadgeProps {
    priority: Priority;
    className?: string;
}

const PRIORITY_COLORS: Record<Priority, string> = {
    'P0': 'text-red-600 bg-red-600/10',
    'P1': 'text-orange-500 bg-orange-500/10',
    'P2': 'text-blue-500 bg-blue-500/10',
    'P3': 'text-green-500 bg-green-500/10',
    'P4': 'text-slate-500 bg-slate-500/10',
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
    const colorClasses = PRIORITY_COLORS[priority] || 'text-slate-400 bg-slate-400/10';

    return (
        <span className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border border-transparent",
            colorClasses,
            className
        )}>
            {priority}
        </span>
    );
};