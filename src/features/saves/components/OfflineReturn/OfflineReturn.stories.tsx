import type { Meta, StoryObj } from '@storybook/react-vite';
import { OFFLINE_MAX_DAYS } from '@/config/game';
import { OfflineReturn } from './OfflineReturn';

const meta = {
  title: 'Saves/OfflineReturn',
  component: OfflineReturn,
} satisfies Meta<typeof OfflineReturn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShortAbsence: Story = { parameters: { colony: { stage: 'firstLodge', offlineDays: 30 } } };
export const MaximumCatchUp: Story = {
  parameters: { colony: { stage: 'secondWinter', offlineDays: OFFLINE_MAX_DAYS } },
};
