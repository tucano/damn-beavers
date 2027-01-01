import { RecoveryNotice, StartupMessage, type StartupError } from './features/saves/components/StartupMessages'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import { runSaveSession } from './saves/saveSession'
import { closeSaves, useSaveError } from './saves/saveStorage'

const root = createRoot(document.getElementById('root')!)
let closed = false
let stopProgression: (() => void) | undefined
window.addEventListener('pagehide', () => {
  closed = true
  stopProgression?.()
  root.unmount()
  closeSaves()
}, { once: true })
window.addEventListener('pageshow', event => {
  // A page restored from the back/forward cache no longer owns the lock.
  if (event.persisted) window.location.reload()
})

function showMessage(reason: StartupError) {
  root.render(<StartupMessage reason={reason} />)
}

void runSaveSession(navigator.locks, async () => {
  const [{ default: Home }, { trackVillageProgression }] = await Promise.all([
    import('./pages/Home/Home'),
    import('./features/village/villageProgression'),
  ])
  if (closed) return
  const saveError = useSaveError.getState()
  if (saveError === 'read' || saveError === 'version') {
    showMessage(saveError)
    return
  }
  stopProgression = trackVillageProgression()
  root.render(
    <StrictMode>
      <RecoveryNotice />
      <Home />
    </StrictMode>,
  )
}, reason => showMessage(reason === 'busy' ? 'busy' : 'locks')).catch(error => {
  console.error(error)
  showMessage('openError')
})
