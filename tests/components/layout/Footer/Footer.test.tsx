import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { version } from '../../../../package.json';
import { Footer } from '@/components/layout/Footer/Footer';

it('links the copyright, bundled license and current package version', () => {
  render(<Footer />);
  expect(screen.getByRole('link', { name: '© 2026 tucano' })).toHaveAttribute('href', 'https://github.com/tucano');
  expect(screen.getByRole('link', { name: 'MIT License' })).toHaveAttribute('href', '#license');
  expect(screen.getByLabelText('License text')).toHaveTextContent('Copyright (c) 2026 tucano');
  expect(screen.getByRole('link', { name: 'v' + version })).toHaveAttribute('href', expect.stringContaining('/docs/CHANGELOG.md'));
});
