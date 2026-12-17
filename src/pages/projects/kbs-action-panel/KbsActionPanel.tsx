import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import { Accordion, AccordionDetails, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchClinicalTrial } from '../../../api/hooks/useFetchClinicalTrial';
import { useUpdateClinicalTrial } from '../../../api/hooks/useUpdateClinicalTrial';
import { TaskAccordionSummary } from '../../../components/action-panels/styles';
import { ClinicalTrialReportable } from '../../../types/clinical-trial.types';
import { dataTestId } from '../../../utils/dataTestIds';
import { getClinicalTrialTag } from '../_utils/clinical-trial-helpers';
import { KbsAssessmentForm } from './_components/KbsAssessmentForm';
import { KbsAssessmentFormSkeleton } from './_components/KbsAssessmentFormSkeleton';
import { KbsAssessmentOutcome } from './_components/KbsAssessmentOutcome';
import { KbsInclusionsSection } from './_components/KbsInclusionsSection';
import { KbsStatusChip } from './_components/KbsStatusChip';
import { useKbsInclusions } from './_hooks/useKbsInclusions';

interface KbsActionPanelProps {
  projectIdentifier: string;
}

export const KbsActionPanel = ({ projectIdentifier }: KbsActionPanelProps) => {
  const { t } = useTranslation();

  const clinicalTrialQuery = useFetchClinicalTrial(projectIdentifier);

  const hasFetchedAnswer = clinicalTrialQuery.data !== undefined;
  const savedClinicalTrial = clinicalTrialQuery.data ?? null;
  const clinicalTrial = savedClinicalTrial?.value ?? null;
  const isAssessed = clinicalTrial !== null;
  const isReportable = isAssessed && clinicalTrial.reportable === ClinicalTrialReportable.Yes;

  const inclusions = useKbsInclusions(projectIdentifier, isReportable);

  const clinicalTrialMutation = useUpdateClinicalTrial(projectIdentifier, savedClinicalTrial);

  const [isAnsweringAgain, setIsAnsweringAgain] = useState(false);
  const showQuestion = !isAssessed || isAnsweringAgain;

  // NOTE: Every one of these buttons removes itself by switching the view, which leaves keyboard focus on nothing
  // and sends the next Tab back to the top of the page. Focus is therefore moved to the panel, which stays put
  const panelRef = useRef<HTMLDivElement>(null);
  const [shouldFocusPanel, setShouldFocusPanel] = useState(false);
  const requestPanelFocus = () => setShouldFocusPanel(true);

  useEffect(() => {
    if (shouldFocusPanel) {
      panelRef.current?.focus();
      setShouldFocusPanel(false);
    }
  }, [shouldFocusPanel]);

  const askAgain = () => {
    setIsAnsweringAgain(true);
    requestPanelFocus();
  };

  const saveAnswer = (reportable: ClinicalTrialReportable) =>
    clinicalTrialMutation.mutate(
      { reportable },
      {
        onSuccess: () => {
          setIsAnsweringAgain(false);
          requestPanelFocus();
        },
      }
    );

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
        {hasFetchedAnswer && <KbsStatusChip tag={getClinicalTrialTag(clinicalTrial, inclusions.reportStatus)} />}
      </TaskAccordionSummary>
      <AccordionDetails
        ref={panelRef}
        tabIndex={-1}
        role="group"
        aria-label={t('kbs')}
        aria-busy={clinicalTrialQuery.isPending}>
        {clinicalTrialQuery.isPending && <KbsAssessmentFormSkeleton />}
        {clinicalTrialQuery.isError && !hasFetchedAnswer && (
          <Typography>{t('feedback.error.get_clinical_trial')}</Typography>
        )}
        {hasFetchedAnswer && showQuestion && (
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
            onChangeAnswer={askAgain}
          />
        )}
        {isReportable && !showQuestion && (
          <KbsInclusionsSection
            projectIdentifier={projectIdentifier}
            organizations={clinicalTrial.organizations}
            inclusions={inclusions}
            onRemove={askAgain}
            onSubmitted={requestPanelFocus}
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};
