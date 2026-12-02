import { ClinicalTrial } from '../types/clinical-trial.types';
import { CristinApiPath } from './apiPaths';
import { authenticatedApiRequest2 } from './apiRequest';

const getClinicalTrialPath = (projectIdentifier: string) =>
  `${CristinApiPath.Project}/${projectIdentifier}/clinical-trial`;

export const fetchClinicalTrial = async (projectIdentifier: string, signal?: AbortSignal) => {
  const fetchClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    headers: { Accept: 'application/json' },
    signal,
  });
  return fetchClinicalTrialResponse.data;
};

export const createClinicalTrial = (projectIdentifier: string, clinicalTrial: ClinicalTrial) =>
  authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'POST',
    data: clinicalTrial,
  });

export const updateClinicalTrial = (projectIdentifier: string, clinicalTrial: ClinicalTrial) =>
  authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'PUT',
    data: clinicalTrial,
  });
