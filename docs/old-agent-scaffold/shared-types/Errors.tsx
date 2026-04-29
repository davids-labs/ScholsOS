import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Errors: React.FC = () => {
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchErrors = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('error:listErrors', './ScholsOS-Workspace');
            if (result.ok) setErrors(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchErrors();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Error Ledger" description="Your collected mistakes and their fixes." />
            <div className="flex-1 p-4">
                {errors.length === 0 ? (
                    <EmptyState title="No errors logged" description="Start a session and log your first error!" />
                ) : (
                    <p className="text-slate-400">Displaying {errors.length} errors (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};