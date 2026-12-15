import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchClinicalTrialPeriods } from '../clinical-trial-api';

export const clinicalTrialPeriodsQueryKey = 'clinicalTrialPeriods';

/**
 * Fetches every KBS period there is. The periods are the same for all projects, so the query is not scoped to one.
 *
 * @param enabled Whether the periods are needed at all. A project that is not reportable has nothing to report in,
 * so it should not ask for them, nor report that asking failed
 */
export const useFetchClinicalTrialPeriods = (enabled = true) => {
  const { t } = useTranslation();

  return useQuery({
    enabled,
    queryKey: [clinicalTrialPeriodsQueryKey],
    queryFn: ({ signal }) => fetchClinicalTrialPeriods(signal),
    meta: { errorMessage: t('feedback.error.get_clinical_trial_periods') },
  });
};
