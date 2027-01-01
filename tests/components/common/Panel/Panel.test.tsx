import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Users } from 'lucide-react';
import { expect, it, vi } from 'vitest';
import { Panel } from '@/components/common/Panel/Panel';

it('toggles only its own contents with the keyboard and preserves their state', async () => {
  const user = userEvent.setup();
  render(<>
    <Panel panelId="village-actions" title="Colony" icon={Users}><input aria-label="Name" defaultValue="Ash" /></Panel>
    <Panel panelId="jobs" title="Jobs" icon={Users}>Available jobs</Panel>
  </>);
  const toggle = screen.getByRole('button', { name: 'Collapse Colony', expanded: true });
  const input = screen.getByRole('textbox');
  await user.type(input, ' River');
  toggle.focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: 'Expand Colony', expanded: false })).toHaveFocus();
  expect(document.getElementById(toggle.getAttribute('aria-controls')!)).not.toBeVisible();
  expect(screen.getByText('Available jobs')).toBeVisible();
  await user.keyboard(' ');
  expect(screen.getByRole('textbox')).toHaveValue('Ash River');
});

it('can toggle when browser storage is unavailable', async () => {
  const denied = () => { throw new DOMException('Storage denied', 'SecurityError'); };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(denied);
  try {
    const user = userEvent.setup();
    render(<Panel panelId="village-actions" title="Jobs" icon={Users}>Available jobs</Panel>);
    await user.click(screen.getByRole('button', { name: 'Collapse Jobs' }));
    expect(screen.getByText('Available jobs')).not.toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Expand Jobs' }));
    expect(screen.getByText('Available jobs')).toBeVisible();
  } finally {
    vi.restoreAllMocks();
  }
});
