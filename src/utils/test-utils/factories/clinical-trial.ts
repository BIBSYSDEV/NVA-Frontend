import { ClinicalTrialApiPath, CristinApiPath } from '../../../api/apiPaths';
import {
  ClinicalTrial,
  ClinicalTrialInclusion,
  ClinicalTrialPeriod,
  ClinicalTrialReportable,
  ClinicalTrialStatus,
  ClinicalTrialSubmission,
} from '../../../types/clinical-trial.types';
import { organizationBaseUrl } from '../msw/fixtures/organizations';
import { apiBaseUrl } from '../msw/urls';

/**
 * Builds a KBS period.
 *
 * @param overrides Fields to override on the default period. An `identifier` given on its own also decides the `id`,
 * so that the two cannot disagree.
 * @returns A period the API would serve.
 */
export const makeClinicalTrialPeriod = (overrides: Partial<ClinicalTrialPeriod> = {}): ClinicalTrialPeriod => {
  const identifier = overrides.identifier ?? '2030';

  return {
    type: 'Period',
    id: `${apiBaseUrl}${ClinicalTrialApiPath.Period}/${identifier}`,
    identifier,
    ...overrides,
  };
};

/**
 * Builds the KBS assessment of a project.
 *
 * @param overrides Fields to override on the default assessment, which is reportable with no organizations and
 * nothing submitted.
 * @returns An assessment as the API would serve it.
 */
export const makeClinicalTrial = (overrides: Partial<ClinicalTrial> = {}): ClinicalTrial => {
  const project = overrides.project ?? `${apiBaseUrl}${CristinApiPath.Project}/1`;

  return {
    type: 'ClinicalTrial',
    id: `${project}/clinical-trial`,
    project,
    reportable: ClinicalTrialReportable.Yes,
    organizations: [],
    submissions: [],
    ...overrides,
  };
};

/**
 * Builds one organization's inclusions, as they appear inside a submission.
 *
 * @param overrides Fields to override on the default inclusion, which counts no patients.
 * @returns An inclusion as the API would serve it.
 */
export const makeClinicalTrialInclusion = (
  overrides: Partial<ClinicalTrialInclusion> = {}
): ClinicalTrialInclusion => ({
  type: 'Inclusion',
  organization: `${organizationBaseUrl}/185.90.0.0`,
  count: 0,
  ...overrides,
});

/**
 * Builds the inclusions a project has submitted in one period.
 *
 * @param overrides Fields to override on the default submission, which has no inclusions and is `Submitted`.
 * There is no status that means "not submitted yet" — a project with nothing to show has no submission at all —
 * so a test about numbers that can still be changed has to say so by overriding the status. A `project` or
 * `period` given on its own also decides the `id`, so that the three cannot disagree.
 * @returns A submission as the API would serve it.
 */
export const makeClinicalTrialSubmission = (
  overrides: Partial<ClinicalTrialSubmission> = {}
): ClinicalTrialSubmission => {
  const period = overrides.period ?? '2030';
  const project = overrides.project ?? `${apiBaseUrl}${CristinApiPath.Project}/1`;

  return {
    type: 'Submission',
    id: `${project}/clinical-trial/${period}`,
    project,
    period,
    status: ClinicalTrialStatus.Submitted,
    inclusions: [],
    ...overrides,
  };
};
