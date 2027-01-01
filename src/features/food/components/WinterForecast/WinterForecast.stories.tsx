import type { Meta, StoryObj } from '@storybook/react-vite';
import { WinterForecast } from './WinterForecast';

const meta = {
  title: 'Food/WinterForecast',
  component: WinterForecast,
} satisfies Meta<typeof WinterForecast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shortfall: Story = {
  args: { population: 4 },
  parameters: { colony: { stage: 'secondWinter' } },
};
export const FullHousingPreview: Story = {
  args: { population: 2, preview: true },
  parameters: { colony: { stage: 'firstLodge' } },
};
