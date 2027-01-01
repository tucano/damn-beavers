import type { Meta, StoryObj } from '@storybook/react-vite';
import { RecoveryNotice } from './StartupMessages';

const meta = {
  title: 'Saves/RecoveryNotice',
  component: RecoveryNotice,
} satisfies Meta<typeof RecoveryNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DamagedRecord: Story = { parameters: { colony: { recovered: true } } };
