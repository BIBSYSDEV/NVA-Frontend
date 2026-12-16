import { Box, Button, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup } from '@mui/material';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ClinicalTrialReportable } from '../../../../types/clinical-trial.types';
import { dataTestId } from '../../../../utils/dataTestIds';

interface KbsAssessmentFormProps {
  savedAnswer: ClinicalTrialReportable | null;
  isSaving: boolean;
  onSave: (answer: ClinicalTrialReportable) => void;
}

/**
 * Form where the project manager answers whether the project must be reported to KBS.
 * The answer can be changed later, so the saved answer stays selected until another one is chosen and saved.
 */
export const KbsAssessmentForm = ({ savedAnswer, isSaving, onSave }: KbsAssessmentFormProps) => {
  const { t } = useTranslation();
  const answerLabelId = useId();
  const [answer, setAnswer] = useState(savedAnswer);

  const answerOptions = [
    { value: ClinicalTrialReportable.No, label: t('common.no'), testId: dataTestId.kbsActionPanel.notReportableRadio },
    {
      value: ClinicalTrialReportable.Postponed,
      label: t('kbs_postponed_answer'),
      testId: dataTestId.kbsActionPanel.postponedRadio,
    },
    { value: ClinicalTrialReportable.Yes, label: t('common.yes'), testId: dataTestId.kbsActionPanel.reportableRadio },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormControl component="fieldset" disabled={isSaving}>
        <FormLabel component="legend" id={answerLabelId} sx={{ color: 'text.primary', mb: '0.5rem' }}>
          {t('kbs_requirement_question')}
        </FormLabel>
        <RadioGroup
          aria-labelledby={answerLabelId}
          value={answer ?? ''}
          onChange={(event) => {
            const selectedOption = answerOptions.find(({ value }) => value === event.target.value);
            if (selectedOption) {
              setAnswer(selectedOption.value);
            }
          }}>
          {answerOptions.map(({ value, label, testId }) => (
            <FormControlLabel
              key={value}
              value={value}
              // NOTE: The radio has padding of its own that would put it below the first line of the label
              control={<Radio data-testid={testId} sx={{ pt: 0 }} />}
              label={label}
              // NOTE: Lines the radio up with the first line of an answer that wraps onto several lines, instead
              // of centering it on the whole label
              sx={{ alignItems: 'flex-start' }}
            />
          ))}
        </RadioGroup>
      </FormControl>

      <Button
        variant="contained"
        color="secondary"
        loading={isSaving}
        disabled={!answer || answer === savedAnswer}
        onClick={() => answer && onSave(answer)}
        data-testid={dataTestId.kbsActionPanel.saveButton}
        sx={{ alignSelf: 'center' }}>
        {t('common.save')}
      </Button>
    </Box>
  );
};
