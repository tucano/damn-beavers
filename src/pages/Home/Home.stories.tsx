import type { Meta, StoryObj } from '@storybook/react-vite';
import Home from './Home';

const meta = {
  title: 'Pages/Home',
  component: Home,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Home>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewColony: Story = {};
export const EstablishedColony: Story = { parameters: { colony: { stage: 'research' } } };
export const SecondWinter: Story = { parameters: { colony: { stage: 'secondWinter' } } };
export const Mobile: Story = {
  ...EstablishedColony,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const ReturnAfterAbsence: Story = { parameters: { colony: { stage: 'firstLodge', offlineDays: 30 } } };
