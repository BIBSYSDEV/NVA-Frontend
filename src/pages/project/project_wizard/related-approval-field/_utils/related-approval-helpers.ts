import { CristinProject } from '../../../../../types/project.types';
import { User } from '../../../../../types/user.types';
import {
  isRekProject,
  userIsProjectManager,
} from '../../../../registration/description_tab/projects_field/projectHelpers';

export enum LinkedApprovalAccess {
  CanChange = 'CanChange',
  LockedForRekProject = 'LockedForRekProject',
  LockedForNonProjectManager = 'LockedForNonProjectManager',
}

/**
 * Decides whether the user can add, replace or remove the approval linked to a project, and if not, why.
 * Only the project manager can do this on an existing project.
 * TODO: Projects from REK are locked for now. Remove LockedForRekProject when they are opened.
 *
 * @param user The signed in user, or null when nobody is signed in
 * @param savedProject The saved project, or undefined when the project is being created
 * @returns The access the user has to the linked approval
 */
export const getLinkedApprovalAccess = (user: User | null, savedProject?: CristinProject) => {
  if (!savedProject) {
    return LinkedApprovalAccess.CanChange;
  }

  if (isRekProject(savedProject)) {
    return LinkedApprovalAccess.LockedForRekProject;
  }

  return userIsProjectManager(user, savedProject)
    ? LinkedApprovalAccess.CanChange
    : LinkedApprovalAccess.LockedForNonProjectManager;
};
