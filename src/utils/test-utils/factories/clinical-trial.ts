import { CristinApiPath } from '../../../api/apiPaths';
import {
  ClinicalTrial,
  ClinicalTrialPeriod,
  ClinicalTrialReportable,
  ClinicalTrialReport,
} from '../../../types/clinical-trial.types';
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
    id: `${apiBaseUrl}${CristinApiPath.ClinicalTrialPeriod}/${identifier}`,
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
export const makeClinicalTrial = (overrides: Partial<ClinicalTrial> = {}): ClinicalTrial => ({
  reportable: ClinicalTrialReportable.Yes,
  organizations: [],
  submissions: [],
  ...overrides,
});

/**
 * Builds the inclusions a project has reported in one period.
 *
 * @param overrides Fields to override on the default report, which has no inclusions and no status. A `project` or
 * `period` given on its own also decides the `id`, so that the three cannot disagree.
 * @returns A report as the API would serve it.
 */
export const makeClinicalTrialReport = (overrides: Partial<ClinicalTrialReport> = {}): ClinicalTrialReport => {
  const period = overrides.period ?? '2030';
  const project = overrides.project ?? `${apiBaseUrl}${CristinApiPath.Project}/1`;

  return {
    id: `${project}/clinical-trial/${period}`,
    project,
    period,
    inclusions: [],
    ...overrides,
  };
};
