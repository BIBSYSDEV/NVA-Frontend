import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setNotification } from '../../redux/notificationSlice';
import { ClinicalTrialInclusions, ClinicalTrialSubmission } from '../../types/clinical-trial.types';
import { createClinicalTrialReport, updateClinicalTrialReport } from '../clinical-trial-api';
import { isConcurrentWriteError, WithEtag } from '../etag-helpers';
import { clinicalTrialReportQueryKey } from './useFetchClinicalTrialReport';

/**
 * Saves the inclusions a project reports in one period, creating the report the first time and updating it
 * afterwards.
 *
 * @param projectIdentifier The identifier of the project the inclusions belong to
 * @param periodIdentifier The identifier of the period they are reported in
 * @param savedReport The report the period has already, or null if nothing has been reported in it yet. Its ETag is
 * sent as If-Match, so an update cannot overwrite numbers saved by someone else in the meantime
 */
export const useUpdateClinicalTrialReport = (
  projectIdentifier: string,
  periodIdentifier: string,
  savedReport: WithEtag<ClinicalTrialSubmission> | null
) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // NOTE: Every outcome replaces the cached numbers and ETag, since a save that failed can leave them behind the
  // server and let the user repeat a request that cannot succeed
  const refetchSavedReport = () =>
    queryClient.invalidateQueries({ queryKey: [clinicalTrialReportQueryKey, projectIdentifier, periodIdentifier] });

  return useMutation({
    mutationFn: (inclusions: ClinicalTrialInclusions) =>
      savedReport
        ? updateClinicalTrialReport(projectIdentifier, periodIdentifier, {
            value: inclusions,
            etag: savedReport.etag,
          })
        : createClinicalTrialReport(projectIdentifier, periodIdentifier, inclusions),
    onSuccess: async () => {
      dispatch(setNotification({ message: t('feedback.success.update_clinical_trial_report'), variant: 'success' }));
      await refetchSavedReport();
    },
    onError: async (error) => {
      dispatch(
        setNotification({
          message: isConcurrentWriteError(error)
            ? t('feedback.error.clinical_trial_report_changed')
            : t('feedback.error.update_clinical_trial_report'),
          variant: 'error',
        })
      );
      await refetchSavedReport();
    },
  });
};
