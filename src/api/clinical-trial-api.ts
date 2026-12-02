import { ClinicalTrial } from '../types/clinical-trial.types';
import { CristinApiPath } from './apiPaths';
import { authenticatedApiRequest2 } from './apiRequest';

const getClinicalTrialPath = (projectIdentifier: string) =>
  `${CristinApiPath.Project}/${projectIdentifier}/clinical-trial`;

export const fetchClinicalTrial = async (projectIdentifier: string, signal?: AbortSignal) => {
  const fetchClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    signal,
  });
  return fetchClinicalTrialResponse.data;
};

export const createClinicalTrial = async (projectIdentifier: string, clinicalTrial: ClinicalTrial) => {
  const createClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'POST',
    data: clinicalTrial,
  });
  return createClinicalTrialResponse.data;
};

export const updateClinicalTrial = async (projectIdentifier: string, clinicalTrial: ClinicalTrial) => {
  const updateClinicalTrialResponse = await authenticatedApiRequest2<ClinicalTrial>({
    url: getClinicalTrialPath(projectIdentifier),
    method: 'PUT',
    data: clinicalTrial,
  });
  return updateClinicalTrialResponse.data;
};
