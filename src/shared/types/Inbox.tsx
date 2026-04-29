import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Inbox: React.FC = () => {
    const [triageItems, setTriageItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTriageItems = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('triage:listItems', './ScholsOS-Workspace');
            if (result.ok) setTriageItems(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchTriageItems();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Inbox / Triage" description="New items needing your attention." />
            <div className="flex-1 p-4">
                {triageItems.length === 0 ? (
                    <EmptyState title="Inbox is clear!" description="No new items to triage." />
                ) : (
                    // Render EntityList here with triageItems
                    <p className="text-slate-400">Displaying {triageItems.length} triage items (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};