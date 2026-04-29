import React from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export const Questions: React.FC = () => {
    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Questions" description="Your question bank." />
            <div className="flex-1 p-4">
                <EmptyState title="No questions yet" description="Import questions from CSV or create a new one from the Command Menu (Ctrl+K)." />
                {/* Future: EntityList of questions */}
            </div>
        </div>
    );
};