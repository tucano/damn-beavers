import type { Meta, StoryObj } from '@storybook/react-vite';
import { RiverProjects } from './RiverProjects';

const meta = {
  title: 'River Projects/RiverProjects',
  component: RiverProjects,
} satisfies Meta<typeof RiverProjects>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WorkshopAvailable: Story = { parameters: { colony: { stage: 'firstLodge' } } };
export const WorkshopBuilt: Story = { parameters: { colony: { stage: 'workshop' } } };
export const ResearchUnlocked: Story = { parameters: { colony: { stage: 'research' } } };
