import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import { Accordion, AccordionDetails, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchClinicalTrial } from '../../../api/hooks/useFetchClinicalTrial';
import { useFetchClinicalTrialPeriods } from '../../../api/hooks/useFetchClinicalTrialPeriods';
import { useFetchClinicalTrialReport } from '../../../api/hooks/useFetchClinicalTrialReport';
import { useUpdateClinicalTrial } from '../../../api/hooks/useUpdateClinicalTrial';
import { TaskAccordionSummary } from '../../../components/action-panels/styles';
import { ClinicalTrialReportable } from '../../../types/clinical-trial.types';
import {
  getClinicalTrialTag,
  getCurrentClinicalTrialPeriod,
  isClinicalTrialAssessed,
} from '../../../utils/clinical-trial-helpers';
import { dataTestId } from '../../../utils/dataTestIds';
import { KbsAssessmentForm } from './_components/KbsAssessmentForm';
import { KbsAssessmentFormSkeleton } from './_components/KbsAssessmentFormSkeleton';
import { KbsAssessmentOutcome } from './_components/KbsAssessmentOutcome';
import { KbsReportableSection } from './_components/KbsReportableSection';
import { KbsStatusChip } from './_components/KbsStatusChip';

interface KbsActionPanelProps {
  projectIdentifier: string;
}

/**
 * Side panel on the project landing page where the project manager assesses whether the project must be reported
 * to KBS, and reports how many patients each organization has included. The panel is only rendered for projects
 * and users that qualify, see {@link canSeeKbsPanel}
 */
export const KbsActionPanel = ({ projectIdentifier }: KbsActionPanelProps) => {
  const { t } = useTranslation();

  const clinicalTrialQuery = useFetchClinicalTrial(projectIdentifier);

  const hasFetchedAnswer = clinicalTrialQuery.data !== undefined;
  const savedClinicalTrial = clinicalTrialQuery.data ?? null;
  const clinicalTrial = savedClinicalTrial?.value ?? null;
  const isAssessed = isClinicalTrialAssessed(clinicalTrial);
  const isReportable = isAssessed && clinicalTrial.reportable === ClinicalTrialReportable.Yes;

  const periodsQuery = useFetchClinicalTrialPeriods(isReportable);
  const currentPeriod = getCurrentClinicalTrialPeriod(periodsQuery.data);
  const reportQuery = useFetchClinicalTrialReport(
    projectIdentifier,
    isReportable ? currentPeriod?.identifier : undefined
  );

  const clinicalTrialMutation = useUpdateClinicalTrial(projectIdentifier, savedClinicalTrial);

  const [isAnsweringAgain, setIsAnsweringAgain] = useState(false);
  const showQuestion = !isAssessed || isAnsweringAgain;

  const saveAnswer = (reportable: ClinicalTrialReportable) =>
    clinicalTrialMutation.mutate({ reportable }, { onSuccess: () => setIsAnsweringAgain(false) });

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
        <Typography sx={{ fontWeight: 'bold', flexGrow: 1 }}>{t('kbs')}</Typography>
        {hasFetchedAnswer && <KbsStatusChip tag={getClinicalTrialTag(clinicalTrial, reportQuery.data?.value.status)} />}
      </TaskAccordionSummary>
      <AccordionDetails aria-busy={clinicalTrialQuery.isPending}>
        {clinicalTrialQuery.isPending && <KbsAssessmentFormSkeleton />}
        {clinicalTrialQuery.isError && !hasFetchedAnswer && (
          <Typography>{t('feedback.error.get_clinical_trial')}</Typography>
        )}
        {hasFetchedAnswer && showQuestion && (
          <KbsAssessmentForm
            savedAnswer={clinicalTrial?.reportable ?? null}
            isSaving={clinicalTrialMutation.isPending}
            onSave={saveAnswer}
          />
        )}

        {isAssessed && !showQuestion && !isReportable && (
          <KbsAssessmentOutcome
            description={
              clinicalTrial.reportable === ClinicalTrialReportable.Postponed
                ? t('kbs_inclusions_not_started_description')
                : t('kbs_not_kbs_description')
            }
            onChangeAnswer={() => setIsAnsweringAgain(true)}
          />
        )}
        {isReportable &&
          !showQuestion &&
          (reportQuery.isLoading ? (
            <KbsAssessmentFormSkeleton />
          ) : (
            <KbsReportableSection
              projectIdentifier={projectIdentifier}
              period={currentPeriod}
              organizations={clinicalTrial.organizations}
              savedReport={reportQuery.data ?? null}
              onRemove={() => setIsAnsweringAgain(true)}
            />
          ))}
      </AccordionDetails>
    </Accordion>
  );
};
