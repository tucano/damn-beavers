import { useMessages } from '@/i18n';
import { LanguageSelect } from '@/components/common/LanguageSelect/LanguageSelect';
import { recoveredSaves } from '@/saves/saveStorage';

export type StartupError = 'busy' | 'locks' | 'read' | 'version' | 'openError'

export function StartupMessage({ reason }: { reason: StartupError }) {
  const t = useMessages()
  return (
    <main className="max-w-lg mx-auto p-8 space-y-4">
      <h1 className="font-display text-2xl font-semibold">Damn Beavers</h1>
      <p role="alert">{t[reason]}</p>
      <button className="rounded-lg bg-gold px-4 py-2 font-semibold text-gold-ink" onClick={() => location.reload()}>
        {t.retry}
      </button>
      <LanguageSelect />
    </main>
  )
}

export function RecoveryNotice() {
  const t = useMessages()
  const damaged = Object.keys(recoveredSaves)
  if (!damaged.length) return null
  return (
    <aside role="alert" className="bg-gold text-gold-ink p-3 text-center">
      {t.recovered(damaged.join(', '))}{' '}
      <a className="underline" download="damn-beavers-recovery.json"
        href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(recoveredSaves))}>
        {t.download}
      </a>
    </aside>
  )
}
