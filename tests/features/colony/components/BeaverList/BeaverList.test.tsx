import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BeaverList } from '@/features/colony/components/BeaverList/BeaverList';
import { useBeaverStore } from '@/store/beaverStore';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
    Users: () => <div data-testid="users-icon" />,
}));

describe('BeaverList Component', () => {
    beforeEach(() => {
        useBeaverStore.setState({ beavers: [] });
    });

    it('renders empty state when no beavers are present', () => {
        render(<BeaverList />);
        expect(screen.getByText('No beavers in your colony yet.')).toBeInTheDocument();
    });

    it('renders a list of beavers with name, age and health', () => {
        const mockBeavers = [
            { name: 'Justin', age: 20, health: 80, birthday: 0 },
            { name: 'Bieber', age: 50, health: 100, birthday: 0 },
        ];
        useBeaverStore.setState({ beavers: mockBeavers });

        render(<BeaverList />);

        expect(screen.getByText('Justin')).toBeInTheDocument();
        expect(screen.getByText(`Age: 20 days`)).toBeInTheDocument();
        expect(screen.getByText('80%')).toBeInTheDocument();

        expect(screen.getByText('Bieber')).toBeInTheDocument();
        expect(screen.getByText(`Age: 50 days`)).toBeInTheDocument();
        expect(screen.getByText('100%')).toBeInTheDocument();

        const healthBar0 = screen.getByTestId('beaver-health-bar-0');
        expect(healthBar0).toHaveStyle({ width: '80%' });

        const healthBar1 = screen.getByTestId('beaver-health-bar-1');
        expect(healthBar1).toHaveStyle({ width: '100%' });
    });

    it.each([
        [51, 'bg-moss'],
        [50, 'bg-gold'],
        [21, 'bg-gold'],
        [20, 'bg-danger'],
    ] as const)('shows the correct health warning at %i%%', (health, color) => {
        useBeaverStore.setState({ beavers: [{ name: 'Fir', age: 0, health, birthday: 0 }] });
        render(<BeaverList />);

        expect(screen.getByTestId('beaver-health-bar-0')).toHaveClass(color);
        expect(screen.getByText(`${health}%`)).toBeVisible();
    });

    it('renders age in years and days for older beavers', () => {
        const mockBeavers = [
            { name: 'Old Beaver', age: 437, health: 60, birthday: 0 },
        ];
        useBeaverStore.setState({ beavers: mockBeavers });

        render(<BeaverList />);

        expect(screen.getByText('Old Beaver')).toBeInTheDocument();
        expect(screen.getByText('Age: 1 year and 37 days')).toBeInTheDocument();
    });
});

it('shows the assignment of each individual beaver', () => {
    useBeaverStore.getState().reset();
    useBeaverStore.getState().addBeavers(2);
    useBeaverStore.getState().assignJob('woodGnawer', 1);
    render(<BeaverList />);
    expect(screen.getByTestId('beaver-item-0')).toHaveTextContent('Wood Gnawer');
    expect(screen.getByTestId('beaver-item-1')).toHaveTextContent('Unemployed');
});
