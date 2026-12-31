/// <reference types="vitest/jsdom" />
import '@testing-library/jest-dom';

// Node may expose its own unavailable localStorage. Use the isolated jsdom origin.
Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: jsdom.window.localStorage,
});
