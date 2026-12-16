import {
  ClinicalTrial,
  ClinicalTrialAssessment,
  ClinicalTrialInclusions,
  ClinicalTrialPeriodsResponse,
  ClinicalTrialSubmission,
} from '../types/clinical-trial.types';
import { ClinicalTrialApiPath, CristinApiPath } from './apiPaths';
import { authenticatedApiRequest2 } from './apiRequest';
import { WithEtag, withEtag } from './etag-helpers';

const getClinicalTrialPath = (projectIdentifier: string) =>
  `${CristinApiPath.Project}/${projectIdentifier}/clinical-trial`;

const getClinicalTrialReportPath = (projectIdentifier: string, periodIdentifier: string) =>
  `${getClinicalTrialPath(projectIdentifier)}/${periodIdentifier}`;

/**
 * Builds the header that makes a write conditional on the version it was based on.
 *
 * @param etag The ETag of the value being written, if it came from a response that carried one
 * @returns The If-Match header, or nothing when there is no version to be conditional on
 */
const ifMatch = (etag: string | undefined) => (etag ? { 'If-Match': etag } : undefined);

export const fetchClinicalTrial = async (projectIdentifier: string, signal?: AbortSignal) => {
  const fetchClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    signal,
  });
  return withEtag(fetchClinicalTrialResponse);
};

// NOTE: The writes answer 204 with an empty body, and nothing reads their result anyway: the hooks invalidate the
// query instead, so that the next GET is what the view and the next If-Match are built from
export const createClinicalTrial = async (projectIdentifier: string, assessment: ClinicalTrialAssessment) => {
  await authenticatedApiRequest2<void>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'POST',
    data: assessment,
  });
};

export const updateClinicalTrial = async (projectIdentifier: string, assessment: WithEtag<ClinicalTrialAssessment>) => {
  await authenticatedApiRequest2<void>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'PUT',
    headers: ifMatch(assessment.etag),
    data: assessment.value,
  });
};

export const fetchClinicalTrialPeriods = async (signal?: AbortSignal) => {
  const fetchClinicalTrialPeriodsResponse = await authenticatedApiRequest2<ClinicalTrialPeriodsResponse>({
    url: ClinicalTrialApiPath.Period,
    signal,
  });
  return fetchClinicalTrialPeriodsResponse.data.periods;
};

export const fetchClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  signal?: AbortSignal
) => {
  const fetchClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialSubmission>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    signal,
  });
  return withEtag(fetchClinicalTrialReportResponse);
};

export const createClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  inclusions: ClinicalTrialInclusions
) => {
  await authenticatedApiRequest2<void>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'POST',
    data: inclusions,
  });
};

export const updateClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  inclusions: WithEtag<ClinicalTrialInclusions>
) => {
  await authenticatedApiRequest2<void>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'PUT',
    headers: ifMatch(inclusions.etag),
    data: inclusions.value,
  });
};
