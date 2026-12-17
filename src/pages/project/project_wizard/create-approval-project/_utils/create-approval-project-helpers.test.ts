import { describe, expect, test } from 'vitest';
import { makeApproval } from '../../../../../utils/test-utils/factories/approval';
import { makeNewProject } from '../../../../../utils/test-utils/factories/project';
import { makeOrganization } from '../../../../../utils/test-utils/factories/organization';
import { makeUser } from '../../../../../utils/test-utils/factories/user';
import { apiBaseUrl } from '../../../../../utils/test-utils/msw/urls';
import { createProjectFromApproval } from './create-approval-project-helpers';

const institution = makeOrganization({
  id: `${apiBaseUrl}/cristin/organization/185.0.0.0`,
  labels: { nb: 'Universitetet i Oslo' },
});

const user = makeUser({
  cristinId: `${apiBaseUrl}/cristin/person/1`,
  givenName: 'Ola',
  familyName: 'Nordmann',
});

const approval = makeApproval({
  id: `${apiBaseUrl}/approval/1`,
  title: 'A study of diabetes',
  identifiers: [{ type: 'Identifier', name: 'REK', value: '123456' }],
});

describe('createProjectFromApproval()', () => {
  test('Uses the approval title, attaches the approval and adds the user as project manager', () => {
    const project = createProjectFromApproval(makeNewProject(), approval, user, institution);

    expect(project.title).toBe('A study of diabetes');
    expect(project.coordinatingInstitution).toEqual(institution);
    expect(project.contributors).toEqual([
      {
        identity: { type: 'Person', id: user.cristinId, firstName: 'Ola', lastName: 'Nordmann' },
        roles: [
          {
            type: 'ProjectManager',
            affiliation: { type: 'Organization', id: institution.id, labels: institution.labels },
          },
        ],
      },
    ]);
    expect(project.linkedApprovals).toEqual([{ type: 'Approval', id: approval.id }]);
  });

  test('Leaves the affiliation of the project manager empty when the institution has no id', () => {
    const project = createProjectFromApproval(makeNewProject(), approval, user, makeOrganization());

    expect(project.contributors[0].roles).toEqual([{ type: 'ProjectManager', affiliation: undefined }]);
  });

  test('Links to approvals from any source', () => {
    const unknownSourceApproval = makeApproval({ identifiers: [{ type: 'Identifier', name: 'Unknown', value: '1' }] });
    const project = createProjectFromApproval(makeNewProject(), unknownSourceApproval, user, institution);

    expect(project.linkedApprovals).toEqual([{ type: 'Approval', id: unknownSourceApproval.id }]);
  });

  test.each([
    ['there is no user', null],
    ['the user has no Cristin id', makeUser({ ...user, cristinId: undefined })],
  ])('Keeps the existing contributors when %s', (_, projectUser) => {
    const project = createProjectFromApproval(makeNewProject(), approval, projectUser, institution);

    expect(project.contributors).toEqual(makeNewProject().contributors);
  });
});
