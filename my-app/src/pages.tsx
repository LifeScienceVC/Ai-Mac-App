import type { ReactNode } from 'react'

import { I } from './icons'

/* ADD YOUR OWN SIDEBAR DESTINATIONS HERE. One entry = one row in the sidebar and one stage view.
   `view` omitted means the chat stage (the default). */
export interface Page {
  id: string
  label: string
  icon: ReactNode
  shortcut?: string[]
  view?: ReactNode
}

const Placeholder = ({ title }: { title: string }) => (
  <div className="empty">
    <h2>{title}</h2>
    <span>Empty. Edit src/pages.tsx</span>
  </div>
)

export const pages: Page[] = [
  { id: 'new', label: 'New session', icon: I.newSession, shortcut: ['⌘', 'N'] },
  { id: 'capabilities', label: 'Capabilities', icon: I.capabilities, view: <Placeholder title="Capabilities" /> },
  { id: 'messaging', label: 'Messaging', icon: I.messaging, view: <Placeholder title="Messaging" /> },
  { id: 'inbox', label: 'Inbox', icon: I.inbox, view: <Placeholder title="Inbox" /> },
  { id: 'artifacts', label: 'Artifacts', icon: I.artifacts, view: <Placeholder title="Artifacts" /> },
  { id: 'scheduled', label: 'Scheduled jobs', icon: I.scheduled, view: <Placeholder title="Scheduled jobs" /> }
]
