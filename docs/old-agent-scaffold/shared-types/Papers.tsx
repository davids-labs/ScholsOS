import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Papers: React.FC = () => {
    const [papers, setPapers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPapers = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:getPapers', { workspacePath: './ScholsOS-Workspace' });
            if (result.ok) setPapers(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchPapers();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Papers" description="Manage your exam papers and their questions." />
            <div className="flex-1 p-4">
                {papers.length === 0 ? (
                    <EmptyState title="No papers yet" description="Create a new paper from the Command Menu (Ctrl+K)." />
                ) : (
                    <p className="text-slate-400">Displaying {papers.length} papers (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};