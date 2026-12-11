import { describe, expect, test } from 'vitest';
import {
  makeProject,
  makeProjectContributor,
  makeProjectContributorIdentity,
} from '../../../../../utils/test-utils/factories/project';
import { makeUser } from '../../../../../utils/test-utils/factories/user';
import { RoleName } from '../../../../../types/user.types';
import { apiBaseUrl } from '../../../../../utils/test-utils/msw/urls';
import { getLinkedApprovalAccess, LinkedApprovalAccess } from './related-approval-helpers';

const projectManagerId = `${apiBaseUrl}/cristin/person/1`;
const projectManager = makeUser({ cristinId: projectManagerId });

const project = makeProject({
  contributors: [makeProjectContributor({ identity: makeProjectContributorIdentity({ id: projectManagerId }) })],
});

describe('getLinkedApprovalAccess()', () => {
  test('Lets anyone change the approval of a project that is being created', () => {
    expect(getLinkedApprovalAccess(null, undefined)).toBe(LinkedApprovalAccess.CanChange);
  });

  test('Lets the project manager change the approval', () => {
    expect(getLinkedApprovalAccess(projectManager, project)).toBe(LinkedApprovalAccess.CanChange);
  });

  test('Does not let other users change the approval, not even editors', () => {
    const editor = makeUser({
      cristinId: `${apiBaseUrl}/cristin/person/2`,
      customerId: `${apiBaseUrl}/customer/1`,
      roles: [RoleName.Editor],
    });

    expect(getLinkedApprovalAccess(editor, project)).toBe(LinkedApprovalAccess.LockedForNonProjectManager);
  });

  test('Does not let the creator of the project change the approval, even though the creator can edit the project', () => {
    const creatorId = `${apiBaseUrl}/cristin/person/2`;
    const creator = makeUser({ cristinId: creatorId });
    const projectWithCreator = makeProject({
      ...project,
      creator: {
        identity: makeProjectContributorIdentity({ id: creatorId }),
        roles: [{ type: 'ProjectCreator', affiliation: undefined }],
      },
    });

    expect(getLinkedApprovalAccess(creator, projectWithCreator)).toBe(LinkedApprovalAccess.LockedForNonProjectManager);
  });

  test('Does not let anyone change the approval when nobody is signed in', () => {
    expect(getLinkedApprovalAccess(null, project)).toBe(LinkedApprovalAccess.LockedForNonProjectManager);
  });

  test('Keeps the approval of a project from REK locked, also for the project manager', () => {
    const rekProject = makeProject({ ...project, created: { sourceShortName: 'REK' } });

    expect(getLinkedApprovalAccess(projectManager, rekProject)).toBe(LinkedApprovalAccess.LockedForRekProject);
  });
});
