import type { Meta, StoryObj } from '@storybook/react-vite';
import { BeaverList } from './BeaverList';

const meta = {
  title: 'Colony/BeaverList',
  component: BeaverList,
} satisfies Meta<typeof BeaverList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithResidents: Story = { parameters: { colony: { stage: 'secondWinter' } } };
