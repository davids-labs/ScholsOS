import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent } from '../ui/dialog';
import { Input } from '../ui/input';
import { toast } from 'react-hot-toast'; // Assuming a toast notification library
import { cn } from '../../lib/utils';

interface CommandMenuItem {
    id: string;
    label: string;
    action: () => void;
    keywords?: string[];
}

// Define core commands as per PLAN_08
const commandItems: CommandMenuItem[] = [
    { id: 'dashboard', label: 'Go to Dashboard', action: () => window.location.hash = '/dashboard' },
    { id: 'inbox', label: 'Go to Inbox / Triage', action: () => window.location.hash = '/inbox' },
    { id: 'questions', label: 'Go to Questions', action: () => window.location.hash = '/questions' },
    { id: 'errors', label: 'Go to Error Ledger', action: () => window.location.hash = '/errors' },
    { id: 'materials', label: 'Go to Materials Vault', action: () => window.location.hash = '/materials' },
    { id: 'settings', label: 'Go to Settings', action: () => window.location.hash = '/settings' },
    {
        id: 'create-question', label: 'Create New Question', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:createQuestion', { workspacePath: './ScholsOS-Workspace', data: { title: 'New Question', paperId: 'placeholder', year: 2026, questionNumber: 'Q1' } });
            if (result.ok) toast.success('Question created!'); else toast.error(result.error.message);
        }
    },
    {
        id: 'create-paper', label: 'Create New Paper', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:createPaper', { workspacePath: './ScholsOS-Workspace', data: { name: 'New Paper', paperNumber: 99, startYear: 2026, endYear: 2026 } });
            if (result.ok) toast.success('Paper created!'); else toast.error(result.error.message);
        }
    },
    {
        id: 'create-topic', label: 'Create New Topic Node', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:createTopicNode', { workspacePath: './ScholsOS-Workspace', data: { topicName: 'New Topic', topicType: 'concept' } });
            if (result.ok) toast.success('Topic created!'); else toast.error(result.error.message);
        }
    },
    {
        id: 'create-derivation', label: 'Create New Derivation', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:createDerivation', { workspacePath: './ScholsOS-Workspace', data: { title: 'New Derivation', topicId: 'placeholder' } });
            if (result.ok) toast.success('Derivation created!'); else toast.error(result.error.message);
        }
    },
    {
        id: 'create-founding-doc', label: 'Create New Founding Document', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('study:createFoundingDocument', { workspacePath: './ScholsOS-Workspace', data: { title: 'New Founding Doc', topicId: 'placeholder' } });
            if (result.ok) toast.success('Founding Document created!'); else toast.error(result.error.message);
        }
    },
    {
        id: 'create-daily-plan', label: 'Create Daily Plan', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('dailyPlan:create', { workspacePath: './ScholsOS-Workspace', date: new Date().toISOString().split('T')[0], mission: 'Placeholder mission', planJson: {} });
            if (result.ok) toast.success('Daily Plan created!'); else toast.error(result.error.message);
        }
    },
    { id: 'morning-kill-test', label: 'Start Morning Kill Test', action: () => window.location.hash = '/drills/kill-test' },
    {
        id: 'start-session', label: 'Start New Study Session', action: () => {
            // @ts-ignore
            window.electronAPI.invoke('execution:startSession', {
                workspacePath: './ScholsOS-Workspace',
                data: { title: 'Deep Work', type: 'Deep Work', duration: 3000 }
            }).then(result => {
                if (result.ok) toast.success('Session started!'); else toast.error(result.error.message);
            });
        }
    },
    {
        id: 'start-salvage-mode', label: 'Start Salvage Mode', action: async () => {
            // @ts-ignore
            const result = await window.electronAPI.invoke('review:getSalvageSession', './ScholsOS-Workspace');
            if (result.ok) {
                // @ts-ignore
                const sessionResult = await window.electronAPI.invoke('execution:startSession', { workspacePath: './ScholsOS-Workspace', data: result.data });
                if (sessionResult.ok) toast.success('Salvage Session started!'); else toast.error(sessionResult.error.message);
            } else {
                toast.error(result.error.message);
            }
        }
    },
    {
        id: 'generate-templates', label: 'Generate Import Templates', action: () => {
            // @ts-ignore
            window.electronAPI.invoke('import:generateTemplates', './ScholsOS-Workspace').then(result => {
                if (result.ok) toast.success('Templates generated in workspace/templates!'); else toast.error(result.error.message);
            });
        }
    },
    {
        id: 'open-templates-folder', label: 'Open Templates Folder', action: () => {
            // @ts-ignore
            window.electronAPI.invoke('import:openTemplatesFolder', './ScholsOS-Workspace').then(result => {
                if (result.ok) toast.success('Templates folder opened!'); else toast.error(result.error.message);
            });
        }
    },
    {
        id: 'import-questions-csv', label: 'Import Questions CSV', action: () => {
            // Placeholder for file dialog, then call import:questions
            toast('File dialog not implemented yet, but service is ready!');
        }
    },
    { id: 'paste-screenshot', label: 'Paste Screenshot from Clipboard', async() => {
    // @ts-ignore
    const result = await window.electronAPI.invoke('materials:pasteClipboardImage', { workspacePath: './ScholsOS-Workspace' });
    if (result.ok) toast.success('Screenshot pasted!'); else toast.error(result.error.message);
}},
{
    id: 'export-backup', label: 'Export Full Backup', action: () => {
        // @ts-ignore
        window.electronAPI.invoke('backup:export', { workspacePath: './ScholsOS-Workspace' }).then(result => {
            if (result.ok) toast.success(`Backup exported to ${result.data.path}`); else toast.error(result.error.message);
        });
    }
},
{
    id: 'restore-backup', label: 'Restore Backup', action: () => {
        // Placeholder for file dialog to select backup file
        toast('File dialog for restore not implemented yet, but service is ready!');
    }
},
{
    id: 'sync-now', label: 'Sync Now (Git)', action: () => {
        // @ts-ignore
        window.electronAPI.invoke('sync:syncNow', './ScholsOS-Workspace').then(result => {
            if (result.ok) toast.success('Sync completed!'); else toast.error(result.error.message);
        });
    }
},
{
    id: 'init-git-repo', label: 'Initialize Git Repository', action: () => {
        // @ts-ignore
        window.electronAPI.invoke('sync:initGitRepo', './ScholsOS-Workspace').then(result => {
            if (result.ok) toast.success('Git repo initialized!'); else toast.error(result.error.message);
        });
    }
},
{
    id: 'open-conflict-reports', label: 'Open Git Conflict Reports', action: () => {
        // @ts-ignore
        window.electronAPI.invoke('sync:openConflictReports', './ScholsOS-Workspace').then(result => {
            if (result.ok) toast.success('Conflict reports folder opened!'); else toast.error(result.error.message);
        });
    }
},
{
    id: 'health-check', label: 'Run System Health Check', action: () => {
        // @ts-ignore
        window.electronAPI.invoke('db:healthCheck').then(result => {
            if (result.ok && result.data) toast.success('System health OK!'); else toast.error('System health check failed!');
        });
    }
},
{
    id: 'emergency-unlock', label: 'Emergency Unlock (Focus Mode)', action: () => {
        // Placeholder for emergency unlock logic
        toast('Emergency Unlock triggered (placeholder)!');
    }
},
];

