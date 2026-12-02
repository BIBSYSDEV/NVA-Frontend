import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import { Accordion, AccordionDetails, Skeleton, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFetchClinicalTrial } from '../../../api/hooks/useFetchClinicalTrial';
import { useUpdateClinicalTrial } from '../../../api/hooks/useUpdateClinicalTrial';
import { dataTestId } from '../../../utils/dataTestIds';
import { TaskAccordionSummary } from '../../public_registration/action_accordions/styles';
import { KbsAssessmentForm } from './_components/KbsAssessmentForm';

interface KbsActionPanelProps {
  projectIdentifier: string;
}

/**
 * Side panel on the project landing page where the project manager answers whether the project must be reported
 * to KBS. The panel is only rendered for projects and users that qualify, see {@link canSeeKbsPanel}
 */
export const KbsActionPanel = ({ projectIdentifier }: KbsActionPanelProps) => {
  const { t } = useTranslation();

  const clinicalTrialQuery = useFetchClinicalTrial(projectIdentifier);
  const savedAnswer = clinicalTrialQuery.data?.reportable ?? null;
  const clinicalTrialMutation = useUpdateClinicalTrial(projectIdentifier, !!clinicalTrialQuery.data);

  return (
    <Accordion
      defaultExpanded
      elevation={3}
      data-testid={dataTestId.kbsActionPanel.accordion}
      sx={{
        bgcolor: 'background.paper',
        '& .MuiAccordionSummary-content': { alignItems: 'center', gap: '0.5rem' },
      }}>
      <TaskAccordionSummary sx={{ borderLeftColor: 'project.main' }} expandIcon={<ExpandMoreIcon fontSize="large" />}>
        <HealthAndSafetyOutlinedIcon aria-hidden="true" />
        <Typography component="h2" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
          {t('kbs')}
        </Typography>
      </TaskAccordionSummary>
      <AccordionDetails aria-busy={clinicalTrialQuery.isPending}>
        {clinicalTrialQuery.isPending && (
          <Skeleton variant="rectangular" height="10rem" role="status" aria-label={t('loading_kbs_assessment')} />
        )}
        {/* NOTE: The form is kept hidden when the lookup fails, to separate between "404 - never been answered"
            and other errors which may hide that it has been answered before */}
        {clinicalTrialQuery.isError && <Typography>{t('feedback.error.get_clinical_trial')}</Typography>}
        {clinicalTrialQuery.isSuccess && (
          <KbsAssessmentForm
            key={savedAnswer ?? ''}
            savedAnswer={savedAnswer}
            isSaving={clinicalTrialMutation.isPending}
            onSave={(reportable) => clinicalTrialMutation.mutate({ reportable })}
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};
