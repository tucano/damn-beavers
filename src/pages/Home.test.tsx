import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Home from './Home';
import { useBerryStore } from '../store/useBerryStore';

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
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
        useBerryStore.setState({ berries: 0 });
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

    it('shows a wood icon in the Gnaw Wood action', () => {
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

    it('renders DevControls when in development mode', () => {
        // In Vitest, import.meta.env.DEV is true by default
        render(<Home />);
        expect(screen.getByText(/Dev Controls/i)).toBeInTheDocument();
    });

    it('does not render DevControls when not in development mode', () => {
        vi.stubEnv('DEV', false);
        render(<Home />);
        expect(screen.queryByText(/Dev Controls/i)).not.toBeInTheDocument();
        vi.unstubAllEnvs();
    });
});
