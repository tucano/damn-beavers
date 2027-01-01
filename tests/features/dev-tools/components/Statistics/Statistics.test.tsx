import { BERRY_CONSUMPTION_PER_TICK, HEALTH_RECOVERY_PER_TICK, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { Statistics } from '@/features/dev-tools/components/Statistics/Statistics';
import { useBerryStore, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useProjectStore } from '@/store/projectStore';
import { useTimeStore } from '@/store/timeStore';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Settings2: () => <div data-testid="settings-icon" />,
}));

describe('Statistics Component', () => {
    it('shows usable resources and hides stored mud', () => {
        // Set initial states
        useBerryStore.setState({ berries: 10 });
        useBeaverStore.setState({ beavers: [{ name: 'Justin', age: 2, health: 100, birthday: 0 }] });
        useWoodStore.setState({ wood: 50 });
        useMudStore.setState({ mud: 20 });

        render(<Statistics />);

        expect(screen.getByText('Population')).toBeInTheDocument();
        expect(screen.getByTestId('beaver-count-stats')).toHaveTextContent('1');

        expect(screen.getByText('Total Berries')).toBeInTheDocument();
        expect(screen.getByTestId('berry-count-stats')).toHaveTextContent('10');

        expect(screen.getByText('Total Wood')).toBeInTheDocument();
        expect(screen.getByTestId('wood-count-stats')).toHaveTextContent('50');

        expect(screen.queryByText(/mud/i)).not.toBeInTheDocument();
        expect(screen.queryByTestId('mud-count-stats')).not.toBeInTheDocument();

        expect(screen.getByText('Berry Fields')).toBeInTheDocument();
        expect(screen.getByTestId('berry-field-count-stats')).toHaveTextContent('0');
    });

    it('renders berry fields count when updated', () => {
        useBerryFieldStore.setState({ berryFields: 5 });
        render(<Statistics />);
        expect(screen.getByTestId('berry-field-count-stats')).toHaveTextContent('5');
    });
});

it('shows daily production, demand and a warning when fields cannot feed the colony', () => {
    useBerryStore.setState({ berries: 0 });
    useBerryFieldStore.setState({ berryFields: 1 });
    useBeaverStore.setState({ beavers: [{ name: 'Ash', age: 0, health: 100, birthday: 0 }] });
    render(<Statistics />);
    expect(screen.getByText('+3.15 − 8.50')).toBeInTheDocument();
    expect(screen.getByText('-5.35')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Food shortage');
});

it('distinguishes reserves from a partial ration after the next harvest', () => {
    useBerryFieldStore.setState({ berryFields: 5 });
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBerryStore.setState({ berries: 0.13 });
    const { unmount } = render(<Statistics />);
    expect(screen.getByRole('status')).toHaveTextContent('Using berry reserves');
    expect(screen.queryByRole('alert')).toBeNull();
    unmount();
    useBerryStore.setState({ berries: 0.12 });
    render(<Statistics />);
    expect(screen.getByRole('alert')).toHaveTextContent('Each beaver will receive 99.71% of a full ration and lose 0.001 health next tick');
});

it('forecasts recovery only for injured beavers with a complete next meal', () => {
    useBerryFieldStore.getState().reset();
    useBeaverStore.getState().setBeavers([{ name: 'Ash', age: 0, health: 80, birthday: 0 }]);
    useBerryStore.setState({ berries: BERRY_CONSUMPTION_PER_TICK });
    const { unmount } = render(<Statistics />);
    expect(screen.getByText(`recover up to ${HEALTH_RECOVERY_PER_TICK} health next tick`, { exact: false })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Using berry reserves');
    unmount();
    useBerryStore.setState({ berries: BERRY_CONSUMPTION_PER_TICK - 0.001 });
    render(<Statistics />);
    expect(screen.queryByText(/recover up to/)).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Food shortage');
});

it('uses stored food and the next season when forecasting arrivals', () => {
    const springStart = WINTER_DAYS * TICKS_PER_DAY;
    useTimeStore.setState({ days: WINTER_DAYS - 1, ticks: springStart - 2 });
    useBerryFieldStore.setState({ berryFields: 1 });
    useBerryStore.setState({ berries: 0 });
    useLodgeStore.setState({ lodges: 1 });
    useProjectStore.setState({ stored: 1.4 });
    useBeaverStore.getState().setBeavers([{ name: 'Ash', age: 0, health: 100, birthday: 0 }]);

    render(<Statistics />);
    expect(screen.getByText('Loose Berries')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Using berry reserves');
    expect(screen.getByText(/Arrivals paused/)).toBeVisible();

    act(() => useTimeStore.setState({ ticks: springStart - 1 }));
    expect(screen.queryByText(/Arrivals paused/)).not.toBeInTheDocument();
    expect(screen.getByText('+3.15 − 8.50')).toBeVisible();
});
