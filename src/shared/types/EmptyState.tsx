import React from 'react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, className }) => {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 text-center text-slate-400", className)}>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            {description && <p className="text-sm mb-4">{description}</p>}
            {action && <div>{action}</div>}
        </div>
    );
};