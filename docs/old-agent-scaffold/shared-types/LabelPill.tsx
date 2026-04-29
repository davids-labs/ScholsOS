import React from 'react';
import { cn } from '../../lib/utils';

interface LabelPillProps {
    name: string;
    colorToken?: string | null; // e.g., 'red-500', 'blue-500'
    className?: string;
}

// A simple mapping for common Tailwind colors. In a real app, this might be more sophisticated
// or directly use the colorToken as a class if it's a full Tailwind class name.
const COLOR_MAP: Record<string, string> = {
    'red': 'text-red-500 bg-red-500/10',
    'blue': 'text-blue-500 bg-blue-500/10',
    'green': 'text-green-500 bg-green-500/10',
    'yellow': 'text-yellow-500 bg-yellow-500/10',
    'purple': 'text-purple-500 bg-purple-500/10',
    'orange': 'text-orange-500 bg-orange-500/10',
    'pink': 'text-pink-500 bg-pink-500/10',
    'indigo': 'text-indigo-500 bg-indigo-500/10',
    'teal': 'text-teal-500 bg-teal-500/10',
    'cyan': 'text-cyan-500 bg-cyan-500/10',
    'gray': 'text-gray-500 bg-gray-500/10',
    'slate': 'text-slate-500 bg-slate-500/10',
    // Default if no match or null
    'default': 'text-slate-400 bg-slate-400/10',
};

export const LabelPill: React.FC<LabelPillProps> = ({ name, colorToken, className }) => {
    const baseColor = colorToken ? colorToken.split('-')[0] : 'default'; // e.g., 'red-500' -> 'red'
    const colorClasses = COLOR_MAP[baseColor] || COLOR_MAP['default'];

    return (
        <span className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border border-transparent",
            colorClasses,
            className
        )}>
            {name}
        </span>
    );
};