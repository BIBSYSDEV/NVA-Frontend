import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { WithEtag } from '../../../../api/etag-helpers';
import {
  ClinicalTrialOrganization,
  ClinicalTrialPeriod,
  ClinicalTrialSubmission,
} from '../../../../types/clinical-trial.types';
import { KbsInclusionsForm } from './KbsInclusionsForm';
import { KbsRemoveFromReporting } from './KbsRemoveFromReporting';

interface KbsReportableSectionProps {
  projectIdentifier: string;
  period: ClinicalTrialPeriod | null;
  organizations: ClinicalTrialOrganization[];
  savedReport: WithEtag<ClinicalTrialSubmission> | null;
  onRemove: () => void;
}

export const KbsReportableSection = ({
  projectIdentifier,
  period,
  organizations,
  savedReport,
  onRemove,
}: KbsReportableSectionProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
        <CheckBoxIcon aria-hidden="true" color="secondary" />
        <Typography>{t('kbs_reportable_description')}</Typography>
      </Box>

      {period && (
        // NOTE: The form reads the saved numbers into state of its own when it mounts, so it is keyed on the
        // version it read them from. A save that failed because someone else wrote first replaces that version,
        // and the form starts again from their numbers rather than keeping the ones that were refused
        <KbsInclusionsForm
          key={savedReport?.etag ?? ''}
          projectIdentifier={projectIdentifier}
          periodIdentifier={period.identifier}
          organizations={organizations}
          savedReport={savedReport}
        />
      )}

      <KbsRemoveFromReporting onRemove={onRemove} />
    </Box>
  );
};
