import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Topics: React.FC = () => {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTopics = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:getTopicNodes', './ScholsOS-Workspace');
            if (result.ok) setTopics(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchTopics();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Topics" description="Your knowledge graph." />
            <div className="flex-1 p-4">
                {topics.length === 0 ? (
                    <EmptyState title="No topics yet" description="Create a new topic node from the Command Menu (Ctrl+K)." />
                ) : (
                    <p className="text-slate-400">Displaying {topics.length} topics (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};