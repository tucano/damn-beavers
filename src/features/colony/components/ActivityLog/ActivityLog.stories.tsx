import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActivityLog } from './ActivityLog';

const meta = {
  title: 'Colony/ActivityLog',
  component: ActivityLog,
} satisfies Meta<typeof ActivityLog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithEntries: Story = { parameters: { colony: { stage: 'secondWinter' } } };
