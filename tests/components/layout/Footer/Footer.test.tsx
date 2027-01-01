import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { version } from '../../../../package.json';
import { Footer } from '@/components/layout/Footer/Footer';

afterEach(() => vi.unstubAllEnvs());

it('links the copyright, bundled license and current package version', () => {
  render(<Footer />);
  expect(screen.getByRole('link', { name: '© 2026 tucano' })).toHaveAttribute('href', 'https://github.com/tucano');
  expect(screen.getByRole('link', { name: 'MIT License' })).toHaveAttribute('href', '#license');
  expect(screen.getByLabelText('License text')).toHaveTextContent('Copyright (c) 2026 tucano');
  expect(screen.getByRole('link', { name: 'v' + version })).toHaveAttribute('href', expect.stringContaining('/docs/CHANGELOG.md'));
});

it.each([true, false])('shows the Git commit only in development (DEV=%s)', (development) => {
  vi.stubEnv('DEV', development);
  vi.stubEnv('VITE_GIT_COMMIT', 'a1b2c3d');
  render(<Footer />);

  const commit = screen.queryByText('(a1b2c3d)');
  if (development) {
    expect(commit).toBeVisible();
  } else {
    expect(commit).not.toBeInTheDocument();
  }
});
