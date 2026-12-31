export interface Beaver {
  name: string;
  age: number;
  health: number;
  job?: string;
  birthday: number;
}

export const jobNames = {
  woodGnawer: 'Wood Gnawer',
  mudDigger: 'Mud Digger',
  surveyor: 'Surveyor',
  researcher: 'Researcher',
  irrigator: 'Irrigator',
};

export function isJob(value: unknown): value is keyof typeof jobNames {
  return typeof value === 'string' && Object.hasOwn(jobNames, value);
}
