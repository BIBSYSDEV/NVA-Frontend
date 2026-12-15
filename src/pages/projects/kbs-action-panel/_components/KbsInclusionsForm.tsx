import CheckIcon from '@mui/icons-material/Check';
import { Box, Button, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { WithEtag } from '../../../../api/etag-helpers';
import { useUpdateClinicalTrialReport } from '../../../../api/hooks/useUpdateClinicalTrialReport';
import { ConfirmDialog } from '../../../../components/ConfirmDialog';
import { ClinicalTrialOrganization, ClinicalTrialSubmission } from '../../../../types/clinical-trial.types';
import { dataTestId } from '../../../../utils/dataTestIds';
import {
  canEditClinicalTrialInclusions,
  getInclusionCounts,
  hasEmptyInclusionCount,
  toClinicalTrialInclusions,
} from '../../_utils/clinical-trial-helpers';
import { KbsInclusionsTable } from './KbsInclusionsTable';

interface KbsInclusionsFormProps {
  projectIdentifier: string;
  periodIdentifier: string;
  organizations: ClinicalTrialOrganization[];
  savedReport: WithEtag<ClinicalTrialSubmission> | null;
}

export const KbsInclusionsForm = ({
  projectIdentifier,
  periodIdentifier,
  organizations,
  savedReport,
}: KbsInclusionsFormProps) => {
  const { t } = useTranslation();
  const [counts, setCounts] = useState(() => getInclusionCounts(organizations, savedReport?.value ?? null));
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const reportMutation = useUpdateClinicalTrialReport(projectIdentifier, periodIdentifier, savedReport);
  const isEditable = canEditClinicalTrialInclusions(savedReport?.value.status);

  const submitInclusions = () =>
    reportMutation.mutate(toClinicalTrialInclusions(organizations, counts), {
      onSuccess: () => setConfirmSubmit(false),
    });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Typography variant="h4">{t('kbs_new_patients_for_period', { period: periodIdentifier })}</Typography>

      <KbsInclusionsTable
        organizations={organizations}
        counts={counts}
        isEditable={isEditable}
        isSaving={reportMutation.isPending}
        onChange={setCounts}
      />

      {isEditable && (
        <Button
          variant="contained"
          color="secondary"
          startIcon={<CheckIcon />}
          loading={reportMutation.isPending}
          // NOTE: An organization cannot be left out of a submission, so every field has to be answered before
          // anything can be sent, with a zero if that is what it is
          disabled={hasEmptyInclusionCount(counts)}
          onClick={() => setConfirmSubmit(true)}
          data-testid={dataTestId.kbsActionPanel.submitInclusionsButton}
          sx={{ alignSelf: 'center' }}>
          {t('kbs_submit')}
        </Button>
      )}

      <ConfirmDialog
        open={confirmSubmit}
        title={t('kbs_submit_inclusions_title', { period: periodIdentifier })}
        confirmButtonLabel={t('kbs_submit')}
        cancelButtonLabel={t('common.cancel')}
        isLoading={reportMutation.isPending}
        onAccept={submitInclusions}
        onCancel={() => setConfirmSubmit(false)}
        dialogDataTestId={dataTestId.kbsActionPanel.submitInclusionsDialog}>
        <Typography>{t('kbs_submit_inclusions_description')}</Typography>
      </ConfirmDialog>
    </Box>
  );
};
