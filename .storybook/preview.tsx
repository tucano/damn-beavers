import { useLayoutEffect } from 'react';
import type { Preview } from '@storybook/react-vite';
import { setLanguage } from '../src/i18n';
import { resetPreview, seedPreview, type PreviewOptions } from '../src/storybook/scenarios';
import { trackVillageProgression } from '../src/features/village/villageProgression';
import '../src/styles/globals.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    // Each Docs canvas gets its own copy of the singleton stores.
    docs: { story: { inline: false } },
    layout: 'padded',
  },
  globalTypes: {
    locale: {
      description: 'Game language',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'it', title: 'Italiano' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'en' },
  beforeEach({ parameters, globals }) {
    if (parameters.colony !== false) seedPreview(parameters.colony as PreviewOptions | undefined);
    setLanguage(globals.locale);
    const stopProgression = trackVillageProgression();
    return () => {
      stopProgression();
      resetPreview();
    };
  },
  decorators: [
    function ApplyLanguage(Story, { globals }) {
      useLayoutEffect(() => {
        setLanguage(globals.locale);
      }, [globals.locale]);
      return <Story />;
    },
  ],
};

export default preview;
