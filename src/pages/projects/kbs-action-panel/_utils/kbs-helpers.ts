import { CristinProject } from '../../../../types/project.types';
import { User } from '../../../../types/user.types';
import { getProjectManagers } from '../../../registration/description_tab/projects_field/projectHelpers';

/**
 * Decides whether the KBS panel is shown for a project. Only projects that qualify for clinical trial reporting
 * have the panel, and only the project manager can answer on behalf of the project.
 *
 * @param user The signed in user, or null when nobody is signed in
 * @param project The project shown on the landing page
 * @returns true when the panel should be shown
 */
export const canSeeKbsPanel = (user: User | null, project: CristinProject) =>
  !!project.clinicalTrialEligible &&
  !!user?.cristinId &&
  getProjectManagers(project.contributors).some((projectManager) => projectManager.identity.id === user.cristinId);
