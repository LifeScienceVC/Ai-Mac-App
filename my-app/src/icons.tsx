import type { ReactNode } from 'react'

const mk = (d: ReactNode) => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden>
    {d}
  </svg>
)

export const I = {
  sidebar: mk(<><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="M9.5 5v14" /></>),
  newSession: mk(<><circle cx="12" cy="9" r="3.2" /><path d="M5.5 19c.8-3.2 3.4-4.8 6.5-4.8s5.7 1.6 6.5 4.8z" /></>),
  capabilities: mk(<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4m0 8v-8m8-4l-8 4" />),
  messaging: mk(<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-4 3v-3a2 2 0 0 1-2-2z" />),
  inbox: mk(<><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M4 14h4l1 2h6l1-2h4" /></>),
  artifacts: mk(<><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></>),
  scheduled: mk(<><rect x="7" y="7" width="10" height="11" rx="3" /><path d="M9 7V4h6v3M12 10v3l2 1" /></>),
  search: mk(<><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>),
  pin: mk(<path d="M4 12l6-6 4 2 4-3 1 1-3 4 2 4-6 6-3-5-5-3z" />),
  filter: mk(<path d="M5 8h14M8 12h8M11 16h2" />),
  plus: mk(<path d="M12 5v14M5 12h14" />),
  home: mk(<path d="M4 11l8-7 8 7v9H4z" />),
  cloud: mk(<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 0 9z" />),
  more: mk(<><circle cx="6" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18" cy="12" r="1" /></>),
  plug: mk(<path d="M9 4v5M15 4v5M6 9h12v3a6 6 0 0 1-12 0zM12 18v3" />),
  settings: mk(<><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>),
  layout: mk(<><rect x="4" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="6" height="7" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></>),
  chat: mk(<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 3v-3H6a2 2 0 0 1-2-2zM9 10l2 2 4-4" />),
  swap: mk(<path d="M5 8h13l-3-3M19 16H6l3 3" />),
  panel: mk(<><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M14.5 5v14" /></>),
  mic: mk(<><rect x="9.5" y="4" width="5" height="10" rx="2.5" /><path d="M6 11a6 6 0 0 0 12 0M12 17v3" /></>),
  wave: mk(<path d="M4 12h2l2-6 3 12 3-9 2 3h4" />),
  chevron: mk(<path d="M7 10l5 5 5-5" />),
  command: mk(<path d="M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z" />),
  spark: mk(<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />),
  folder: mk(<path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />),
  monitor: mk(<><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M9 20h6M12 16v4" /></>),
  grid: mk(<><rect x="5" y="5" width="5" height="5" /><rect x="14" y="5" width="5" height="5" /><rect x="5" y="14" width="5" height="5" /><rect x="14" y="14" width="5" height="5" /></>)
}
