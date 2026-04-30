export interface AppSettings {
    workspacePath: string;
    theme: 'dark' | 'light' | 'system';
    autoStartTimer: boolean;
    focusModeStrictness: 'off' | 'soft' | 'strict' | 'nuclear';
    dailyGoalMinutes: number;
    showAnalyticsOnDashboard: boolean;
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    defaultPaperDuration: number;
    autoBackupOnClose: boolean;
}