import React from 'react';
import { BaseEntity, Priority } from '../../../shared/types/base';
import { StatusPill } from '../ui/StatusPill';
import { PriorityBadge } from '../ui/PriorityBadge';
import { cn } from '../../lib/utils';

interface EntityRowProps {
    entity: BaseEntity;
    isSelected?: boolean;
    onClick?: (entity: BaseEntity) => void;
    className?: string;
}

export const EntityRow: React.FC<EntityRowProps> = ({ entity, isSelected, onClick, className }) => {
    return (
        <div
            className={cn(
                "flex items-center justify-between p-3 hover:bg-slate-800/70",
                isSelected && "bg-slate-800/90",
                className
            )}
            onClick={() => onClick?.(entity)}
        >
            <div className="flex flex-col flex-grow">
                <h3 className="text-sm font-medium text-slate-50">{entity.title}</h3>
                {entity.description && (
                    <p className="text-xs text-slate-400 truncate">{entity.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1">
                    <StatusPill status={entity.status} />
                    {entity.priority && <PriorityBadge priority={entity.priority as Priority} />}
                    {/* Add LabelPills here later if entity has labels */}
                </div>
            </div>
            <div className="text-xs text-slate-500 ml-4 flex-shrink-0">
                {new Date(entity.updatedAt).toLocaleDateString()}
            </div>
        </div>
    );
};