import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppBar } from './AppBar';

const meta = {
  title: 'Layout/AppBar',
  component: AppBar,
} satisfies Meta<typeof AppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewColony: Story = {};
export const EstablishedColony: Story = { parameters: { colony: { stage: 'research' } } };
export const UnsavedChanges: Story = { parameters: { colony: { stage: 'research', saveError: 'quota' } } };
