import type { Meta, StoryObj } from '@storybook/react-vite';
import { SaveWarning } from './SaveWarning';

const meta = {
  title: 'Saves/SaveWarning',
  component: SaveWarning,
} satisfies Meta<typeof SaveWarning>;

export default meta;
type Story = StoryObj<typeof meta>;

export const QuotaExceeded: Story = { parameters: { colony: { saveError: 'quota' } } };
export const AccessDenied: Story = { parameters: { colony: { saveError: 'denied' } } };
export const WriteFailed: Story = { parameters: { colony: { saveError: 'write' } } };
