import { CristinProject } from '../../../types/project.types';
import { User } from '../../../types/user.types';
import { isClinicalTrialAdmin } from '../../../utils/user-helpers';
import { userIsProjectManager } from '../../registration/description_tab/projects_field/projectHelpers';

/**
 * Decides whether a project qualifies for KBS reporting and the user may answer for it. Only projects that are
 * eligible for clinical trial reporting have the assessment. The project manager answers on behalf of the project,
 * and clinical trial admins may answer for any eligible project. Whether the feature itself is available is a
 * separate question, decided by the beta flag.
 *
 * @param user The signed in user, or null when nobody is signed in
 * @param project The project shown on the landing page
 * @returns true when the user may answer the KBS assessment for the project
 */
export const canSeeKbsPanel = (user: User | null, project: CristinProject) =>
  !!project.clinicalTrialEligible && (isClinicalTrialAdmin(user) || userIsProjectManager(user, project));
