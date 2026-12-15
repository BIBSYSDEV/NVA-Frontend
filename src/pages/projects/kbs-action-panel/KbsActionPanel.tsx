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
import { dataTestId } from '../../../utils/dataTestIds';
import {
  getClinicalTrialTag,
  getCurrentClinicalTrialPeriod,
  isClinicalTrialAssessed,
} from '../_utils/clinical-trial-helpers';
import { KbsAssessmentForm } from './_components/KbsAssessmentForm';
import { KbsAssessmentFormSkeleton } from './_components/KbsAssessmentFormSkeleton';
import { KbsAssessmentOutcome } from './_components/KbsAssessmentOutcome';
import { KbsReportableSection } from './_components/KbsReportableSection';
import { KbsStatusChip } from './_components/KbsStatusChip';

interface KbsActionPanelProps {
  projectIdentifier: string;
}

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

  const isLoadingInclusions = periodsQuery.isLoading || reportQuery.isLoading;
  const hasInclusionsError = periodsQuery.isError || reportQuery.isError;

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
          // NOTE: The form reads the saved answer into state of its own when it mounts, so it is keyed on the
          // version it read it from. A save that failed because someone else answered first replaces that
          // version, and the question is asked again from their answer rather than the one that was refused
          <KbsAssessmentForm
            key={savedClinicalTrial?.etag ?? ''}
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
        {isReportable && !showQuestion && (
          <>
            {/* NOTE: The numbers wait for the periods as well as for themselves, since the period is what the
                numbers are fetched for, and their own query does not count as loading while it has none */}
            {isLoadingInclusions && <KbsAssessmentFormSkeleton />}

            {/* NOTE: A failure here is reported in the panel rather than only as a toast, since the form would
                otherwise either be missing without explanation, or look like a first submission while the
                project already has numbers nobody can see */}
            {hasInclusionsError && (
              <Typography>
                {periodsQuery.isError
                  ? t('feedback.error.get_clinical_trial_periods')
                  : t('feedback.error.get_clinical_trial_report')}
              </Typography>
            )}

            {!isLoadingInclusions && !hasInclusionsError && (
              <KbsReportableSection
                projectIdentifier={projectIdentifier}
                period={currentPeriod}
                organizations={clinicalTrial.organizations}
                savedReport={reportQuery.data ?? null}
                onRemove={() => setIsAnsweringAgain(true)}
              />
            )}
          </>
        )}
      </AccordionDetails>
    </Accordion>
  );
};
