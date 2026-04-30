import React, { useState } from 'react';
import {
    ChevronLeft, ChevronRight, LayoutDashboard,
    BookOpen, Hash, AlertCircle, Settings,
    ChevronDown, Folder
} from 'lucide-react';
import { cn } from './src/shared/types/utils'; // Assuming a Tailwind merge utility

interface SidebarItemProps {
    icon: React.ElementType;
    label: string;
    collapsed: boolean;
    active?: boolean;
    onClick?: () => void;
}

const SidebarItem = ({ icon: Icon, label, collapsed, active, onClick }: SidebarItemProps) => (
    <div
        onClick={onClick}
        className={cn(
            "flex items-center gap-3 px-3 py-1.5 rounded-md cursor-pointer transition-colors group",
            active ? "bg-slate-800 text-slate-100" : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
        )}
    >
        <Icon size={18} className="shrink-0" />
        {!collapsed && <span className="text-sm font-medium truncate">{label}</span>}
        {collapsed && (
            <div className="absolute left-14 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                {label}
            </div>
        )}
    </div>
);

export const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [expandedSections, setExpandedSections] = useState<string[]>(['papers', 'views']);

    const toggleSection = (section: string) => {
        setExpandedSections(prev =>
            prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
        );
    };

    return (
        <aside className={cn(
            "h-screen bg-slate-950 border-r border-slate-800 flex flex-col transition-all duration-300 relative",
            isCollapsed ? "w-14" : "w-64"
        )}>
            {/* Header / Collapse Toggle */}
            <div className="p-4 flex items-center justify-between border-b border-slate-800/50">
                {!isCollapsed && <span className="font-bold text-slate-200 tracking-tight">The Ghost</span>}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-1 hover:bg-slate-800 rounded-md text-slate-500"
                >
                    {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>
            </div>

            {/* Nav Content */}
            <nav className="flex-1 overflow-y-auto p-2 space-y-4">
                <div>
                    <SidebarItem icon={LayoutDashboard} label="Dashboard" collapsed={isCollapsed} active />
                    <SidebarItem icon={AlertCircle} label="Inbox" collapsed={isCollapsed} />
                </div>

                {/* Collapsible Section: Papers */}
                {!isCollapsed ? (
                    <div className="space-y-1">
                        <button
                            onClick={() => toggleSection('papers')}
                            className="w-full flex items-center gap-2 px-3 py-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300"
                        >
                            <ChevronDown size={12} className={cn("transition-transform", !expandedSections.includes('papers') && "-rotate-90")} />
                            Papers
                        </button>
                        {expandedSections.includes('papers') && (
                            <div className="space-y-1">
                                <SidebarItem icon={BookOpen} label="Paper 1: Maths" collapsed={false} />
                                <SidebarItem icon={BookOpen} label="Paper 2: Mechanics" collapsed={false} />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-600 border-t border-slate-800 pt-2">
                        <Folder size={18} />
                    </div>
                )}

                {/* Views Section */}
                {!isCollapsed && (
                    <div className="space-y-1">
                        <button
                            onClick={() => toggleSection('views')}
                            className="w-full flex items-center gap-2 px-3 py-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300"
                        >
                            <ChevronDown size={12} className={cn("transition-transform", !expandedSections.includes('views') && "-rotate-90")} />
                            Custom Views
                        </button>
                        {expandedSections.includes('views') && (
                            <div className="space-y-1">
                                <SidebarItem icon={Hash} label="Award Killers" collapsed={false} />
                                <SidebarItem icon={Hash} label="Speed Risks" collapsed={false} />
                            </div>
                        )}
                    </div>
                )}
            </nav>

            {/* Bottom Settings */}
            <div className="p-2 border-t border-slate-800">
                <SidebarItem icon={Settings} label="Settings" collapsed={isCollapsed} />
            </div>
        </aside>
    );
};