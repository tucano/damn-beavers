import { act, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useMudStore } from '@/store/useMudStore';
import { AppBar } from './AppBar';

it('shows live mud after wood from the start, including fractional balances', () => {
    render(<AppBar />);
    expect(screen.getAllByRole('term').map(term => term.textContent))
        .toEqual(['Beavers', 'Wood', 'Mud', 'Berries']);
    const mud = screen.getByTestId('mud-count-header');
    expect(mud).toHaveTextContent('0.00');
    act(() => useMudStore.getState().increaseMud(1.999));
    expect(mud).toHaveTextContent('<2.00');
    act(() => useMudStore.getState().reset());
    expect(mud).toHaveTextContent('0.00');
});
