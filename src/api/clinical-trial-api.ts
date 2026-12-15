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

export const createClinicalTrial = async (projectIdentifier: string, assessment: ClinicalTrialAssessment) => {
  const createClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'POST',
    data: assessment,
  });
  return createClinicalTrialResponse.data;
};

export const updateClinicalTrial = async (projectIdentifier: string, assessment: WithEtag<ClinicalTrialAssessment>) => {
  const updateClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'PUT',
    headers: ifMatch(assessment.etag),
    data: assessment.value,
  });
  return updateClinicalTrialResponse.data;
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
  const createClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialSubmission>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'POST',
    data: inclusions,
  });
  return createClinicalTrialReportResponse.data;
};

export const updateClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  inclusions: WithEtag<ClinicalTrialInclusions>
) => {
  const updateClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialSubmission>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'PUT',
    headers: ifMatch(inclusions.etag),
    data: inclusions.value,
  });
  return updateClinicalTrialReportResponse.data;
};
