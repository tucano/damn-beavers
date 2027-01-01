import type { Meta, StoryObj } from '@storybook/react-vite';
import { Survey } from './Survey';

const meta = {
  title: 'River Projects/Survey',
  component: Survey,
} satisfies Meta<typeof Survey>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Available: Story = { parameters: { colony: { stage: 'workshop' } } };
export const InProgress: Story = { parameters: { colony: { stage: 'surveying' } } };
export const Completed: Story = { parameters: { colony: { stage: 'research' } } };