export const CommandMenu: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredItems, setFilteredItems] = useState<CommandMenuItem[]>(commandItems);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const handleOpenChange = useCallback((open: boolean) => {
        setIsOpen(open);
        if (!open) {
            setSearchTerm('');
            setSelectedIndex(0);
        }
    }, []);

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === 'k') {
            event.preventDefault();
            handleOpenChange(!isOpen);
        } else if (isOpen) {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setSelectedIndex((prevIndex) => (prevIndex + 1) % filteredItems.length);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSelectedIndex((prevIndex) => (prevIndex - 1 + filteredItems.length) % filteredItems.length);
            } else if (event.key === 'Enter') {
                event.preventDefault();
                if (filteredItems[selectedIndex]) {
                    filteredItems[selectedIndex].action();
                    handleOpenChange(false);
                }
            }
        }
    }, [isOpen, handleOpenChange, filteredItems, selectedIndex]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const newFilteredItems = commandItems.filter(item =>
            item.label.toLowerCase().includes(lowerCaseSearchTerm) ||
            item.keywords?.some(keyword => keyword.toLowerCase().includes(lowerCaseSearchTerm))
        );
        setFilteredItems(newFilteredItems);
        setSelectedIndex(0); // Reset selection when filter changes
    }, [searchTerm]);

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="p-0 overflow-hidden max-w-lg">
                <div className="flex items-center border-b border-slate-700 px-4">
                    <Input
                        placeholder="Type a command or search..."
                        className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50 border-none focus-visible:ring-0"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {filteredItems.length > 0 ? (
                    <div className="max-h-[300px] overflow-y-auto">
                        {filteredItems.map((item, index) => (
                            <div
                                key={item.id}
                                className={cn(
                                    "flex cursor-pointer select-none items-center rounded-sm px-4 py-2 text-sm outline-none",
                                    "hover:bg-slate-800",
                                    index === selectedIndex && "bg-slate-800 text-slate-50"
                                )}
                                onClick={() => {
                                    item.action();
                                    handleOpenChange(false);
                                }}
                            >
                                {item.label}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="p-4 text-sm text-slate-400">No results found.</p>
                )}
            </DialogContent>
        </Dialog>
    );
};