import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, beforeEach } from 'vitest';
import { useMudStore, useWoodStore } from '@/store/resourceStore';
import { useLodgeStore } from '@/store/lodgeStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useBerryFieldStore } from '@/store/berryFieldStore';
import { AppBar } from '@/components/layout/AppBar/AppBar';
import { exportGameSave } from '@/saves/saveTransfer';
import { LODGE_CAPACITY } from '@/config/game';
import { version } from '../../../../package.json';

beforeEach(() => {
    useMudStore.getState().reset();
    useWoodStore.getState().reset();
    useLodgeStore.getState().reset();
    useBeaverStore.getState().reset();
    useBerryFieldStore.getState().reset();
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

it('updates housing, employment and berry field counts as the colony grows', () => {
    render(<AppBar />);
    expect(screen.getByTitle('Berry Fields')).toHaveTextContent('Berry Fields 0');

    act(() => {
        useLodgeStore.setState({ lodges: 1 });
        useBerryFieldStore.setState({ berryFields: 3 });
        useBeaverStore.getState().addBeavers(2);
    });
    expect(screen.getByTestId('beaver-count-header').parentElement).toHaveTextContent(`2 / ${LODGE_CAPACITY}`);
    expect(screen.getByTitle('Employed')).toHaveTextContent('Employed 0');
    expect(screen.getByTitle('Unemployed')).toHaveTextContent('Unemployed 2');
    expect(screen.getByTitle('Berry Fields')).toHaveTextContent('Berry Fields 3');

    act(() => {
        useLodgeStore.setState({ lodges: 2 });
        useBeaverStore.getState().assignJob('woodGnawer', 1);
    });
    expect(screen.getByTestId('beaver-count-header').parentElement).toHaveTextContent(`2 / ${2 * LODGE_CAPACITY}`);
    expect(screen.getByTitle('Employed')).toHaveTextContent('Employed 1');
    expect(screen.getByTitle('Unemployed')).toHaveTextContent('Unemployed 1');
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

it('opens About from the menu and shows the current game version and repository', async () => {
    const user = userEvent.setup();
    render(<AppBar />);
    const menu = screen.getByRole('button', { name: 'Game menu' });
    const dialog = screen.getByText('About Damn Beavers').closest('dialog')!;
    Object.assign(dialog, { showModal: () => dialog.setAttribute('open', '') });

    await user.click(menu);
    await user.click(screen.getByRole('button', { name: 'About' }));

    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveFocus();
    const about = within(screen.getByRole('dialog', { name: 'About Damn Beavers' }));
    expect(about.getByText(`Version ${version}`, { exact: false })).toBeVisible();
    expect(about.getByRole('link', { name: 'GitHub repository' })).toHaveAttribute('href', 'https://github.com/tucano/damn-beavers');
});

it('resets the colony from the game menu only on confirmation', async () => {
    const user = userEvent.setup();
    useWoodStore.setState({ wood: 27 });
    useLodgeStore.setState({ lodges: 1 });
    render(<AppBar />);
    const menu = screen.getByRole('button', { name: 'Game menu' });
    const dialog = screen.getAllByRole('dialog', { hidden: true }).find(
        element => within(element).queryByText('Erase Colony')
    )!;
    // jsdom omits the native dialog methods.
    Object.assign(dialog, {
        showModal: () => dialog.setAttribute('open', ''),
        close: () => dialog.removeAttribute('open'),
    });

    async function openResetDialog() {
        await user.click(menu);
        await user.click(screen.getByRole('button', { name: 'Reset All' }));
        expect(menu).toHaveAttribute('aria-expanded', 'false');
        return within(screen.getByRole('dialog', { name: 'Reset All' }));
    }

    const cancelled = await openResetDialog();
    expect(useWoodStore.getState().wood).toBe(27);
    await user.click(cancelled.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog', { name: 'Reset All' })).not.toBeInTheDocument();
    expect(useWoodStore.getState().wood).toBe(27);
    expect(useLodgeStore.getState().lodges).toBe(1);

    const confirmed = await openResetDialog();
    await user.click(confirmed.getByRole('button', { name: 'Erase Colony' }));
    expect(screen.queryByRole('dialog', { name: 'Reset All' })).not.toBeInTheDocument();
    expect(useWoodStore.getState().wood).toBe(0);
    expect(useLodgeStore.getState().lodges).toBe(0);
});

it('imports a JSON file from the game menu only after confirmation', async () => {
    const user = userEvent.setup();
    useWoodStore.setState({ wood: 42 });
    const json = exportGameSave();
    useWoodStore.setState({ wood: 13 });
    render(<AppBar />);
    await user.click(screen.getByRole('button', { name: 'Game menu' }));
    expect(screen.getByRole('button', { name: 'Export Save' })).toBeVisible();
    const dialog = screen.getAllByRole('dialog', { hidden: true }).find(
        element => within(element).queryByText('Import Save')
    )!;
    Object.assign(dialog, {
        showModal: () => dialog.setAttribute('open', ''),
        close: () => dialog.removeAttribute('open'),
    });

    await user.click(screen.getByRole('button', { name: 'Import Save' }));
    const input = within(dialog).getByLabelText<HTMLInputElement>('JSON save file');
    const file = new File([json], 'backup.json', { type: 'application/json' });
    Object.assign(file, { text: async () => json });
    await user.upload(input, file);
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(useWoodStore.getState().wood).toBe(13);

    await user.click(screen.getByRole('button', { name: 'Import Save' }));
    const malformed = new File(['{'], 'bad.json', { type: 'application/json' });
    Object.assign(malformed, { text: async () => '{' });
    await user.upload(input, malformed);
    // jsdom's native form validation does not see the simulated file selection.
    fireEvent.submit(input.form!);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Choose a complete Damn Beavers save file.');
    expect(useWoodStore.getState().wood).toBe(13);

    await user.upload(input, file);
    fireEvent.submit(input.form!);
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
    expect(screen.getByTestId('wood-count-header')).toHaveTextContent('42');
});
