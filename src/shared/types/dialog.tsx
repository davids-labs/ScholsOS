import React from 'react';

interface DialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => onOpenChange(false)}
        >
            {children}
        </div>
    );
};

interface DialogContentProps {
    className?: string;
    children: React.ReactNode;
}

export const DialogContent: React.FC<DialogContentProps> = ({ className, children }) => {
    return (
        <div
            className={`relative bg-slate-900 rounded-lg shadow-lg ${className}`}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
        >
            {children}
        </div>
    );
};