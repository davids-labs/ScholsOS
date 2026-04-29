import React from 'react';
import { cn } from '../../lib/utils';

interface ActivityLogProps {
    activities: { id: string; title: string; createdAt: string; body?: string }[];
    className?: string;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ activities, className }) => {
    return (
        <div className={cn("space-y-4", className)}>
            <h3 className="text-md font-semibold text-slate-50">Activity</h3>
            {activities.length === 0 ? (
                <p className="text-sm text-slate-400">No recent activity.</p>
            ) : (
                <div className="divide-y divide-slate-800/50">
                    {activities.map((activity) => (
                        <div key={activity.id} className="py-2">
                            <p className="text-sm text-slate-200">{activity.title}</p>
                            {activity.body && <p className="text-xs text-slate-400">{activity.body}</p>}
                            <p className="text-xs text-slate-500">{new Date(activity.createdAt).toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};