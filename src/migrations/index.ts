import * as migration_20261206_083510_initial from './20261206_083510_initial';
import * as migration_20261206_090053_documents_url from './20261206_090053_documents_url';

export const migrations = [
  {
    up: migration_20261206_083510_initial.up,
    down: migration_20261206_083510_initial.down,
    name: '20261206_083510_initial',
  },
  {
    up: migration_20261206_090053_documents_url.up,
    down: migration_20261206_090053_documents_url.down,
    name: '20261206_090053_documents_url'
  },
];
