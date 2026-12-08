import { describe, expect, test } from 'vitest';
import { makeProject, makeProjectContributor } from '../../../../../utils/test-utils/factories/project';
import { makeUser } from '../../../../../utils/test-utils/factories/user';
import { apiBaseUrl } from '../../../../../utils/test-utils/msw/urls';
import { canChangeLinkedApproval } from './related-approval-helpers';

const projectManagerId = `${apiBaseUrl}/cristin/person/1`;
const projectManager = makeUser({ cristinId: projectManagerId });

const project = makeProject({
  contributors: [
    makeProjectContributor({ identity: { type: 'Person', id: projectManagerId, firstName: '', lastName: '' } }),
  ],
});

describe('canChangeLinkedApproval()', () => {
  test('Lets the project manager change the approval', () => {
    expect(canChangeLinkedApproval(projectManager, project)).toBe(true);
  });

  test('Does not let other users change the approval, not even editors', () => {
    const editor = makeUser({ cristinId: `${apiBaseUrl}/cristin/person/2`, isEditor: true });

    expect(canChangeLinkedApproval(editor, project)).toBe(false);
  });

  test('Does not let anyone change the approval when nobody is signed in', () => {
    expect(canChangeLinkedApproval(null, project)).toBe(false);
  });

  test('Keeps the approval of a project from REK locked, also for the project manager', () => {
    const rekProject = makeProject({ ...project, created: { sourceShortName: 'REK' } });

    expect(canChangeLinkedApproval(projectManager, rekProject)).toBe(false);
  });
});
