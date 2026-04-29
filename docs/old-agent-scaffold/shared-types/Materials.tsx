import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Materials: React.FC = () => {
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMaterials = async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('materials:listMaterials', './ScholsOS-Workspace');
            if (result.ok) setMaterials(result.data);
            else setError(result.error.message);
            setLoading(false);
        };
        fetchMaterials();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Materials Vault" description="Your collected source documents and attachments." />
            <div className="flex-1 p-4">
                {materials.length === 0 ? (
                    <EmptyState title="No materials yet" description="Drag and drop files here or paste a screenshot (Ctrl+K)." />
                ) : (
                    <p className="text-slate-400">Displaying {materials.length} materials (list component not fully implemented).</p>
                )}
            </div>
        </div>
    );
};