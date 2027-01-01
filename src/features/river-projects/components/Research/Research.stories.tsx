import type { Meta, StoryObj } from '@storybook/react-vite';
import { Research } from './Research';

const meta = {
  title: 'River Projects/Research',
  component: Research,
} satisfies Meta<typeof Research>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Available: Story = { parameters: { colony: { stage: 'secondWinter' } } };
export const FoodStoreBuilt: Story = { parameters: { colony: { stage: 'research' } } };
