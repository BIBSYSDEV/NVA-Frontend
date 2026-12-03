import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setNotification } from '../../redux/notificationSlice';
import { ClinicalTrial } from '../../types/clinical-trial.types';
import { createClinicalTrial, updateClinicalTrial } from '../clinical-trial-api';
import { WithEtag } from '../etag-helpers';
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
    mutationFn: (clinicalTrial: ClinicalTrial) =>
      savedClinicalTrial
        ? updateClinicalTrial(projectIdentifier, { value: clinicalTrial, etag: savedClinicalTrial.etag })
        : createClinicalTrial(projectIdentifier, clinicalTrial),
    onSuccess: async () => {
      dispatch(setNotification({ message: t('feedback.success.update_clinical_trial'), variant: 'success' }));
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
    onError: async (error) => {
      // NOTE: 409 means someone else answered first, so the create should have been an update, and 412 that they
      // changed the answer after it was fetched, so the ETag is stale. Both mean the cached clinical trial is
      // behind the server, and without replacing it the user would repeat the same failing request
      const answerWasSavedByOther =
        isAxiosError(error) && (error.response?.status === 409 || error.response?.status === 412);
      dispatch(
        setNotification({
          message: answerWasSavedByOther
            ? t('feedback.error.clinical_trial_changed')
            : t('feedback.error.update_clinical_trial'),
          variant: 'error',
        })
      );
      if (answerWasSavedByOther) {
        await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
      }
    },
  });
};
