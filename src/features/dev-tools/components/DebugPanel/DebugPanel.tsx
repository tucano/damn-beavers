import { useId, useRef } from 'react';
import { Settings2 } from 'lucide-react';
import { Panel } from '@/components/common/Panel/Panel';
import { DEFAULT_GAME_CONFIG, SAWMILL_LEVELS } from '@/config/game';
import { DEBUG_BERRIES, DEBUG_MUD, DEBUG_SCIENCE, DEBUG_SPEED, DEBUG_WOOD } from '@/config/runtime';
import {
    addDebugBerryField, addDebugFoodStore, addDebugLodge, addDebugSawmillLevel, addDebugStorage,
    addDebugWorkshop, grantDebugMud, grantDebugScience, protectDebugField, resetCalendar, resetColony, toggleDebugSpeed,
} from '@/features/dev-tools/debugCommands';
import { Statistics } from '@/features/dev-tools/components/Statistics/Statistics';
import { useMessages } from '@/i18n';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useProjectStore } from '@/store/projectStore';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useTimeStore } from '@/store/timeStore';
import { resources } from '@/utils/storage';

const button = 'rounded-md border px-2 py-1 text-xs font-semibold';
const neutral = 'border-line bg-raised text-ink enabled:hover:bg-line disabled:opacity-50';
const danger = 'border-danger/60 bg-danger/10 text-danger hover:bg-danger/20';
const row = 'flex flex-wrap gap-1.5';
const legend = 'pr-2 text-xs font-semibold text-muted';

export function DebugPanel() {
    const t = useMessages();
    const addBeavers = useBeaverStore(state => state.addBeavers);
    const adjustBerries = useBerryStore(state => state.adjustBalance);
    const adjustWood = useWoodStore(state => state.adjustBalance);
    const timeMultiplier = useTimeStore(state => state.timeMultiplier);
    const fields = useBerryFieldStore(state => state.berryFields);
    const { workshop, sawmill, storage, protectedFields } = useProjectStore();
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descriptionId = useId();
    const housingHintId = useId();
    const buildingHintId = useId();
    const accelerated = timeMultiplier === DEBUG_SPEED;
    const buildings = [
        { label: '+ ' + t.field, action: addDebugBerryField },
        { label: t.buildLodge, action: addDebugLodge },
        { label: t.workshop, action: addDebugWorkshop, disabled: workshop },
        { label: t.protect, action: protectDebugField, disabled: protectedFields >= fields },
        { label: sawmill ? t.upgrade : t.sawmill, action: addDebugSawmillLevel, disabled: sawmill >= SAWMILL_LEVELS },
        { label: t.buildStore, action: addDebugFoodStore, disabled: storage },
        ...resources.map(resource => ({ label: '+ ' + t.storageNames[resource], action: () => addDebugStorage(resource) })),
    ];

    return (
        <Panel panelId="debug-panel" title={t.debug} icon={Settings2}>
            <div className="space-y-2.5">
                <Statistics />
                <div>
                    <div className={row}>
                        <button type="button" onClick={() => addBeavers(1)} aria-describedby={housingHintId}
                            className={`${button} ${neutral}`}>
                            {t.addBeaver}
                        </button>
                        <button type="button" onClick={toggleDebugSpeed}
                            className={`${button} ${accelerated ? 'border-gold/50 bg-gold/10 text-gold hover:bg-gold/20' : neutral}`}>
                            {accelerated ? t.normal : t.fast}
                        </button>
                    </div>
                    <p id={housingHintId} className="mt-1 text-xs text-muted">{t.ignoreHousing}</p>
                </div>

                <fieldset className="border-t border-line pt-1.5">
                    <legend className={legend}>{t.debugResources}</legend>
                    <div className={row}>
                        <button type="button" onClick={() => adjustBerries(DEBUG_BERRIES)} className={`${button} ${neutral}`}>
                            {t.addBerries}
                        </button>
                        <button type="button" onClick={() => adjustWood(DEBUG_WOOD)} className={`${button} ${neutral}`}>
                            {t.addWood}
                        </button>
                        <button type="button" onClick={grantDebugMud} className={`${button} ${neutral}`}>
                            +{DEBUG_MUD} {t.mud}
                        </button>
                        <button type="button" onClick={grantDebugScience} aria-describedby={buildingHintId}
                            className={`${button} ${neutral}`}>
                            +{DEBUG_SCIENCE} {t.science}
                        </button>
                    </div>
                </fieldset>

                <fieldset className="border-t border-line pt-1.5" aria-describedby={buildingHintId} data-debug-buildings>
                    <legend className={legend}>{t.debugBuildings}</legend>
                    <div className={row}>
                        {buildings.map(({ label, action, disabled }) => (
                            <button key={label} type="button" onClick={action} disabled={disabled}
                                className={`${button} ${neutral}`}>
                                {label}
                            </button>
                        ))}
                    </div>
                    <p id={buildingHintId} className="mt-1 text-xs text-muted">{t.debugBuildingHint}</p>
                </fieldset>

                <fieldset className="border-t border-line pt-1.5">
                    <legend className={legend}>{t.reset}</legend>
                    <div className={row}>
                        <button type="button"
                            onClick={() => {
                                if (window.confirm(t.confirmTime)) resetCalendar();
                            }}
                            className={`${button} border-gold/60 text-gold hover:bg-gold/10`}>
                            {t.resetTime}
                        </button>
                        <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
                            className={`${button} ${danger}`}>
                            {t.resetAll}
                        </button>
                    </div>
                    <p className="mt-1 text-xs text-muted">{t.resetHint}</p>
                </fieldset>

                <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
                    className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-4 text-ink shadow-xl backdrop:bg-black/60">
                    <h3 id={titleId} className="text-base font-semibold">{t.resetAll}</h3>
                    <p id={descriptionId} className="mt-2 text-sm text-muted">{t.confirmAll}</p>
                    <div className={`mt-4 justify-end ${row}`}>
                        <button type="button" className={`${button} ${neutral}`} onClick={() => dialog.current?.close()}>
                            {t.resetCancel}
                        </button>
                        <button type="button" className={`${button} ${danger}`} onClick={() => {
                            dialog.current?.close();
                            resetColony();
                        }}>
                            {t.resetConfirm}
                        </button>
                    </div>
                </dialog>

                <details>
                    <summary className="cursor-pointer rounded-md py-1 text-xs font-semibold text-muted">{t.constants}</summary>
                    <div className="max-h-48 overflow-auto rounded-md border border-line" role="region" aria-label={t.constants} tabIndex={0}>
                        <table className="w-full text-left text-xs leading-tight text-muted" aria-label={t.constants}>
                            <thead className="sticky top-0 bg-raised uppercase text-muted">
                                <tr>
                                    <th className="px-2 py-1">{t.name}</th>
                                    <th className="px-2 py-1">{t.value}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {Object.entries(DEFAULT_GAME_CONFIG).map(([key, value]) => (
                                    <tr key={key} className="hover:bg-inset">
                                        <td className="px-2 py-0.5 tabular-nums">{key}</td>
                                        <td className="px-2 py-0.5 tabular-nums">{t.decimal(value)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
            </div>
        </Panel>
    );
}
