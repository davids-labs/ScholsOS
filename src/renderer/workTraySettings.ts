export type WorkTrayWidgetId =
  | 'now'
  | 'mission'
  | 'quickTally'
  | 'checklist'
  | 'notes'
  | 'quickLinks'
  | 'recentFiles'
  | 'command'
  | 'countdowns'
  | 'randomizer'
  | 'feed'

export type WorkTrayWidgetConfig = {
  id: WorkTrayWidgetId
  enabled: boolean
}

export type WorkTrayLink = {
  label: string
  url: string
}

export type WorkTrayCountdown = {
  label: string
  date: string
}

export type WorkTraySettings = {
  showOnQuestionPages: boolean
  defaultCollapsed: boolean
  dense: boolean
  widgets: WorkTrayWidgetConfig[]
  checklist: string[]
  notes: string
  quickLinks: WorkTrayLink[]
  countdowns: WorkTrayCountdown[]
}

export const WORK_TRAY_SETTINGS_KEY = 'schols.workTraySettings.v1'
export const WORK_TRAY_SETTINGS_EVENT = 'schols-work-tray-settings-changed'

export const WORK_TRAY_WIDGET_LABELS: Record<WorkTrayWidgetId, string> = {
  now: 'Now Playing',
  mission: "Today's Mission",
  quickTally: 'Quick Tally',
  checklist: 'Today Checklist',
  notes: 'Notes',
  quickLinks: 'Quick Links',
  recentFiles: 'Recent Files',
  command: 'Command',
  countdowns: 'Countdowns',
  randomizer: 'Randomizer',
  feed: 'Tally Feed'
}

export const DEFAULT_WORK_TRAY_SETTINGS: WorkTraySettings = {
  showOnQuestionPages: true,
  defaultCollapsed: false,
  dense: false,
  widgets: [
    { id: 'now', enabled: true },
    { id: 'mission', enabled: true },
    { id: 'quickTally', enabled: true },
    { id: 'checklist', enabled: true },
    { id: 'notes', enabled: true },
    { id: 'quickLinks', enabled: true },
    { id: 'recentFiles', enabled: true },
    { id: 'command', enabled: true },
    { id: 'countdowns', enabled: true },
    { id: 'randomizer', enabled: true },
    { id: 'feed', enabled: true }
  ],
  checklist: ['Maths drills', 'Mechanics questions', 'Upload screenshots', 'Review errors'],
  notes: '',
  quickLinks: [
    { label: 'Blackboard', url: 'https://mymodule.tcd.ie/' },
    { label: 'TCD Timetable', url: 'https://my.tcd.ie/' },
    { label: 'Desmos', url: 'https://www.desmos.com/calculator' },
    { label: 'WolframAlpha', url: 'https://www.wolframalpha.com/' },
    { label: 'ChatGPT', url: 'https://chatgpt.com/' }
  ],
  countdowns: [
    { label: 'Schols', date: '2027-01-05' }
  ]
}

export function readWorkTraySettings(): WorkTraySettings {
  try {
    const raw = window.localStorage.getItem(WORK_TRAY_SETTINGS_KEY)
    return normalizeWorkTraySettings(raw ? JSON.parse(raw) : {})
  } catch {
    return DEFAULT_WORK_TRAY_SETTINGS
  }
}

export function writeWorkTraySettings(settings: WorkTraySettings) {
  const normalized = normalizeWorkTraySettings(settings)
  window.localStorage.setItem(WORK_TRAY_SETTINGS_KEY, JSON.stringify(normalized))
  window.dispatchEvent(new Event(WORK_TRAY_SETTINGS_EVENT))
  return normalized
}

export function normalizeWorkTraySettings(input: Partial<WorkTraySettings>): WorkTraySettings {
  const seen = new Set<WorkTrayWidgetId>()
  const inputWidgets = Array.isArray(input.widgets) ? input.widgets : []
  const widgets: WorkTrayWidgetConfig[] = []
  for (const widget of inputWidgets) {
    if (!isWidgetId(widget.id) || seen.has(widget.id)) continue
    seen.add(widget.id)
    widgets.push({ id: widget.id, enabled: widget.enabled !== false })
  }
  for (const widget of DEFAULT_WORK_TRAY_SETTINGS.widgets) {
    if (seen.has(widget.id)) continue
    widgets.push(widget)
  }

  return {
    showOnQuestionPages: input.showOnQuestionPages ?? DEFAULT_WORK_TRAY_SETTINGS.showOnQuestionPages,
    defaultCollapsed: input.defaultCollapsed ?? DEFAULT_WORK_TRAY_SETTINGS.defaultCollapsed,
    dense: input.dense ?? DEFAULT_WORK_TRAY_SETTINGS.dense,
    widgets,
    checklist: normalizeStringList(input.checklist, DEFAULT_WORK_TRAY_SETTINGS.checklist),
    notes: String(input.notes ?? ''),
    quickLinks: normalizeLinks(input.quickLinks),
    countdowns: normalizeCountdowns(input.countdowns)
  }
}

function isWidgetId(value: unknown): value is WorkTrayWidgetId {
  return typeof value === 'string' && value in WORK_TRAY_WIDGET_LABELS
}

function normalizeStringList(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) return fallback
  return value.map((item) => String(item).trim()).filter(Boolean)
}

function normalizeLinks(value: unknown): WorkTrayLink[] {
  if (!Array.isArray(value)) return DEFAULT_WORK_TRAY_SETTINGS.quickLinks
  const links = value
    .map((item) => {
      const record = isRecord(item) ? item : {}
      return {
        label: String(record.label ?? '').trim(),
        url: String(record.url ?? '').trim()
      }
    })
    .filter((item) => item.label && item.url)
  return links.length ? links : DEFAULT_WORK_TRAY_SETTINGS.quickLinks
}

function normalizeCountdowns(value: unknown): WorkTrayCountdown[] {
  if (!Array.isArray(value)) return DEFAULT_WORK_TRAY_SETTINGS.countdowns
  const countdowns = value
    .map((item) => {
      const record = isRecord(item) ? item : {}
      return {
        label: String(record.label ?? '').trim(),
        date: String(record.date ?? '').trim()
      }
    })
    .filter((item) => item.label && item.date)
  return countdowns.length ? countdowns : DEFAULT_WORK_TRAY_SETTINGS.countdowns
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
