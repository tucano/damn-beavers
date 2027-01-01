import type { Meta, StoryObj } from '@storybook/react-vite';
import { JobBoard } from './JobBoard';

const meta = {
  title: 'Colony/JobBoard',
  component: JobBoard,
} satisfies Meta<typeof JobBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const UnemployedBeaver: Story = { parameters: { colony: { stage: 'firstLodge' } } };
export const EveryoneAssigned: Story = { parameters: { colony: { stage: 'firstLodge', allEmployed: true } } };
export const ResearchUnlocked: Story = { parameters: { colony: { stage: 'research' } } };
