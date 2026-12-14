import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchClinicalTrialPeriods } from '../clinical-trial-api';

export const clinicalTrialPeriodsQueryKey = 'clinicalTrialPeriods';

/** Fetches every KBS period there is. The periods are the same for all projects, so the query is not scoped to one */
export const useFetchClinicalTrialPeriods = () => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: [clinicalTrialPeriodsQueryKey],
    queryFn: ({ signal }) => fetchClinicalTrialPeriods(signal),
    meta: { errorMessage: t('feedback.error.get_clinical_trial_periods') },
  });
};
