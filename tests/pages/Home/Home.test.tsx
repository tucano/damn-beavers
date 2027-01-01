import * as environment from '@/config/environment';
import { useProgressionStore } from '@/store/useProgressionStore';
import { usePanelPreferences } from '@/store/panelPreferences';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useLogStore } from '@/store/useLogStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useMudStore } from '@/store/useMudStore';
import { useTimeStore } from '@/store/useTimeStore';
import { GAME_TICK_TIME, LODGE_BASE_COST_WOOD, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import Home from '@/pages/Home/Home';
import { useBerryStore } from '@/store/useBerryStore';

// PixiJS rendering is exercised in Chrome, where a canvas context is available.
vi.mock('@/features/colony/components/ColonyView/BeaverSprites', () => ({ BeaverSprites: () => null }));
vi.mock('@/features/colony/components/ColonyView/RiverEffects', () => ({ RiverEffects: () => null }));

beforeEach(() => {
  useProgressionStore.getState().reset();
  usePanelPreferences.setState({ overrides: [] });
});

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Hammer: () => null,
    Warehouse: () => null,
    TreePine: () => <div data-testid="tree-pine-icon" />,
    Pickaxe: () => <div data-testid="pickaxe-icon" />,
    Barrel: () => <div data-testid="barrel-icon" />,
    ScrollText: () => <div data-testid="scroll-text-icon" />,
    Settings2: () => <div data-testid="settings-icon" />,
    Users: () => <div data-testid="users-icon" />,
    Pause: () => <div data-testid="pause-icon" />,
    Play: () => <div data-testid="play-icon" />,
    Wheat: () => <div data-testid="wheat-icon" />,
    Layers: () => <div data-testid="layers-icon" />,
    Leaf: () => <div data-testid="leaf-icon" />,
    Mountain: () => <div data-testid="mountain-icon" />,
    Home: () => <div data-testid="home-icon" />,
    Briefcase: () => <div data-testid="briefcase-icon" />,
}));

