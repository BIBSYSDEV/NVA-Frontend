import { CristinProject } from '../../../../../types/project.types';
import { User } from '../../../../../types/user.types';
import {
  isRekProject,
  userIsProjectManager,
} from '../../../../registration/description_tab/projects_field/projectHelpers';

/**
 * Decides whether the user can add, replace or remove the approval linked to an existing project.
 * NOTE: Only the project manager can do this. Projects from REK stay locked for now, but will be opened later.
 *
 * @param user The signed in user, or null when nobody is signed in
 * @param project The saved project
 * @returns true when the user can change the linked approval
 */
export const canChangeLinkedApproval = (user: User | null, project: CristinProject) =>
  !isRekProject(project) && userIsProjectManager(user, project);
