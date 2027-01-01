import { storagePrefix } from '@/config/environment';
import { create } from 'zustand';
import { en } from './en';
import { it } from './it';

const catalogs = { en, it };
export const languages = Object.values(catalogs);
const key = `${storagePrefix}:language`;
type Language = keyof typeof catalogs;

function supported(value: string | null): value is Language {
  return value !== null && Object.hasOwn(catalogs, value);
}

function initialLanguage(): Language {
  if (import.meta.env.VITE_STORYBOOK_PREVIEW) return 'en';
  try {
    const saved = localStorage.getItem(key);
    if (supported(saved)) return saved;
  } catch {
    // Storage may be disabled even on the startup error screen.
  }
  const browser = navigator.language.split('-')[0];
  return supported(browser) ? browser : 'en';
}

export const useMessages = create(() => catalogs[initialLanguage()]);
document.documentElement.lang = useMessages.getState().locale;

export function setLanguage(language: string) {
  if (!supported(language)) return;
  document.documentElement.lang = language;
  useMessages.setState(catalogs[language], true);
  if (import.meta.env.VITE_STORYBOOK_PREVIEW) return;
  try {
    localStorage.setItem(key, language);
  } catch {
    // The selection still applies to this session.
  }
}
