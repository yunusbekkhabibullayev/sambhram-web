import * as migration_20261206_083510_initial from './20261206_083510_initial';

export const migrations = [
  {
    up: migration_20261206_083510_initial.up,
    down: migration_20261206_083510_initial.down,
    name: '20261206_083510_initial'
  },
];
