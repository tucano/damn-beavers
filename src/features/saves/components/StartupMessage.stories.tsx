import type { Meta, StoryObj } from '@storybook/react-vite';
import { StartupMessage } from './StartupMessages';

const meta = {
  title: 'Saves/StartupMessage',
  component: StartupMessage,
  args: { reason: 'busy' },
} satisfies Meta<typeof StartupMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ColonyOpenInAnotherTab: Story = {};
export const LocksUnavailable: Story = { args: { reason: 'locks' } };
export const ReadFailed: Story = { args: { reason: 'read' } };
export const OpenFailed: Story = { args: { reason: 'openError' } };
