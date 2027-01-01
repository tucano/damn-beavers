import type { Meta, StoryObj } from '@storybook/react-vite';
import { DebugPanel } from './DebugPanel';

const meta = {
  title: 'Developer Tools/DebugPanel',
  component: DebugPanel,
} satisfies Meta<typeof DebugPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EstablishedColony: Story = { parameters: { colony: { stage: 'research' } } };
