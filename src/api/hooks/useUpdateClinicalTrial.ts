import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setNotification } from '../../redux/notificationSlice';
import { ClinicalTrial } from '../../types/clinical-trial.types';
import { createClinicalTrial, updateClinicalTrial } from '../clinical-trial-api';
import { clinicalTrialQueryKey } from './useFetchClinicalTrial';

/**
 * Saves the clinical trial of a project, creating it the first time and updating it afterwards.
 *
 * @param projectIdentifier The identifier of the project the clinical trial belongs to
 * @param hasClinicalTrial Whether the project already has a saved clinical trial
 */
export const useUpdateClinicalTrial = (projectIdentifier: string, hasClinicalTrial: boolean) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clinicalTrial: ClinicalTrial) =>
      hasClinicalTrial
        ? updateClinicalTrial(projectIdentifier, clinicalTrial)
        : createClinicalTrial(projectIdentifier, clinicalTrial),
    onSuccess: async () => {
      dispatch(setNotification({ message: t('feedback.success.update_clinical_trial'), variant: 'success' }));
      await queryClient.invalidateQueries({ queryKey: [clinicalTrialQueryKey, projectIdentifier] });
    },
    onError: () => dispatch(setNotification({ message: t('feedback.error.update_clinical_trial'), variant: 'error' })),
  });
};
