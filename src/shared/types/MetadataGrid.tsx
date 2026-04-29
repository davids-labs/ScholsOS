import React from 'react';
import { cn } from '../../lib/utils';

interface MetadataGridProps {
    data: { label: string; value: React.ReactNode }[];
    className?: string;
}

export const MetadataGrid: React.FC<MetadataGridProps> = ({ data, className }) => {
    return (
        <div className={cn("grid grid-cols-2 gap-x-4 gap-y-2 text-sm", className)}>
            {data.map((item, index) => (
                <React.Fragment key={index}>
                    <div className="text-slate-400">{item.label}</div>
                    <div className="text-slate-200 font-medium">{item.value}</div>
                </React.Fragment>
            ))}
        </div>
    );
};