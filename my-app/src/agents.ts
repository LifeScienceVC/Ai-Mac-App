/* YOUR AGENTS. One entry = one row in the Bots tab, one chat, one screen panel.
   `screenUrl` is what the right-hand panel embeds: the agent's VM desktop (noVNC / KasmVNC / any
   web view of its computer). Leave it empty and the panel offers a field to paste one in. */
export interface Agent {
  id: string
  name: string
  color: string
  preview: string
  screenUrl?: string
  /** This agent's Hermes API server (gateway api_server, default port 8642). */
  baseUrl?: string
}

export const DEFAULT_HERMES_URL = 'http://127.0.0.1:8642/v1'

export const agents: Agent[] = [
  { id: 'ea', name: 'Executive Assistant', color: '#16a394', preview: 'Whenever you’re done on that…' },
  { id: 'content', name: 'Content Strategy', color: '#e5484d', preview: 'Don’t clear your agents. There…' },
  { id: 'research', name: 'Research', color: '#f5a524', preview: 'Daily briefing' },
  { id: 'outreach', name: 'Outreach', color: '#0053fd', preview: 'Stopped. The recurring…' }
]
