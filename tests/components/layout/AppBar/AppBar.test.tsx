import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, beforeEach } from 'vitest';
import { useMudStore, useWoodStore } from '@/store/resourceStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useBeaverStore } from '@/store/beaverStore';
import { AppBar } from '@/components/layout/AppBar/AppBar';

beforeEach(() => {
    useMudStore.getState().reset();
    useWoodStore.getState().reset();
    useLodgeStore.getState().reset();
    useBeaverStore.getState().reset();
});

it('shows only berries until balances or housing make other counters relevant', () => {
    render(<AppBar />);
    expect(screen.getAllByRole('term').map(term => term.textContent)).toEqual(['Berries']);
    act(() => {
        useWoodStore.setState({ wood: 1 });
        useMudStore.setState({ mud: 1.999 });
        useLodgeStore.setState({ lodges: 1 });
    });
    expect(screen.getAllByRole('term').map(term => term.textContent)).toEqual(['Beavers', 'Wood', 'Mud', 'Berries']);
    expect(screen.getByTestId('mud-count-header')).toHaveTextContent('<2.00');
    act(() => {
        useWoodStore.getState().reset();
        useMudStore.getState().reset();
    });
    expect(screen.getAllByRole('term').map(term => term.textContent)).toEqual(['Beavers', 'Berries']);
});

it('reveals game options and dismisses them with Escape or a click outside', async () => {
    const user = userEvent.setup();
    render(<AppBar />);
    const button = screen.getByRole('button', { name: 'Game menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('combobox', { name: 'Language' })).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'MIT License' })).toBeVisible();
    await user.tab();
    expect(screen.getByRole('combobox', { name: 'Language' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(screen.getByRole('heading', { name: 'Damn Beavers' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
});
