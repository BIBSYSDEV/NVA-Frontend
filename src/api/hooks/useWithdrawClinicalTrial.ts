import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setNotification } from '../../redux/notificationSlice';
import { ClinicalTrial } from '../../types/clinical-trial.types';
import { withdrawClinicalTrial } from '../clinical-trial-api';
import { isConcurrentWriteError, WithEtag } from '../etag-helpers';
import { clinicalTrialQueryKey } from './useFetchClinicalTrial';

/**
 * Withdraws the assessment of a project, so that the question can be answered again.
 *
 * @param projectIdentifier The identifier of the project the assessment belongs to
 * @param savedClinicalTrial The assessment being withdrawn. Its ETag is sent as If-Match, so an answer saved by
 * someone else in the meantime is not withdrawn by mistake
 */
export const useWithdrawClinicalTrial = (
  projectIdentifier: string,
  savedClinicalTrial: WithEtag<ClinicalTrial> | null
) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => withdrawClinicalTrial(projectIdentifier, savedClinicalTrial?.etag),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
    onError: async (error) => {
      dispatch(
        setNotification({
          message: isConcurrentWriteError(error)
            ? t('feedback.error.clinical_trial_changed')
            : t('feedback.error.withdraw_clinical_trial'),
          variant: 'error',
        })
      );
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
  });
};
