/**
 * Factories for project entities. Each factory returns the smallest valid object with typed defaults, so a test
 * only has to state the fields it actually asserts on.
 */
import {
  CristinProject,
  emptyProject,
  ProjectContributor,
  ProjectContributorIdentity,
  SaveCristinProject,
} from '../../../types/project.types';

export const makeProjectContributorIdentity = (
  overrides: Partial<ProjectContributorIdentity> = {}
): ProjectContributorIdentity => ({
  type: 'Person',
  firstName: 'Kari',
  lastName: 'Nordmann',
  ...overrides,
});

export const makeProjectContributor = (overrides: Partial<ProjectContributor> = {}): ProjectContributor => ({
  identity: makeProjectContributorIdentity(),
  roles: [{ type: 'ProjectManager', affiliation: undefined }],
  ...overrides,
});

/** Builds a project that is being created, which is `emptyProject` without the fields a saved project has */
export const makeNewProject = (overrides: Partial<SaveCristinProject> = {}): SaveCristinProject => ({
  ...structuredClone(emptyProject),
  ...overrides,
});

/** Builds a saved project, which is `emptyProject` plus the fields a project only has once it has been created */
export const makeProject = (overrides: Partial<CristinProject> = {}): CristinProject => ({
  ...structuredClone(emptyProject),
  id: '',
  identifiers: [],
  status: 'ACTIVE',
  alternativeTitles: [],
  created: { sourceShortName: 'NVA' },
  ...overrides,
});
