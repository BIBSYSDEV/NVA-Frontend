import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { fetchClinicalTrial } from '../clinical-trial-api';

export const clinicalTrialQueryKey = 'clinicalTrial';

export const useFetchClinicalTrial = (projectIdentifier = '') => {
  const { t } = useTranslation();

  return useQuery({
    enabled: !!projectIdentifier,
    queryKey: [clinicalTrialQueryKey, projectIdentifier],
    queryFn: async ({ signal }) => {
      try {
        return await fetchClinicalTrial(projectIdentifier, signal);
      } catch (error) {
        // NOTE: A project that has not been assessed yet has no clinical trial, so 404 is an expected answer
        if (isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    meta: { errorMessage: t('feedback.error.get_clinical_trial') },
  });
};
