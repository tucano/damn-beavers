// Both GitHub Pages sites share an origin, including localStorage and Web Locks.
export const isStaging = import.meta.env.MODE === 'staging';
export const storagePrefix = isStaging ? 'damn-beavers-devel' : 'damn-beavers';
