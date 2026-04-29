import React from 'react';
import { cn } from '../../lib/utils';

interface ErrorStateProps {
    title?: string;
    message?: string;
    className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ title = "An error occurred", message = "Please try again.", className }) => {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 text-center text-red-400", className)}>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-sm">{message}</p>
        </div>
    );
};