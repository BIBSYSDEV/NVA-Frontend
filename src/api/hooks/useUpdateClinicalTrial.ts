import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setNotification } from '../../redux/notificationSlice';
import { ClinicalTrial, ClinicalTrialAssessment } from '../../types/clinical-trial.types';
import { createClinicalTrial, updateClinicalTrial } from '../clinical-trial-api';
import { isConcurrentWriteError, WithEtag } from '../etag-helpers';
import { clinicalTrialQueryKey } from './useFetchClinicalTrial';

/**
 * Saves the clinical trial of a project, creating it the first time and updating it afterwards.
 *
 * @param projectIdentifier The identifier of the project the clinical trial belongs to
 * @param savedClinicalTrial The clinical trial the project has already, or null if it has not been assessed yet.
 * Its ETag is sent as If-Match, so an update cannot overwrite an answer saved by someone else in the meantime
 */
export const useUpdateClinicalTrial = (
  projectIdentifier: string,
  savedClinicalTrial: WithEtag<ClinicalTrial> | null
) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessment: ClinicalTrialAssessment) =>
      savedClinicalTrial
        ? updateClinicalTrial(projectIdentifier, { value: assessment, etag: savedClinicalTrial.etag })
        : createClinicalTrial(projectIdentifier, assessment),
    onSuccess: async () => {
      dispatch(setNotification({ message: t('feedback.success.update_clinical_trial'), variant: 'success' }));
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
    onError: async (error) => {
      dispatch(
        setNotification({
          message: isConcurrentWriteError(error)
            ? t('feedback.error.clinical_trial_changed')
            : t('feedback.error.update_clinical_trial'),
          variant: 'error',
        })
      );
      // NOTE: Any failed save can leave the cached answer and ETag behind the server, so they are replaced
      // instead of letting the user repeat a request that cannot succeed
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
  });
};
