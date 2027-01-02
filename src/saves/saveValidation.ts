import { en } from '@/i18n/en';
import { emptyBuildings, resources, storageCost } from '@/utils/storage';
import { isJob } from '@/types/beaver';
import { MAX_BEAVER_HEALTH, SAWMILL_LEVELS, SURVEY_WORK } from '@/config/game';
import { PROJECT_SAVE_VERSION } from '@/config/runtime';
import type { Beaver } from '@/types/beaver';
import type { ActivityEvent, LogEntry } from '@/types/log';
import type { ProjectProgress } from '@/types/project';
import { retainActivity } from '@/utils/activityLog';
import { lodgeConstruction, projectConstruction, type Construction, type ConstructionKind } from '@/utils/construction';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Project records through 0.6.4 used 100 work units for a complete survey.
const legacySurveyWork = 100;

function legacyFoodAmount(state: Record<string, unknown>, surveyWork: number, reportDamage: () => void): number {
  const { storage, stored = 0 } = state;
  if ((storage !== undefined && typeof storage !== 'boolean')
    || typeof stored !== 'number' || !Number.isFinite(stored) || stored < 0 || stored > 2000
    || ((stored > 0 || storage === true)
      && (storage !== true || state.workshop !== true || state.survey !== surveyWork))) {
    reportDamage();
    return 0;
  }
  return stored;
}

export function retireFoodStore(project: unknown, berry: unknown, reportDamage: () => void) {
  if (!isRecord(project) || !isRecord(project.state)) return;
  const { storage, stored, ...progress } = project.state;
  if (storage === undefined && stored === undefined) return;
  const amount = legacyFoodAmount(project.state, project.version === PROJECT_SAVE_VERSION ? SURVEY_WORK : legacySurveyWork, reportDamage);
  const nextProject = { ...project, state: progress };
  if (!amount) return { project: nextProject };
  if (!isRecord(berry) || !isRecord(berry.state) || typeof berry.state.berries !== 'number'
    || berry.state.berries < 0 || !Number.isFinite(berry.state.berries + amount)) {
    reportDamage();
    return;
  }
  // Old deposits remain spendable even when they lift the balance above the cap.
  return {
    project: nextProject,
    berry: { ...berry, state: { ...berry.state, berries: berry.state.berries + amount } },
  };
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function readConstruction<K extends ConstructionKind>(value: unknown, kinds: readonly K[], reportDamage: () => void) {
  const construction: Construction<K> = {};
  if (value === undefined) return construction;
  if (!isRecord(value)) {
    reportDamage();
    return construction;
  }
  for (const [key, remaining] of Object.entries(value)) {
    const kind = kinds.find(kind => kind === key);
    if (kind && isCount(remaining) && remaining > 0) construction[kind] = remaining;
    else reportDamage();
  }
  return construction;
}

function isActivityEvent(value: unknown): value is ActivityEvent {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'purchase':
      return typeof value.item === 'string' && Object.hasOwn(en.purchases, value.item)
        && isCount(value.count) && value.count > 0;
    case 'arrival':
      return typeof value.name === 'string' && !!value.name.trim()
        && isCount(value.population) && value.population > 0;
    case 'starvation': return typeof value.name === 'string' && !!value.name.trim();
    case 'surveyCompleted': return isCount(value.surveyors) && value.surveyors > 0;
    case 'surveyFailed':
      return typeof value.name === 'string' && !!value.name.trim()
        && (value.injury === 0 || isPositiveNumber(value.injury));
    case 'colonyFounded': return true;
    case 'calendarReset': return isCount(value.previousTick);
    case 'speedChanged': return isPositiveNumber(value.previous) && isPositiveNumber(value.current);
    default: return false;
  }
}

function isLog(value: unknown): value is LogEntry {
  return isRecord(value) && typeof value.id === 'string' && typeof value.message === 'string'
    && typeof value.timestamp === 'number' && Number.isFinite(new Date(value.timestamp).getTime())
    && (value.tick === undefined || isCount(value.tick))
    && (value.event === undefined || (isCount(value.tick) && isActivityEvent(value.event)))
    && (value.type === 'info' || value.type === 'warning' || value.type === 'success' || value.type === 'error');
}

