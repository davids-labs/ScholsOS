import React, { useEffect, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { MetadataGrid } from '../components/ui/MetadataGrid';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';

export const Settings: React.FC = () => {
    const [settingsData, setSettingsData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // @ts-ignore
                const workspaceResult = await window.electronAPI.invoke('workspace:getCurrent', './ScholsOS-Workspace');
                // @ts-ignore
                const dbHealthResult = await window.electronAPI.invoke('db:healthCheck', './ScholsOS-Workspace');
                // @ts-ignore
                const schemaVersionResult = await window.electronAPI.invoke('db:getSchemaVersion', './ScholsOS-Workspace');
                // @ts-ignore
                const gitStatusResult = await window.electronAPI.invoke('sync:getGitStatus', './ScholsOS-Workspace');

                if (workspaceResult.ok && dbHealthResult.ok && schemaVersionResult.ok && gitStatusResult.ok) {
                    setSettingsData({
                        workspace: workspaceResult.data,
                        dbHealth: dbHealthResult.data,
                        schemaVersion: schemaVersionResult.data,
                        gitStatus: gitStatusResult.data,
                        appVersion: '0.1.0-alpha', // Placeholder
                    });
                } else {
                    setError(workspaceResult.error?.message || dbHealthResult.error?.message || schemaVersionResult.error?.message || gitStatusResult.error?.message || 'Failed to load settings.');
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="h-full flex flex-col">
            <PageHeader title="Settings" description="Manage your workspace and application preferences." />
            <div className="flex-1 p-4 space-y-6">
                <h2 className="text-lg font-semibold text-slate-50">Workspace Status</h2>
                {settingsData?.workspace && (
                    <MetadataGrid
                        data={[
                            { label: 'Workspace Name', value: settingsData.workspace.name },
                            { label: 'Root Path', value: settingsData.workspace.rootPath },
                            { label: 'Device ID', value: settingsData.workspace.deviceId },
                            { label: 'DB Health', value: settingsData.dbHealth ? 'OK' : 'Error' },
                            { label: 'Schema Version', value: settingsData.schemaVersion },
                            { label: 'App Version', value: settingsData.appVersion },
                            { label: 'Git Repo', value: settingsData.gitStatus.isRepo ? 'Initialized' : 'Not Initialized' },
                            { label: 'Unpushed Commits', value: settingsData.gitStatus.unpushedCommits },
                        ]}
                    />
                )}
                <div className="flex gap-2 mt-4">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" onClick={() => { /* @ts-ignore */ window.electronAPI.invoke('workspace:create', { workspacePath: './ScholsOS-Workspace-New', name: 'New Test Workspace' }).then(res => res.ok ? alert('Workspace created!') : alert('Error creating workspace.')); }}>Create Workspace</button>
                    <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700" onClick={() => { /* @ts-ignore */ window.electronAPI.invoke('db:healthCheck', './ScholsOS-Workspace').then(res => res.ok ? alert('Health check OK!') : alert('Health check failed!')); }}>Run Health Check</button>
                    <button className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700" onClick={() => { /* @ts-ignore */ window.electronAPI.invoke('sync:initGitRepo', './ScholsOS-Workspace').then(res => res.ok ? alert('Git repo initialized!') : alert('Error initializing Git.')); }}>Init Git Repo</button>
                </div>
            </div>
        </div>
    );
};