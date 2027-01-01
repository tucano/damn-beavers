import type { Meta, StoryObj } from '@storybook/react-vite';
import { Home } from 'lucide-react';
import { Panel } from './Panel';

const meta = {
  title: 'Common/Panel',
  component: Panel,
  args: {
    panelId: 'example-panel',
    title: 'Colony',
    icon: Home,
    children: 'Two beavers have settled on the riverbank.',
  },
  render: args => <div className="max-w-md"><Panel {...args} /></div>,
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};
export const Collapsed: Story = { parameters: { colony: { collapsedPanels: ['example-panel'] } } };
