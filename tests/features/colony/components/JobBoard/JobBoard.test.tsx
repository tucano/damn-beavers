import { usePanelPreferencesStore } from '@/store/panelPreferencesStore';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { JobBoard } from '@/features/colony/components/JobBoard/JobBoard';
import { useBeaverStore } from '@/store/beaverStore';
import { useProjectStore } from '@/store/projectStore';
import { describe, it, expect, beforeEach } from 'vitest';

beforeEach(() => {
  usePanelPreferencesStore.setState({ overrides: [] });
});

describe('JobBoard', () => {
    beforeEach(() => {
        act(() => {
            useBeaverStore.getState().reset();
            useProjectStore.getState().reset();
        });
    });

    it('renders correctly with no beavers', () => {
        render(<JobBoard />);
        expect(screen.getByText('Unemployed Beavers:')).toBeInTheDocument();
        const zeros = screen.getAllByText('0');
        expect(zeros.length).toBeGreaterThan(0);
        expect(screen.getByText('Wood Gnawer')).toBeInTheDocument();
    });

    it('renders counts correctly', () => {
        act(() => {
            useBeaverStore.getState().addBeavers(5);
            useBeaverStore.getState().assignJob('woodGnawer', 2);
        });

        render(<JobBoard />);

        // Unemployed should be 3
        expect(screen.getByText('3')).toBeInTheDocument();
        // Wood Gnawers should be 2
        expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('counts mixed roles and allows unassigning workers from a locked job', () => {
        useProjectStore.setState({ workshop: true, survey: null });
        const colony = useBeaverStore.getState();
        colony.addBeavers(10);
        colony.assignJob('woodGnawer', 2);
        colony.assignJob('mudDigger', 3);
        colony.assignJob('surveyor', 1);

        render(<JobBoard />);
        const wood = within(screen.getByRole('group', { name: 'Wood Gnawer' }));
        const mud = within(screen.getByRole('group', { name: 'Mud Digger' }));
        const surveyor = within(screen.getByRole('group', { name: 'Surveyor' }));
        expect(wood.getByText('2', { exact: true })).toBeVisible();
        expect(mud.getByText('3', { exact: true })).toBeVisible();
        expect(surveyor.getByText('1', { exact: true })).toBeVisible();
        expect(screen.getByText('4', { exact: true })).toBeVisible();
        expect(wood.getByText(/\+0.72 Wood/)).toBeVisible();
        expect(mud.getByText(/\+3.75 Mud/)).toBeVisible();
        expect(surveyor.getByRole('button', { name: 'Assign 1 Surveyor' })).toBeDisabled();

        fireEvent.click(surveyor.getByRole('button', { name: 'Unassign 1 Surveyor' }));
        expect(screen.queryByRole('group', { name: 'Surveyor' })).not.toBeInTheDocument();
        expect(screen.getByText('5', { exact: true })).toBeVisible();
    });

    it('keeps all six controls in keyboard order when the groups wrap', () => {
        useBeaverStore.getState().addBeavers(10);
        useBeaverStore.getState().assignJob('woodGnawer', 5);
        render(<JobBoard />);
        const row = within(screen.getByRole('group', { name: 'Wood Gnawer' }));
        const buttons = row.getAllByRole('button');
        const names = [
            'Unassign all Wood Gnawers', 'Unassign 5 Wood Gnawers', 'Unassign 1 Wood Gnawer',
            'Assign 1 Wood Gnawer', 'Assign 5 Wood Gnawers', 'Assign all Wood Gnawers',
        ];
        expect(buttons).toHaveLength(names.length);
        buttons.forEach((button, index) => {
            expect(button).toHaveAccessibleName(names[index]);
            expect(button).toBeEnabled();
        });
    });

    it('allows assigning jobs via buttons', () => {
        act(() => {
            useBeaverStore.getState().addBeavers(5);
        });

        render(<JobBoard />);

        const assignBtn = screen.getByText('+');
        fireEvent.click(assignBtn);

        const woodGnawers = useBeaverStore.getState().beavers.filter(b => b.job === 'woodGnawer').length;
        expect(woodGnawers).toBe(1);
    });

    it('allows unassigning jobs via buttons', () => {
        act(() => {
            useBeaverStore.getState().addBeavers(5);
            useBeaverStore.getState().assignJob('woodGnawer', 5);
        });

        render(<JobBoard />);

        const unassignBtn = screen.getByText('-');
        fireEvent.click(unassignBtn);

        const woodGnawers = useBeaverStore.getState().beavers.filter(b => b.job === 'woodGnawer').length;
        expect(woodGnawers).toBe(4);
    });
});
