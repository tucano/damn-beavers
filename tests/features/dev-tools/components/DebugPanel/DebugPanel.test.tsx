import { DEBUG_BERRIES, DEBUG_MUD, DEBUG_SCIENCE, DEBUG_SPEED, DEBUG_WOOD } from '@/config/runtime';
import { BERRY_CONSUMPTION_PER_TICK, BERRY_CAPACITY, SAWMILL_LEVELS, SCIENCE_CAPACITY, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { DebugPanel } from '@/features/dev-tools/components/DebugPanel/DebugPanel';
import { useBerryStore, useCapacityStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryBushStore } from '@/store/berryBushStore';

import { useTimeStore } from '@/store/timeStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useLogStore } from '@/store/logStore';
import { useProjectStore } from '@/store/projectStore';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Settings2: () => <div data-testid="settings-icon" />,
}));

function openResetDialog() {
    const dialog = screen.getAllByRole('dialog', { hidden: true }).find(
        element => within(element).queryByText('Erase Colony')
    )!;
    // jsdom omits the native dialog methods.
    Object.assign(dialog, {
        showModal: () => dialog.setAttribute('open', ''),
        close: () => dialog.removeAttribute('open'),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset All' }));
    return screen.getByRole('dialog', { name: 'Reset All' });
}

describe('DebugPanel Component', () => {
    afterEach(() => { vi.restoreAllMocks(); });

    beforeEach(() => {
        useTimeStore.getState().reset();
        useLodgeStore.getState().reset();
        useLogStore.getState().reset();
        useBerryStore.setState({ berries: 0 });
        useBeaverStore.setState({ beavers: [] });
        useWoodStore.setState({ wood: 0 });
        useMudStore.setState({ mud: 0 });
        useBerryBushStore.setState({ berryBushes: 0 });
        useCapacityStore.getState().reset();
        useProjectStore.getState().reset();
    });

    it('renders all buttons', () => {
        render(<DebugPanel />);
        expect(screen.getByRole('button', { name: /\+ Beaver/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: `+${DEBUG_WOOD} Wood` })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Reset All/i })).toBeInTheDocument();
    });

    it('downloads the colony as JSON from the Debug Panel', () => {
        vi.useFakeTimers();
        const createObjectURL = vi.fn(() => 'blob:save');
        const revokeObjectURL = vi.fn();
        vi.stubGlobal('URL', class extends URL {
            static createObjectURL = createObjectURL;
            static revokeObjectURL = revokeObjectURL;
        });
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
            expect(this.download).toBe('damn-beavers-save.json');
            expect(this.href).toBe('blob:save');
        });
        try {
            render(<DebugPanel />);
            const save = within(screen.getByRole('group', { name: 'Game Save' }));
            expect(save.getByRole('button', { name: 'Import Save' })).toBeVisible();
            fireEvent.click(save.getByRole('button', { name: 'Export Save' }));
            expect(createObjectURL).toHaveBeenCalledWith(expect.objectContaining({ type: 'application/json' }));
            expect(click).toHaveBeenCalledOnce();
            vi.runOnlyPendingTimers();
            expect(revokeObjectURL).toHaveBeenCalledWith('blob:save');
        } finally {
            vi.unstubAllGlobals();
            vi.useRealTimers();
        }
    });

    it('adds beavers when "+ Beaver" button is clicked', () => {
        render(<DebugPanel />);
        const button = screen.getByRole('button', { name: /\+ Beaver/i });
        fireEvent.click(button);
        expect(button).toHaveAccessibleDescription(/ignores housing capacity/i);
        expect(useLodgeStore.getState().lodges).toBe(0);
        expect(useBeaverStore.getState().beavers).toHaveLength(1);
    });

    it('adds the displayed amounts and toggles acceleration', () => {
        render(<DebugPanel />);
        const button = screen.getByRole('button', { name: `+${DEBUG_WOOD} Wood` });
        fireEvent.click(button);
        expect(useWoodStore.getState().wood).toBe(DEBUG_WOOD);
        fireEvent.click(screen.getByRole('button', { name: `+${DEBUG_BERRIES} Berries` }));
        expect(useBerryStore.getState().berries).toBe(Math.min(DEBUG_BERRIES, BERRY_CAPACITY));
        fireEvent.click(screen.getByRole('button', { name: `${DEBUG_SPEED}x Speed` }));
        expect(useTimeStore.getState().timeMultiplier).toBe(DEBUG_SPEED);
        fireEvent.click(screen.getByRole('button', { name: '1x Speed' }));
        expect(useTimeStore.getState().timeMultiplier).toBe(1);
        expect(useLogStore.getState().logs.map(log => log.event)).toEqual([
            { kind: 'speedChanged', previous: DEBUG_SPEED, current: 1 },
            { kind: 'speedChanged', previous: 1, current: DEBUG_SPEED },
        ]);
    });

    it('adds mud and grants science up to its storage capacity', () => {
        render(<DebugPanel />);
        fireEvent.click(screen.getByRole('button', { name: `+${DEBUG_MUD} Mud` }));
        expect(useMudStore.getState().mud).toBe(DEBUG_MUD);
        const science = screen.getByRole('button', { name: `+${DEBUG_SCIENCE} Science` });
        fireEvent.click(science);
        expect(useProjectStore.getState()).toMatchObject({ science: DEBUG_SCIENCE, workshop: true, survey: SURVEY_WORK });
        for (let i = 0; i < SCIENCE_CAPACITY / DEBUG_SCIENCE; i++) fireEvent.click(science);
        expect(useProjectStore.getState().science).toBe(SCIENCE_CAPACITY);
    });

    it('adds buildings and upgrades without spending resources', () => {
        render(<DebugPanel />);
        const buildings = within(screen.getByRole('group', { name: 'Buildings' }));
        const click = (name: string) => fireEvent.click(buildings.getByRole('button', { name }));
        expect(buildings.getByRole('button', { name: 'Protect Bush' })).toBeDisabled();
        click('+ Berry Bush');
        click('Build Lodge');
        click('Build Workshop');
        click('Protect Bush');
        click('Build Sawmill');
        for (let level = 1; level < SAWMILL_LEVELS; level++) click('Upgrade Sawmill');
        expect(buildings.getByRole('button', { name: 'Upgrade Sawmill' })).toBeDisabled();
        click('Build Food Store');
        for (const storage of ['Berry Store', 'Wood Pile', 'Mud Pit', 'Library']) click('+ ' + storage);

        expect(useBerryBushStore.getState().berryBushes).toBe(1);
        expect(useLodgeStore.getState().lodges).toBe(1);
        expect(useProjectStore.getState()).toMatchObject({
            workshop: true, survey: SURVEY_WORK, protectedBushes: 1, sawmill: SAWMILL_LEVELS, storage: true, science: 0,
        });
        expect(useCapacityStore.getState().buildings).toEqual({ berries: 1, wood: 1, mud: 1, science: 1 });
        expect(useBerryStore.getState().berries).toBe(0);
        expect(useWoodStore.getState().wood).toBe(0);
        expect(useMudStore.getState().mud).toBe(0);
        expect(useLogStore.getState().logs).toEqual([]);
    });

    it('resets the colony only after confirming in the Reset All dialog', () => {
        useTimeStore.setState({ ticks: 55, days: 5, isPaused: true, timeMultiplier: DEBUG_SPEED });
        useLodgeStore.setState({ lodges: 3 });
        useLogStore.getState().addLog('Old colony');
        useBerryStore.setState({ berries: 10 });
        useBeaverStore.setState({ beavers: [{ name: 'Test', age: 0, health: 100, birthday: 0 }] });
        useWoodStore.setState({ wood: 10 });
        useMudStore.setState({ mud: 10 });
        useBerryBushStore.setState({ berryBushes: 5 });
        useProjectStore.setState({ workshop: true });

        render(<DebugPanel />);
        const dialog = openResetDialog();
        expect(useBerryStore.getState().berries).toBe(10);
        fireEvent.click(within(dialog).getByRole('button', { name: 'Erase Colony' }));

        expect(dialog).not.toHaveAttribute('open');
        expect(useBerryStore.getState().berries).toBe(0);
        expect(useBeaverStore.getState().beavers).toHaveLength(0);
        expect(useWoodStore.getState().wood).toBe(0);
        expect(useMudStore.getState().mud).toBe(0);
        expect(useBerryBushStore.getState().berryBushes).toBe(0);
        expect(useLodgeStore.getState().lodges).toBe(0);
        expect(useProjectStore.getState().workshop).toBe(false);
        expect(useTimeStore.getState()).toMatchObject({ ticks: 0, days: 0, isPaused: false, timeMultiplier: 1 });
        expect(useLogStore.getState().logs.map(log => log.message)).toEqual([
            'A new colony was founded with no residents.',
        ]);
    });

    it.each(['Reset Time', 'Reset All'])('leaves the colony untouched when cancelling %s', label => {
        useTimeStore.setState({ ticks: 53, days: 5, isPaused: true, timeMultiplier: DEBUG_SPEED });
        useBeaverStore.getState().addBeavers(1);
        useBerryStore.setState({ berries: 88 });
        const stores = [useTimeStore, useBeaverStore, useBerryStore, useWoodStore,
            useMudStore, useLodgeStore, useBerryBushStore, useLogStore, useProjectStore, useCapacityStore];
        const before = stores.map(store => store.getState());
        render(<DebugPanel />);
        if (label === 'Reset All') {
            const dialog = openResetDialog();
            fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
            expect(dialog).not.toHaveAttribute('open');
        } else {
            const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
            fireEvent.click(screen.getByRole('button', { name: label }));
            expect(confirm).toHaveBeenCalledOnce();
        }
        stores.forEach((store, index) => expect(store.getState()).toBe(before[index]));
    });

    it.each([true, false])('rewinds only the calendar and rebases birthdays when paused is %s', isPaused => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        useTimeStore.setState({ ticks: 457, days: 45, isPaused, timeMultiplier: DEBUG_SPEED });
        const worker = { name: 'Ash', age: 12, birthday: 33, job: 'woodGnawer' as const, health: 77.5 };
        useBeaverStore.getState().setBeavers([worker]);
        useBerryStore.setState({ berries: 80 });
        useLodgeStore.setState({ lodges: 2 });
        useLogStore.getState().addLog('Old entry');
        render(<DebugPanel />);
        fireEvent.click(screen.getByRole('button', { name: 'Reset Time' }));
        expect(useTimeStore.getState()).toMatchObject({ ticks: 0, days: 0, isPaused, timeMultiplier: DEBUG_SPEED });
        expect(useBeaverStore.getState().beavers).toEqual([{ ...worker, birthday: 0 }]);
        expect(useBerryStore.getState().berries).toBe(80);
        expect(useLodgeStore.getState().lodges).toBe(2);
        expect(useLogStore.getState().logs[0]).toMatchObject({
            tick: 0,
            event: { kind: 'calendarReset', previousTick: 457 },
        });
        expect(useLogStore.getState().logs[1].message).toBe('Old entry');
    });

    it('renders the game constants table', () => {
        render(<DebugPanel />);
        expect(screen.getByRole('table')).not.toBeVisible();
        fireEvent.click(screen.getByText('Game Constants'));
        expect(screen.getByRole('table', { name: 'Game Constants' })).toBeVisible();
        expect(screen.getByText('TICKS_PER_DAY')).toBeInTheDocument();
        expect(screen.getByText('TICKS_PER_DAY').closest('tr')).toHaveTextContent(String(TICKS_PER_DAY));
        expect(screen.getByText('BERRY_CONSUMPTION_PER_TICK')).toBeInTheDocument();
        expect(screen.getByText('BERRY_CONSUMPTION_PER_TICK').closest('tr')).toHaveTextContent(String(BERRY_CONSUMPTION_PER_TICK));
    });
});

it('contains Statistics inside the Debug Panel without a separate collapse control', () => {
    render(<DebugPanel />);
    const statistics = screen.getByRole('region', { name: 'Statistics' });
    const panel = screen.getByRole('heading', { name: 'Debug Panel' }).closest('.game-panel');
    expect(panel).toContainElement(statistics);
    expect(screen.queryByRole('button', { name: /Collapse Statistics/ })).not.toBeInTheDocument();
});
