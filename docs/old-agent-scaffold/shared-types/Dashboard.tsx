import React from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export const Dashboard: React.FC = () => {
    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Dashboard" description="Your daily command center." />
            <div className="flex-1 p-4">
                <EmptyState title="No next action yet" description="Start by importing some questions or creating a daily plan!" />
                {/* Future: Next Action Card, Weakest Paper, Due Retests, etc. */}
            </div>
        </div>
    );
};