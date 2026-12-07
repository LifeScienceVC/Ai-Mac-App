import type { ReactNode } from 'react'

import { Icons } from './icons'

/* ADD YOUR OWN: append an entry here and it appears in the rail, the sidebar panel and the router.
   `view` is the stage content. Everything else in the app is frame. */
export interface Page {
  id: string
  label: string
  icon: ReactNode
  view: ReactNode
}

function Blank({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="blank">
      <h1>{title}</h1>
      <p>{hint}</p>
    </div>
  )
}

export const pages: Page[] = [
  { id: 'home', label: 'Home', icon: Icons.home, view: <Blank title="Blank canvas" hint="// EDIT src/pages.tsx" /> },
  { id: 'workspace', label: 'Workspace', icon: Icons.grid, view: <Blank title="Workspace" hint="// NOTHING HERE YET" /> }
]
