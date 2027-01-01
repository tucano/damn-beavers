import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sprout } from 'lucide-react';
import { fn } from 'storybook/test';
import { VillageActionButton } from './VillageActionButton';

const meta = {
  title: 'Common/VillageActionButton',
  component: VillageActionButton,
  args: {
    label: 'Berry Field',
    subLabel: 'Cost: 10 berries',
    benefit: '+3.15 berries/day this winter',
    icon: Sprout,
    variant: 'field',
    onClick: fn(),
  },
  render: args => <div className="max-w-sm"><VillageActionButton {...args} /></div>,
} satisfies Meta<typeof VillageActionButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Available: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Tooltip: Story = {
  args: {
    disabled: true,
    tooltip: 'Gather more berries to build this field. Hover or focus to see these details.',
  },
};
