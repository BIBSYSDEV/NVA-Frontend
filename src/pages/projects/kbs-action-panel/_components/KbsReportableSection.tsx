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
  onSubmitted: () => void;
}

export const KbsReportableSection = ({
  projectIdentifier,
  period,
  organizations,
  savedReport,
  onRemove,
  onSubmitted,
}: KbsReportableSectionProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
        <CheckBoxIcon aria-hidden="true" color="secondary" />
        <Typography>{t('kbs_reportable_description')}</Typography>
      </Box>

      {period ? (
        <KbsInclusionsForm
          key={savedReport?.etag ?? ''}
          projectIdentifier={projectIdentifier}
          periodIdentifier={period.identifier}
          organizations={organizations}
          savedReport={savedReport}
          onSubmitted={onSubmitted}
        />
      ) : (
        <Typography>{t('kbs_no_period')}</Typography>
      )}

      <KbsRemoveFromReporting onRemove={onRemove} />
    </Box>
  );
};
