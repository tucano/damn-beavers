import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { runSaveSession } from './store/saveSession'
import { closeSaves, recoveredSaves, useSaveError } from './store/saveStorage'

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

function showMessage(message: string) {
  root.render(
    <main className="max-w-lg mx-auto p-8 space-y-4">
      <h1 className="text-xl font-bold">Damn Beavers</h1>
      <p role="alert">{message}</p>
      <button className="bg-blue-800 rounded px-4 py-2" onClick={() => location.reload()}>
        Try again
      </button>
    </main>,
  )
}

void runSaveSession(navigator.locks, async () => {
  const { default: Home } = await import('./pages/Home')
  if (closed) return
  if (useSaveError.getState() === 'read') {
    showMessage('Cannot read the colony save. Allow site storage and try again. Your saved data has not been overwritten.')
    return
  }
  const damaged = Object.keys(recoveredSaves)
  root.render(
    <StrictMode>
      {damaged.length > 0 && (
        <aside role="alert" className="bg-amber-100 text-gray-900 p-3 text-center">
          Recovered your colony. Some data could not be restored ({damaged.join(', ')}).{' '}
          <a className="underline" download="damn-beavers-recovery.json"
            href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(recoveredSaves))}>
            Download original records
          </a>
        </aside>
      )}
      <Home />
    </StrictMode>,
  )
}, reason => showMessage(reason === 'busy'
  ? 'Another tab controls this colony. Close that tab, then try again to load its latest save.'
  : 'Safe saving requires Web Locks. Open the game over HTTPS or localhost in a supported browser.'
)).catch(error => {
  console.error(error)
  showMessage('Could not open the colony safely. Please try again.')
})
