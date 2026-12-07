import { describe, expect, test } from 'vitest';
import {
  makeProject,
  makeProjectContributor,
  makeProjectContributorIdentity,
} from '../../../utils/test-utils/factories/project';
import { makeUser } from '../../../utils/test-utils/factories/user';
import { apiBaseUrl } from '../../../utils/test-utils/msw/urls';
import { canSeeKbsPanel } from './kbs-helpers';

const projectManagerId = `${apiBaseUrl}/cristin/person/1`;
const otherPersonId = `${apiBaseUrl}/cristin/person/2`;

const projectManager = makeProjectContributor({
  identity: makeProjectContributorIdentity({ id: projectManagerId }),
  roles: [{ type: 'ProjectManager', affiliation: undefined }],
});

const participant = makeProjectContributor({
  identity: makeProjectContributorIdentity({ id: otherPersonId }),
  roles: [{ type: 'ProjectParticipant', affiliation: undefined }],
});

describe('canSeeKbsPanel()', () => {
  test('Returns true when the project is eligible and the user is its project manager', () => {
    expect(
      canSeeKbsPanel(
        makeUser({ cristinId: projectManagerId }),
        makeProject({ contributors: [projectManager, participant], clinicalTrialEligible: true })
      )
    ).toBe(true);
  });

  test.each([
    ['the project is not eligible', false],
    ['the project has no eligibility', undefined],
  ])('Returns false when %s', (_, clinicalTrialEligible) => {
    expect(
      canSeeKbsPanel(
        makeUser({ cristinId: projectManagerId }),
        makeProject({ contributors: [projectManager], clinicalTrialEligible })
      )
    ).toBe(false);
  });

  test('Returns false when the user is a participant and not the project manager', () => {
    expect(
      canSeeKbsPanel(
        makeUser({ cristinId: otherPersonId }),
        makeProject({ contributors: [projectManager, participant], clinicalTrialEligible: true })
      )
    ).toBe(false);
  });

  test('Returns false when the project has no project manager', () => {
    expect(
      canSeeKbsPanel(
        makeUser({ cristinId: projectManagerId }),
        makeProject({ contributors: [participant], clinicalTrialEligible: true })
      )
    ).toBe(false);
  });

  test.each([
    ['there is no user', null],
    ['the user has no Cristin id', makeUser()],
  ])('Returns false when %s', (_, user) => {
    expect(canSeeKbsPanel(user, makeProject({ contributors: [projectManager], clinicalTrialEligible: true }))).toBe(
      false
    );
  });
});
