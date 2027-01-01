import { useLayoutEffect, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MAX_BEAVER_HEALTH, SPRING_DAYS, SUMMER_DAYS, TICKS_PER_DAY, WINTER_DAYS } from '@/config/game';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useTimeStore } from '@/store/useTimeStore';
import type { Season } from '@/utils/gameTimeHelper';
import { ColonyView } from './ColonyView';

const seasonStarts: Record<Season, number> = {
  Winter: 0,
  Spring: WINTER_DAYS,
  Summer: WINTER_DAYS + SPRING_DAYS,
  Autumn: WINTER_DAYS + SPRING_DAYS + SUMMER_DAYS,
};

type PreviewProps = Omit<ComponentProps<typeof ColonyView>, 'children'> & {
  season: Season;
  population: number;
  paused: boolean;
};

function ColonyPreview({ season, population, paused, ...layers }: PreviewProps) {
  useLayoutEffect(() => {
    const days = seasonStarts[season];
    useTimeStore.setState({ days, ticks: days * TICKS_PER_DAY, isPaused: paused });
  }, [season, paused]);

  useLayoutEffect(() => {
    useBeaverStore.setState({
      beavers: Array.from({ length: population }, (_, index) => ({
        name: `Beaver ${index + 1}`,
        age: 0,
        birthday: 0,
        health: MAX_BEAVER_HEALTH,
      })),
    });
  }, [population]);

  return <ColonyView {...layers} />;
}

const meta = {
  title: 'Colony Visuals',
  component: ColonyPreview,
  tags: ['!autodocs'],
  // Controls update the preview stores without resetting the running renderers.
  parameters: { colony: false },
  args: {
    season: 'Spring',
    population: 6,
    paused: false,
    showBackdrop: true,
    showRiver: true,
    showBeavers: true,
  },
  argTypes: {
    season: { control: 'select', options: Object.keys(seasonStarts) },
    population: { control: { type: 'range', min: 0, max: 60, step: 1 } },
    paused: { control: 'boolean' },
    showBackdrop: { control: 'boolean' },
    showRiver: { control: 'boolean' },
    showBeavers: { control: 'boolean' },
  },
} satisfies Meta<typeof ColonyPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullScene: Story = {};
export const BeaverSprites: Story = { args: { showBackdrop: false, showRiver: false } };
export const SeasonalBackdrops: Story = { args: { showRiver: false, showBeavers: false } };
export const RiverEffects: Story = { args: { showBackdrop: false, showBeavers: false } };
