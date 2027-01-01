import type { Meta, StoryObj } from '@storybook/react-vite';
import { VillageActions } from './VillageActions';

const meta = {
  title: 'Village/VillageActions',
  component: VillageActions,
} satisfies Meta<typeof VillageActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewColony: Story = {};
export const SecondWinter: Story = { parameters: { colony: { stage: 'secondWinter' } } };