// Only merge data fields. Persisted values must never replace store actions.
export function readSave(key: string, raw: string, reportDamage: () => void) {
  let saved: unknown;
  try {
    saved = JSON.parse(raw);
  } catch {
    reportDamage();
    return null;
  }
  if (!isRecord(saved) || !isRecord(saved.state)) {
    reportDamage();
    return null;
  }
  const state = saved.state;
  const version = typeof saved.version === 'number' ? saved.version : undefined;
  switch (key) {
    case 'capacity-storage': {
      const buildings = { ...emptyBuildings };
      const saved = state.buildings;
      if (!isRecord(saved)) reportDamage();
      else for (const key of resources) {
        const n = saved[key];
        if (isCount(n) && Number.isSafeInteger(storageCost(key, n))) buildings[key] = n;
        else reportDamage();
      }
      return { version, state: { buildings, construction: readConstruction(state.construction, resources, reportDamage) } };
    }
    case 'beaver-storage': {
      const beavers: Beaver[] = [];
      if (!Array.isArray(state.beavers)) {
        reportDamage();
        return null;
      }
      for (const entry of state.beavers) {
        if (!isRecord(entry) || typeof entry.name !== 'string' || !entry.name.trim()
          || typeof entry.health !== 'number' || !(entry.health > 0 && entry.health <= MAX_BEAVER_HEALTH)) {
          reportDamage();
          continue;
        }
        const { name, health, age, birthday } = entry;
        const job = isJob(entry.job) ? entry.job : undefined;
        if (!isCount(age) || !isCount(birthday) || job !== entry.job) reportDamage();
        beavers.push({
          name, health, age: isCount(age) ? age : 0, birthday: isCount(birthday) ? birthday : 0,
          job,
        });
      }
      return { version, state: { beavers } };
    }
    case 'project-storage': {
      if (version !== undefined && version !== 0 && version !== PROJECT_SAVE_VERSION) {
        reportDamage();
        return null;
      }
      const { survey, surveyFailed } = state;
      const savedWork = version === PROJECT_SAVE_VERSION ? SURVEY_WORK : legacySurveyWork;
      const validSurvey = isCount(survey) && survey <= savedWork && state.workshop === true;
      const research = { sawmill: 0, science: 0, irrigation: false, irrigatedBushes: 0 };
      legacyFoodAmount(state, savedWork, reportDamage);
      if (validSurvey && survey === savedWork) {
        if (state.sawmill !== undefined) {
          if (isCount(state.sawmill) && state.sawmill <= SAWMILL_LEVELS) research.sawmill = state.sawmill;
          else reportDamage();
        }
        if (state.irrigation !== undefined && typeof state.irrigation !== 'boolean') reportDamage();
        research.irrigation = state.irrigation === true;
        if (state.irrigatedBushes !== undefined) {
          if (research.irrigation && isCount(state.irrigatedBushes)) research.irrigatedBushes = state.irrigatedBushes;
          else if (state.irrigatedBushes !== 0) reportDamage();
        }
        const science = state.science ?? 0;
        if (typeof science !== 'number' || !Number.isFinite(science) || science < 0) reportDamage();
        else research.science = science;
      }
      if (survey != null && !validSurvey) reportDamage();
      if (surveyFailed !== undefined && (typeof surveyFailed !== 'boolean'
        || (surveyFailed && (!validSurvey || survey !== 0)))) reportDamage();
      if (typeof state.workshop !== 'boolean') reportDamage();
      if (state.protectedBushes !== undefined && !isCount(state.protectedBushes)) reportDamage();
      const progress: ProjectProgress = {
        ...research,
        survey: validSurvey ? Math.floor(survey * SURVEY_WORK / savedWork) : null,
        surveyFailed: validSurvey && survey === 0 && surveyFailed === true,
        workshop: state.workshop === true,
        protectedBushes: state.workshop === true && isCount(state.protectedBushes) ? state.protectedBushes : 0,
      };
      return { version: PROJECT_SAVE_VERSION, state: { ...progress, construction: readConstruction(state.construction, projectConstruction, reportDamage) } };
    }
    case 'log-storage': {
      const logs = Array.isArray(state.logs) ? state.logs.filter(isLog) : [];
      if (!Array.isArray(state.logs) || logs.length !== state.logs.length) reportDamage();
      return { version, state: { logs: retainActivity(logs) } };
    }
    case 'berry-bush-storage':
    case 'lodge-storage': {
      const field = key === 'lodge-storage' ? 'lodges' : 'berryBushes';
      const count = state[field];
      if (!isCount(count)) reportDamage();
      return {
        version,
        state: {
          [field]: isCount(count) ? count : 0,
          ...(key === 'lodge-storage' ? { construction: readConstruction(state.construction, lodgeConstruction, reportDamage) } : {}),
        },
      };
    }
    default:
      // Resource and clock stores validate their own fields during merge.
      return { version, state };
  }
}
