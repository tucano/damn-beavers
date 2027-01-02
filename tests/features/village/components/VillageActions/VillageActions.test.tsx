import { useBeaverStore } from '@/store/beaverStore';
import { useProgressionStore } from '@/store/progressionStore';
import { useTimeStore } from '@/store/timeStore';
import { DAYS_IN_YEAR, TICKS_PER_DAY, WINTER_DAYS, WOOD_CAPACITY } from '@/config/game';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { VillageActions } from '@/features/village/components/VillageActions/VillageActions';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useBerryBushStore } from '@/store/berryBushStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { trackVillageProgression } from '@/features/village/villageProgression';

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Pickaxe: () => <div data-testid="pickaxe-icon" />,
    Barrel: () => <div data-testid="barrel-icon" />,
    Wheat: () => <div data-testid="wheat-icon" />,
    TreePine: () => <div data-testid="tree-pine-icon" />,
    Mountain: () => <div data-testid="mountain-icon" />,
    Home: () => <div data-testid="home-icon" />,
}));

let stopProgression: () => void;
afterEach(() => stopProgression());

beforeEach(() => {
    useProgressionStore.getState().reset();
    useBeaverStore.getState().reset();
    useBerryStore.getState().reset();
    useWoodStore.getState().reset();
    useBerryBushStore.getState().reset();
    useLodgeStore.getState().reset();
    stopProgression = trackVillageProgression();
});

describe('VillageActions Component', () => {
    beforeEach(() => {
        useBerryStore.setState({ berries: 0 });
        useWoodStore.setState({ wood: 0 });
        useBerryBushStore.setState({ berryBushes: 0 });
        useLodgeStore.setState({ lodges: 0 });
    });

    it('renders the "Gather Berries" button', () => {
        render(<VillageActions />);
        expect(screen.getByText('Gather Berries')).toBeInTheDocument();
        expect(screen.getByText('+1 Berry')).toBeInTheDocument();
    });

    it('updates balances after "Gather Berries"', () => {
        render(<VillageActions />);
        fireEvent.click(screen.getByRole('button', { name: /Gather Berries/i }));
        expect(useBerryStore.getState().berries).toBe(1);
    });

    it('hides "Gnaw Wood" even with bushes when berries are insufficient', () => {
        useBerryBushStore.setState({ berryBushes: 1 });
        useBerryStore.setState({ berries: 50 });
        render(<VillageActions />);
        expect(screen.queryByRole('button', { name: /gnaw wood/i })).not.toBeInTheDocument();
    });

    it('enables "Gnaw Wood" button when berries are sufficient', () => {
        useBerryStore.setState({ berries: 100 });
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /gnaw wood/i });
        expect(button).not.toBeDisabled();
    });

    it('updates balances after "Gnaw Wood"', () => {
        useBerryStore.setState({ berries: 100 });
        render(<VillageActions />);
        fireEvent.click(screen.getByRole('button', { name: /Gnaw Wood/i }));
        expect(useBerryStore.getState().berries).toBe(0);
        expect(useWoodStore.getState().wood).toBe(1);
        expect(screen.getByRole('button', { name: /Build Lodge/ })).toHaveTextContent('1 / 50 Wood');
    });

    it('shows the cost and protected balance, then converts the surplus in one click', async () => {
        await act(async () => { useBerryStore.setState({ berries: 5190.25 }); });
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /Convert surplus/ });
        expect(button).toHaveTextContent('+50 Wood');
        expect(button).toHaveAccessibleDescription(/Spend 5000 berries.*190 berries/);
        expect(screen.getByText('After conversion: 190.25 berries left')).toBeVisible();
        fireEvent.click(button);
        expect(useWoodStore.getState().wood).toBe(50);
        expect(useBerryStore.getState().berries).toBe(190.25);
        expect(screen.getByRole('button', { name: /Convert surplus/ })).toBeDisabled();
        expect(screen.queryByText(/After conversion:/)).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Build Lodge/ })).toHaveTextContent('50 / 50 Wood');
        expect(screen.getByRole('button', { name: /Gnaw Wood/ })).toBeEnabled();
    });

    it('updates the threshold for additional housing and fractional balances', async () => {
        await act(async () => { useBerryStore.setState({ berries: 479.999 }); });
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /Convert surplus/ });
        expect(button).toHaveTextContent('+2 Wood');
        act(() => { useLodgeStore.setState({ lodges: 2 }); });
        expect(screen.getByRole('button', { name: /Convert surplus/ })).toBeDisabled();
        expect(button).toHaveAccessibleDescription(/Requires 480 berries.*380 berries/);
        act(() => { useBerryStore.setState({ berries: 480 }); });
        const available = screen.getByRole('button', { name: /Convert surplus/ });
        expect(available).toHaveAccessibleDescription(/Spend 100 berries.*380 berries/);
        fireEvent.click(available);
        expect(useBerryStore.getState().berries).toBe(380);
    });

    it('previews the berries left when wood storage limits conversion', async () => {
        await act(async () => {
            useWoodStore.setState({ wood: WOOD_CAPACITY - 1 });
            useBerryStore.setState({ berries: 500.5 });
        });
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /Convert surplus/ });
        expect(button).toHaveTextContent('+1 Wood');
        expect(screen.getByText('After conversion: 400.50 berries left')).toBeVisible();
        fireEvent.click(button);
        expect(useBerryStore.getState().berries).toBe(400.5);
        expect(screen.getByRole('button', { name: /Convert surplus/ })).toBeDisabled();
    });

    it('hides "Berry Bush" when berries are insufficient', () => {
        useBerryStore.setState({ berries: 5 }); // Cost is 10
        render(<VillageActions />);
        expect(screen.queryByRole('button', { name: /berry bush/i })).not.toBeInTheDocument();
    });

    it('enables "Berry Bush" button when berries are sufficient', () => {
        useBerryStore.setState({ berries: 10 }); // Cost is 10
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /berry bush/i });
        expect(button).not.toBeDisabled();
    });

    it('updates balances after "Berry Bush"', () => {
        useBerryStore.setState({ berries: 10 });
        render(<VillageActions />);
        fireEvent.click(screen.getByRole('button', { name: /Berry Bush/i }));
        expect(useBerryStore.getState().berries).toBe(0);
        expect(useBerryBushStore.getState().berryBushes).toBe(1);
    });

    it('disables "Lodge" button when wood is insufficient', () => {
        useWoodStore.setState({ wood: 20 }); // Cost is 50
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /lodge/i });
        expect(button).toBeDisabled();
    });

    it('enables "Lodge" button when wood is sufficient', () => {
        useWoodStore.setState({ wood: 50 }); // Cost is 50
        render(<VillageActions />);
        const button = screen.getByRole('button', { name: /lodge/i });
        expect(button).not.toBeDisabled();
    });

    it('updates balances after "Lodge"', () => {
        useWoodStore.setState({ wood: 50 });
        render(<VillageActions />);
        fireEvent.click(screen.getByRole('button', { name: /Lodge/i }));
        expect(useWoodStore.getState().wood).toBe(0);
        expect(useLodgeStore.getState().lodges).toBe(0);
        expect(screen.getByRole('button', { name: /Build Lodge/ })).toHaveTextContent('Under construction');
    });
});

