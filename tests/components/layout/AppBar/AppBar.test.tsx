import { act, render, screen } from '@testing-library/react';
import { expect, it, beforeEach } from 'vitest';
import { useMudStore } from '@/store/useMudStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useBeaverStore } from '@/store/useBeaverStore';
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
