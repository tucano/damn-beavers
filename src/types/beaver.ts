export interface Beaver {
  name: string;
  age: number;
  health: number;
  stamina?: number;
  job?: JobId;
  birthday: number;
}

export const jobIds = ['woodGnawer', 'mudDigger', 'surveyor', 'researcher', 'irrigator'] as const;

export type JobId = (typeof jobIds)[number];

export function isJob(value: unknown): value is JobId {
  return jobIds.some(id => id === value);
}
