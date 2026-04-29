mport React from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';

export const MyDay: React.FC = () => {
    return (
        <div className="h-full flex flex-col">
            <PageHeader title="My Day" description="Your planned tasks for today." />
            <div className="flex-1 p-4">
                <EmptyState title="No plan for today" description="Create a daily plan or start a session!" />
                {/* Future: Daily plan blocks, next action, etc. */}
            </div>
        </div>
    );
};