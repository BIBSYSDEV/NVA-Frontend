import { useTranslation } from 'react-i18next';
import { WithEtag } from '../../../../api/etag-helpers';
import { useFetchClinicalTrialPeriods } from '../../../../api/hooks/useFetchClinicalTrialPeriods';
import { useFetchClinicalTrialReport } from '../../../../api/hooks/useFetchClinicalTrialReport';
import {
  ClinicalTrialPeriod,
  ClinicalTrialStatus,
  ClinicalTrialSubmission,
} from '../../../../types/clinical-trial.types';
import { getCurrentClinicalTrialPeriod } from '../../_utils/clinical-trial-helpers';

export interface KbsInclusions {
  currentPeriod: ClinicalTrialPeriod | null;
  savedReport: WithEtag<ClinicalTrialSubmission> | null;
  reportStatus: ClinicalTrialStatus | undefined;
  isLoading: boolean;
  errorMessage: string | null;
}

/**
 * Fetches what reporting inclusions needs: the period being reported in, and the numbers already submitted for it.
 * The two belong together because the second is fetched for the first, which is also why they report one loading
 * state and one error between them.
 *
 * @param projectIdentifier The identifier of the project reporting
 * @param enabled Whether the project has anything to report. A project that has not been assessed as reportable
 * neither makes these requests nor says that they failed
 * @returns The period and the numbers, with the state of fetching them
 */
export const useKbsInclusions = (projectIdentifier: string, enabled: boolean): KbsInclusions => {
  const { t } = useTranslation();

  const periodsQuery = useFetchClinicalTrialPeriods(enabled);
  const currentPeriod = getCurrentClinicalTrialPeriod(periodsQuery.data);
  const reportQuery = useFetchClinicalTrialReport(projectIdentifier, enabled ? currentPeriod?.identifier : undefined);

  // NOTE: A failure is only worth reporting when it leaves nothing to show. A refetch that fails still has what it
  // fetched last time, and replacing the form with an error message would throw away the numbers the user has
  // typed into it. `null` is not such a failure: it is the answer a period nobody has reported in yet gives
  const hasNoPeriod = periodsQuery.isError && periodsQuery.data === undefined;
  const hasNoReport = reportQuery.isError && reportQuery.data === undefined;

  return {
    currentPeriod,
    savedReport: reportQuery.data ?? null,
    reportStatus: reportQuery.data?.value.status,
    // NOTE: The numbers wait for the periods as well as for themselves, since their own query does not count as
    // loading while it is still disabled for want of a period
    isLoading: periodsQuery.isLoading || reportQuery.isLoading,
    errorMessage: hasNoPeriod
      ? t('feedback.error.get_clinical_trial_periods')
      : hasNoReport
        ? t('feedback.error.get_clinical_trial_report')
        : null,
  };
};
