import { DEBUG_BERRIES, DEBUG_SPEED, DEBUG_WOOD } from '@/config/runtime';
import { BERRY_CONSUMPTION_PER_TICK, BERRY_CAPACITY, TICKS_PER_DAY } from '@/config/game';
import { usePanelPreferences } from '@/store/panelPreferences';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DebugPanel } from '@/features/dev-tools/components/DebugPanel/DebugPanel';
import { useBerryStore } from '@/store/useBerryStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useMudStore } from '@/store/useMudStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';

import { useTimeStore } from '@/store/useTimeStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useLogStore } from '@/store/useLogStore';

beforeEach(() => {
  usePanelPreferences.setState({ overrides: [] });
});

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Settings2: () => <div data-testid="settings-icon" />,
}));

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
        useBerryFieldStore.setState({ berryFields: 0 });
    });

    it('renders all buttons', () => {
        render(<DebugPanel />);
        expect(screen.getByRole('button', { name: /\+ Beaver/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: `+${DEBUG_WOOD} Wood` })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Reset All/i })).toBeInTheDocument();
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
    });

    it('hides the unused mud action even for a saved balance', () => {
        useMudStore.setState({ mud: 10 });
        render(<DebugPanel />);
        expect(screen.queryByRole('button', { name: /mud/i })).not.toBeInTheDocument();
        expect(useMudStore.getState().mud).toBe(10);
    });

    it('resets all resources when "Reset All" button is clicked', () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        useTimeStore.setState({ ticks: 55, days: 5, isPaused: true, timeMultiplier: DEBUG_SPEED });
        useLodgeStore.setState({ lodges: 3 });
        useLogStore.getState().addLog('Old colony');
        useBerryStore.setState({ berries: 10 });
        useBeaverStore.setState({ beavers: [{ name: 'Test', age: 0, health: 100, birthday: 0 }] });
        useWoodStore.setState({ wood: 10 });
        useMudStore.setState({ mud: 10 });
        useBerryFieldStore.setState({ berryFields: 5 });

        render(<DebugPanel />);
        const button = screen.getByRole('button', { name: /Reset All/i });
        fireEvent.click(button);

        expect(useBerryStore.getState().berries).toBe(0);
        expect(useBeaverStore.getState().beavers).toHaveLength(0);
        expect(useWoodStore.getState().wood).toBe(0);
        expect(useMudStore.getState().mud).toBe(0);
        expect(useBerryFieldStore.getState().berryFields).toBe(0);
        expect(useLodgeStore.getState().lodges).toBe(0);
        expect(useTimeStore.getState()).toMatchObject({ ticks: 0, days: 0, isPaused: false, timeMultiplier: 1 });
        expect(useLogStore.getState().logs.map(log => log.message)).toEqual([
            'System initialized.', 'Welcome to your new colony, Overseer.',
        ]);
    });

    it.each(['Reset Time', 'Reset All'])('leaves the colony untouched when cancelling %s', label => {
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
        useTimeStore.setState({ ticks: 53, days: 5, isPaused: true, timeMultiplier: DEBUG_SPEED });
        useBeaverStore.getState().addBeavers(1);
        useBerryStore.setState({ berries: 88 });
        const stores = [useTimeStore, useBeaverStore, useBerryStore, useWoodStore,
            useMudStore, useLodgeStore, useBerryFieldStore, useLogStore];
        const before = stores.map(store => store.getState());
        render(<DebugPanel />);
        fireEvent.click(screen.getByRole('button', { name: label }));
        expect(confirm).toHaveBeenCalledOnce();
        stores.forEach((store, index) => expect(store.getState()).toBe(before[index]));
    });

    it.each([true, false])('rewinds only the calendar and rebases birthdays when paused is %s', isPaused => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        useTimeStore.setState({ ticks: 457, days: 45, isPaused, timeMultiplier: DEBUG_SPEED });
        const worker = { name: 'Ash', age: 12, birthday: 33, job: 'woodGnawer', health: 77.5 };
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
