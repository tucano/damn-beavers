import { expect, it } from 'vitest';
import { environmentFor } from '@/config/runtime';

it.each([
  ['development', 'damn-beavers-local', true],
  ['staging', 'damn-beavers-devel', true],
  ['production', 'damn-beavers', false],
  ['unknown', 'damn-beavers', false],
] as const)('uses the expected storage and debug settings for %s', (mode, storagePrefix, debug) => {
  expect(environmentFor(mode)).toEqual({ storagePrefix, debug });
});
