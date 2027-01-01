import { RecoveryNotice, StartupMessage, type StartupError } from './features/saves/components/StartupMessages'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import { runSaveSession } from './store/saveSession'
import { closeSaves, useSaveError } from './store/saveStorage'

const root = createRoot(document.getElementById('root')!)
let closed = false
window.addEventListener('pagehide', () => {
  closed = true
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
  const { default: Home } = await import('./pages/Home/Home')
  if (closed) return
  if (useSaveError.getState() === 'read') {
    showMessage('read')
    return
  }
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
