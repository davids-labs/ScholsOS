import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Drills: React.FC = () => {
    const [drills, setDrills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDrills = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('review:getDueDrills', './ScholsOS-Workspace');
            if (result.ok) setDrills(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchDrills();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Drills" description="Your spaced repetition queue." />
            <div className="flex-1 p-4">
                {drills.length === 0 ? (
                    <EmptyState title="No drills due" description="Create some drill items or complete your current ones!" />
                ) : (
                    <p className="text-slate-400">Displaying {drills.length} drills (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};