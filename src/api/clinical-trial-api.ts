import {
  ClinicalTrial,
  ClinicalTrialAssessment,
  ClinicalTrialInclusions,
  ClinicalTrialPeriodsResponse,
  ClinicalTrialReport,
  ClinicalTrialStatus,
} from '../types/clinical-trial.types';
import { CristinApiPath } from './apiPaths';
import { authenticatedApiRequest2 } from './apiRequest';
import { WithEtag, withEtag } from './etag-helpers';

const getClinicalTrialPath = (projectIdentifier: string) =>
  `${CristinApiPath.Project}/${projectIdentifier}/clinical-trial`;

const getClinicalTrialReportPath = (projectIdentifier: string, periodIdentifier: string) =>
  `${getClinicalTrialPath(projectIdentifier)}/${periodIdentifier}`;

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

/**
 * Withdraws the assessment of a project, so that it can be answered again. The status is the whole payload, since
 * the answer being withdrawn is what is written, not a new answer
 */
export const withdrawClinicalTrial = async (projectIdentifier: string, etag: string | undefined) => {
  const withdrawClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'PUT',
    headers: ifMatch(etag),
    data: { status: ClinicalTrialStatus.Withdrawn },
  });
  return withdrawClinicalTrialResponse.data;
};

export const fetchClinicalTrialPeriods = async (signal?: AbortSignal) => {
  const fetchClinicalTrialPeriodsResponse = await authenticatedApiRequest2<ClinicalTrialPeriodsResponse>({
    url: CristinApiPath.ClinicalTrialPeriod,
    signal,
  });
  return fetchClinicalTrialPeriodsResponse.data.periods;
};

export const fetchClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  signal?: AbortSignal
) => {
  const fetchClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialReport>({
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
  const createClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialReport>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'POST',
    data: inclusions,
  });
  return createClinicalTrialReportResponse.data;
};

// TODO: Submitting a report is missing, since the API does not document an operation for it. Saving inclusions
// leaves the status alone, so there has to be something else that moves a report from "Pågår" to "Levert". Add it
// here once the API says what it is

export const updateClinicalTrialReport = async (
  projectIdentifier: string,
  periodIdentifier: string,
  inclusions: WithEtag<ClinicalTrialInclusions>
) => {
  const updateClinicalTrialReportResponse = await authenticatedApiRequest2<ClinicalTrialReport>({
    url: getClinicalTrialReportPath(projectIdentifier, periodIdentifier),
    method: 'PUT',
    headers: ifMatch(inclusions.etag),
    data: inclusions.value,
  });
  return updateClinicalTrialReportResponse.data;
};