describe('Home Component', () => {
    // Reset store before each test
    beforeEach(() => {
        useTimeStore.getState().reset();
        useTimeStore.getState().setPaused(true);
        useBerryFieldStore.getState().reset();
        useLogStore.getState().reset();
        useLodgeStore.getState().reset();
        useWoodStore.getState().reset();
        useBeaverStore.getState().reset();
        useMudStore.getState().reset();
        useBerryStore.setState({ berries: 0 });
    });

    describe('live colony', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            useTimeStore.getState().setPaused(false);
        });

        afterEach(() => {
            vi.useRealTimers();
            vi.restoreAllMocks();
        });

        function advanceTicks(count: number) {
            act(() => { vi.advanceTimersByTime(count * GAME_TICK_TIME); });
        }

        it('allows manual purchases while paused and resumes without catching up', () => {
            useBerryStore.setState({ berries: 9 });
            render(<Home />);
            fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
            fireEvent.click(screen.getByRole('button', { name: /Gather Berries/ }));
            fireEvent.click(screen.getByRole('button', { name: /Berry Field/ }));
            advanceTicks(3 * TICKS_PER_DAY);
            expect(screen.getByText('Year 1 - Winter - Day 1')).toBeVisible();
            expect(screen.getByTestId('berry-count-header')).toHaveTextContent(/^0\.00$/);

            fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
            advanceTicks(TICKS_PER_DAY);
            expect(screen.getByText('Year 1 - Winter - Day 2')).toBeVisible();
            expect(screen.getByTestId('berry-count-header')).toHaveTextContent(/^3\.15$/);
        });

        it('finishes the winter harvest before showing the spring field yield', () => {
            useTimeStore.setState({ days: WINTER_DAYS - 1, ticks: WINTER_DAYS * TICKS_PER_DAY - 1 });
            useBerryFieldStore.setState({ berryFields: 2 });
            useBerryStore.setState({ berries: 20 });
            render(<Home />);
            const field = screen.getByRole('button', { name: /Berry Field/ });
            expect(field).toHaveAccessibleDescription(/3.15 berries\/day/);
            advanceTicks(1);
            expect(screen.getByText('Year 1 - Spring - Day 1')).toBeVisible();
            expect(field).toHaveAccessibleDescription(/9.45 berries\/day/);
            expect(screen.getByTestId('berry-count-header')).toHaveTextContent(/^20\.63$/);
            advanceTicks(1);
            expect(screen.getByTestId('berry-count-header')).toHaveTextContent(/^22\.52$/);
        });

        it('logs an arrival and starts wood production after assignment', () => {
            useLodgeStore.setState({ lodges: 1 });
            useBerryStore.setState({ berries: 10 });
            render(<Home />);
            const assign = screen.getByRole('button', { name: 'Assign 1 Wood Gnawer' });
            expect(assign).toBeDisabled();
            expect(screen.getByText(/No activity yet/)).toBeVisible();

            vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValue(0.5);
            advanceTicks(1);
            expect(screen.queryByText(/No activity yet/)).not.toBeInTheDocument();
            expect(screen.getByText(/A new beaver has joined the colony/)).toBeVisible();
            expect(screen.getByTestId('beaver-count-header')).toHaveTextContent(/^1$/);
            expect(assign).toBeEnabled();
            expect(screen.queryByTestId('wood-count-header')).not.toBeInTheDocument();
            fireEvent.click(assign);
            advanceTicks(TICKS_PER_DAY);
            expect(screen.getByTestId('wood-count-header')).toHaveTextContent(/^0\.18$/);
            expect(screen.getByTestId('berry-count-header')).toHaveTextContent(/^1\.50$/);
        });
    });

    it('unlocks jobs on buying the first lodge, before the first arrival', () => {
        useWoodStore.setState({ wood: LODGE_BASE_COST_WOOD });
        render(<Home />);
        expect(screen.queryByRole('heading', { name: 'Job Board' })).not.toBeInTheDocument();
        const lodge = screen.getByRole('button', { name: /Lodge/ });
        expect(lodge).toHaveAccessibleDescription(/Unlocks the Job Board and Workshop/);
        fireEvent.click(lodge);
        expect(lodge).not.toHaveAccessibleDescription(/Unlocks/);
        expect(screen.getByRole('button', { name: /Build Workshop/ })).toHaveTextContent('Unlocks Mud Diggers');
        expect(screen.getByRole('heading', { name: 'Job Board' })).toBeVisible();
        expect(screen.getByRole('button', { name: 'Assign 1 Wood Gnawer' })).toBeDisabled();
    });

    it('keeps jobs locked for development beavers without housing', () => {
        useBeaverStore.getState().addBeavers(1);
        render(<Home />);
        expect(screen.queryByRole('heading', { name: 'Job Board' })).not.toBeInTheDocument();
    });

    it('opens jobs for existing lodges and displays legacy mud', () => {
        useLodgeStore.setState({ lodges: 2 });
        useMudStore.setState({ mud: 37 });
        render(<Home />);
        expect(screen.getByRole('heading', { name: 'Job Board' })).toBeVisible();
        expect(screen.getByTestId('mud-count-header')).toHaveTextContent('37.00');
        expect(useMudStore.getState().mud).toBe(37);
    });

    it('renders the logo as the main heading', () => {
        render(<Home />);
        const heading = screen.getByRole('heading', { level: 1, name: 'Damn Beavers' });
        const image = screen.getByRole('img', { name: 'Damn Beavers' });
        expect(heading).toContainElement(image);
        expect(image).toHaveAttribute('src', `${import.meta.env.BASE_URL}damn-beavers-192.webp`);
        expect(image).toHaveAttribute('width', '192');
        expect(image).toHaveAttribute('height', '80');
    });

    it('offers WebP logos at all three display densities under the Vite base path', () => {
        render(<Home />);
        const image = screen.getByRole('img', { name: 'Damn Beavers' });
        const base = import.meta.env.BASE_URL;
        expect(image.getAttribute('srcset')?.split(', ')).toEqual([
            `${base}damn-beavers-192.webp 1x`,
            `${base}damn-beavers-384.webp 2x`,
            `${base}damn-beavers-576.webp 3x`,
        ]);
    });

    it('shows a wood icon when conversion is affordable', () => {
        useBerryStore.setState({ berries: 100 });
        render(<Home />);
        const action = screen.getByRole('button', { name: /Gnaw Wood/ });
        expect(within(action).getByTestId('tree-pine-icon')).toBeInTheDocument();
    });

    it('renders the Gather Berries button', () => {
        render(<Home />);
        const button = screen.getByRole('button', { name: /Gather Berries/i });
        expect(button).toBeInTheDocument();
    });

    it('renders initial berries count as 0', () => {
        render(<Home />);
        expect(screen.getByTestId('berry-count-header')).toHaveTextContent('0');
        expect(screen.getByText('Berries')).toBeInTheDocument();
    });

    it('increments berries count when the button is clicked', () => {
        render(<Home />);
        const button = screen.getByRole('button', { name: /Gather Berries/i });

        // Initial state
        expect(screen.getByTestId('berry-count-header')).toHaveTextContent('0');

        // Click the button
        fireEvent.click(button);

        // Check if the count updated
        expect(screen.getByTestId('berry-count-header')).toHaveTextContent('1');

        // Click again
        fireEvent.click(button);
        expect(screen.getByTestId('berry-count-header')).toHaveTextContent('2');
    });

    it('renders the colony view above the Debug Panel in development mode', () => {
        useLodgeStore.setState({ lodges: 1 });
        useBeaverStore.getState().addBeavers(1);
        render(<Home />);
        const landscape = screen.getByRole('img', { name: /the colony site/i }).closest('figure');
        const controls = screen.getByRole('heading', { name: 'Debug Panel' }).closest('section');
        const main = screen.getByRole('main');
        expect(main.firstElementChild).toBe(landscape);
        expect(landscape?.nextElementSibling).toBe(controls);
        expect(main.previousElementSibling).toBe(screen.getByRole('banner'));
        expect(controls?.nextElementSibling).toContainElement(
            screen.getByRole('heading', { name: 'Your Beavers' }),
        );
    });

    it('renders the colony view when the Debug Panel is unavailable', () => {
        const debug = vi.spyOn(environment, 'debugEnabled', 'get').mockReturnValue(false);
        render(<Home />);
        expect(screen.getByRole('img', { name: /the colony site/i })).toBeVisible();
        expect(screen.queryByText(/Debug Panel/i)).not.toBeInTheDocument();
        expect(screen.queryByRole('region', { name: 'Statistics' })).not.toBeInTheDocument();
        debug.mockRestore();
    });
});

it('shows Your Beavers only while the colony has residents', () => {
    useTimeStore.getState().setPaused(true);
    useBeaverStore.getState().reset();
    render(<Home />);
    expect(screen.queryByRole('heading', { name: 'Your Beavers' })).not.toBeInTheDocument();
    act(() => useBeaverStore.getState().addBeavers(1));
    expect(screen.getByRole('heading', { name: 'Your Beavers' })).toBeVisible();
    act(() => useBeaverStore.getState().reset());
    expect(screen.queryByRole('heading', { name: 'Your Beavers' })).not.toBeInTheDocument();
});
