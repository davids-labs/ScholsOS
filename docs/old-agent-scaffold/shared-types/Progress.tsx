import React from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export const Progress: React.FC = () => {
    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Progress" description="Your study analytics and trends." />
            <div className="flex-1 p-4">
                <EmptyState title="No data to display" description="Complete some sessions and drills to see your progress here." />
                {/* Future: Charts, heatmaps, etc. */}
            </div>
        </div>
    );
};