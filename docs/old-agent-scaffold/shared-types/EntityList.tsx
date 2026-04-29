import React from 'react';
import { BaseEntity } from '../../../shared/types/base';

interface EntityListProps<T extends BaseEntity> {
    entities: T[];
    renderRow: (entity: T) => React.ReactNode;
    onSelectEntity?: (entity: T) => void;
    className?: string;
}

export const EntityList = <T extends BaseEntity>({
    entities,
    renderRow,
    onSelectEntity,
    className,
}: EntityListProps<T>) => {
    return (
        <div className={className}>
            {entities.length === 0 ? (
                <div className="p-4 text-center text-slate-400">No items to display.</div>
            ) : (
                <div className="divide-y divide-slate-800/50">
                    {entities.map((entity) => (
                        <div
                            key={entity.id}
                            onClick={() => onSelectEntity?.(entity)}
                            className={onSelectEntity ? "cursor-pointer" : ""}
                        >
                            {renderRow(entity)}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};