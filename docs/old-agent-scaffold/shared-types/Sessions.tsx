pm run deimport React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Sessions: React.FC = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSessions = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('execution:listSessions', './ScholsOS-Workspace');
            if (result.ok) setSessions(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchSessions();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Sessions" description="Your past and active study sessions." />
            <div className="flex-1 p-4">
                {sessions.length === 0 ? (
                    <EmptyState title="No sessions yet" description="Start a new study session from the Command Menu (Ctrl+K)." />
                ) : (
                    <p className="text-slate-400">Displaying {sessions.length} sessions (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};