it('rejects fractional balances below the price even when they round up', () => {
    useBerryBushStore.setState({ berryBushes: 0 });
    useLodgeStore.setState({ lodges: 0 });
    useBerryStore.setState({ berries: 9.999 });
    useWoodStore.setState({ wood: 49.999 });
    render(<VillageActions />);
    expect(screen.queryByRole('button', { name: /Berry Bush/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lodge/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Lodge/ })).toHaveTextContent('49 / 50 Wood');
    useBerryBushStore.getState().plantBerryBush();
    useLodgeStore.getState().buildLodge();
    expect(useBerryStore.getState().berries).toBe(9.999);
    expect(useWoodStore.getState().wood).toBe(49.999);
});

it.each([[WINTER_DAYS - 1, '3.15'], [WINTER_DAYS, '6.30'], [200, '6.30'], [DAYS_IN_YEAR, '1.575']])('previews benefits before buying on day %i', (days, yieldText) => {
    useTimeStore.setState({ days, ticks: days * TICKS_PER_DAY });
    useBerryStore.setState({ berries: 290 });
    useWoodStore.setState({ wood: 1 });
    render(<VillageActions />);
    expect(screen.getByText(`One more bush: +${yieldText} berries/day this season`)).toBeVisible();
    expect(screen.getByRole('button', { name: /Berry Bush/ })).toHaveAccessibleDescription(new RegExp(`${yieldText} berries/day this season`));
    expect(screen.getByRole('button', { name: /Lodge/ })).toHaveAccessibleDescription(/Adds 2 housing places/);
});

it('keeps wood actions hidden after planting until the required berries are available', () => {
    useBerryStore.getState().reset();
    useWoodStore.getState().reset();
    useBerryBushStore.getState().reset();
    useLodgeStore.getState().reset();
    render(<VillageActions />);
    expect(screen.queryByRole('button', { name: /Gnaw Wood/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Lodge/ })).not.toBeInTheDocument();
    act(() => useBerryStore.setState({ berries: 10 }));
    fireEvent.click(screen.getByRole('button', { name: /Berry Bush/ }));
    expect(screen.queryByRole('button', { name: /Gnaw Wood/ })).not.toBeInTheDocument();
    act(() => useBerryStore.setState({ berries: 100 }));
    fireEvent.click(screen.getByRole('button', { name: /Gnaw Wood/ }));
    expect(screen.getByRole('button', { name: /Lodge/ })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /Convert surplus/ })).not.toBeInTheDocument();
});

it('uses exact balances for each conversion threshold', async () => {
    useLodgeStore.getState().reset();
    useBerryStore.setState({ berries: 99.999 });
    render(<VillageActions />);
    expect(screen.queryByRole('button', { name: /Gnaw Wood/ })).not.toBeInTheDocument();
    act(() => useBerryStore.setState({ berries: 100 }));
    expect(screen.getByRole('button', { name: /Gnaw Wood/ })).toBeEnabled();
    act(() => useBerryStore.setState({ berries: 289.999 }));
    expect(screen.queryByRole('button', { name: /Convert surplus/ })).not.toBeInTheDocument();
    await act(async () => { useBerryStore.setState({ berries: 290 }); });
    fireEvent.click(screen.getByRole('button', { name: /Convert surplus/ }));
    expect(useBerryStore.getState().berries).toBe(190);
    expect(screen.getByRole('button', { name: /Convert surplus/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Gnaw Wood/ }));
    expect(screen.getByRole('button', { name: /Gnaw Wood/ })).toBeDisabled();
});

it('keeps the discovered bush visible and enables it at the exact next price', () => {
    useBerryBushStore.setState({ berryBushes: 0 });
    useBerryStore.setState({ berries: 10 });
    render(<VillageActions />);
    fireEvent.click(screen.getByRole('button', { name: /Berry Bush/ }));
    expect(screen.getByRole('button', { name: /Berry Bush/ })).toBeDisabled();
    act(() => useBerryStore.setState({ berries: 10.999 }));
    expect(screen.getByRole('button', { name: /Berry Bush/ })).toBeDisabled();
    act(() => useBerryStore.setState({ berries: 11 }));
    expect(screen.getByRole('button', { name: /Berry Bush/ })).toHaveTextContent('Cost: 11 Berries');
});
