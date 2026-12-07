export interface ClaudeSession { id: string; title: string; cwd: string; updated: number }
export interface Msg { role: 'user' | 'assistant'; text: string }
export type RunEvent = { delta?: string; session?: string; done?: boolean; error?: string }

interface Bridge {
  claudeList(): Promise<ClaudeSession[]>
  claudeHistory(id: string): Promise<Msg[]>
  run(kind: 'claude' | 'hermes', req: Record<string, unknown>, on: (e: RunEvent) => void): () => void
}

/** Only the Mac app has a bridge; in a plain browser tab these features say so instead of failing. */
export const bridge: Bridge | undefined = (window as unknown as { bridge?: Bridge }).bridge
export const NO_BRIDGE = 'Open this in the Mac app (npm run app:dev). A browser tab cannot reach Claude Code or Hermes.'
