import * as migration_20261206_083510_initial from './20261206_083510_initial'
import * as migration_20261206_090053_documents_url from './20261206_090053_documents_url'
import * as migration_20261206_114332_leaders_bio_about_values from './20261206_114332_leaders_bio_about_values'
import * as migration_20261206_140652_about_facts from './20261206_140652_about_facts'
import * as migration_20261206_154241_useful_links_logo from './20261206_154241_useful_links_logo'
import * as migration_20261206_172655_international_program_image from './20261206_172655_international_program_image'
import * as migration_20261217_170000_admission_step_optional from './20261217_170000_admission_step_optional'

export const migrations = [
  {
    up: migration_20261206_083510_initial.up,
    down: migration_20261206_083510_initial.down,
    name: '20261206_083510_initial',
  },
  {
    up: migration_20261206_090053_documents_url.up,
    down: migration_20261206_090053_documents_url.down,
    name: '20261206_090053_documents_url',
  },
  {
    up: migration_20261206_114332_leaders_bio_about_values.up,
    down: migration_20261206_114332_leaders_bio_about_values.down,
    name: '20261206_114332_leaders_bio_about_values',
  },
  {
    up: migration_20261206_140652_about_facts.up,
    down: migration_20261206_140652_about_facts.down,
    name: '20261206_140652_about_facts',
  },
  {
    up: migration_20261206_154241_useful_links_logo.up,
    down: migration_20261206_154241_useful_links_logo.down,
    name: '20261206_154241_useful_links_logo',
  },
  {
    up: migration_20261206_172655_international_program_image.up,
    down: migration_20261206_172655_international_program_image.down,
    name: '20261206_172655_international_program_image',
  },
  {
    up: migration_20261217_170000_admission_step_optional.up,
    down: migration_20261217_170000_admission_step_optional.down,
    name: '20261217_170000_admission_step_optional',
  },
]
