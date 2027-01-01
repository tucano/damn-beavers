import type { Meta, StoryObj } from '@storybook/react-vite';
import { Statistics } from './Statistics';

const meta = {
  title: 'Developer Tools/Statistics',
  component: Statistics,
} satisfies Meta<typeof Statistics>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewColony: Story = {};
export const SecondWinter: Story = { parameters: { colony: { stage: 'secondWinter' } } };
