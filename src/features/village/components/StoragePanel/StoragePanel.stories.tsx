import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoragePanel } from './StoragePanel';

const meta = {
  title: 'Village/StoragePanel',
  component: StoragePanel,
} satisfies Meta<typeof StoragePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstLodge: Story = { parameters: { colony: { stage: 'firstLodge' } } };
export const FullStores: Story = { parameters: { colony: { stage: 'research', fullStorage: true } } };
