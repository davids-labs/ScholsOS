import React from 'react';
import { cn } from '../../lib/utils';

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions, className }) => {
    return (
        <div className={cn("flex items-center justify-between p-4 border-b border-slate-800/50", className)}>
            <div>
                <h1 className="text-xl font-bold text-slate-50">{title}</h1>
                {description && <p className="text-sm text-slate-400">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    );
};