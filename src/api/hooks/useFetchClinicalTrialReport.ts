import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { fetchClinicalTrialReport } from '../clinical-trial-api';

export const clinicalTrialReportQueryKey = 'clinicalTrialReport';

/** Fetches the inclusions a project has reported in one period, or null if it has not reported any yet */
export const useFetchClinicalTrialReport = (projectIdentifier = '', periodIdentifier = '') => {
  const { t } = useTranslation();

  return useQuery({
    enabled: !!projectIdentifier && !!periodIdentifier,
    queryKey: [clinicalTrialReportQueryKey, projectIdentifier, periodIdentifier],
    queryFn: async ({ signal }) => {
      try {
        return await fetchClinicalTrialReport(projectIdentifier, periodIdentifier, signal);
      } catch (error) {
        // NOTE: A project that has not reported anything in this period yet has no report, so 404 is an expected
        // answer
        if (isAxiosError(error) && error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    meta: { errorMessage: t('feedback.error.get_clinical_trial_report') },
  });
};
