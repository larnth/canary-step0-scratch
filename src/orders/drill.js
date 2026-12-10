import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// A drill makes the running orders service meet one of its known bugs. Each
// drill is off unless its control file exists, so the service runs clean by default.
export const drills = ['no-user', 'warehouse-down', 'cache-flood'];

const controlFolder = fileURLToPath(new URL('../../control', import.meta.url));

export function activeDrills(folder = controlFolder) {
  return drills.filter((name) => existsSync(join(folder, name)));
}
