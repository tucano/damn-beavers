import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
  async viteFinal(config) {
    return {
      ...config,
      base: './',
      define: { ...config.define, 'import.meta.env.VITE_STORYBOOK_PREVIEW': 'true' },
    };
  },
};

export default config;
