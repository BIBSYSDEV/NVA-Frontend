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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormControl component="fieldset" disabled={isSaving}>
        <FormLabel component="legend" id={answerLabelId} sx={{ color: 'text.primary' }}>
          {t('kbs_requirement_question')}
        </FormLabel>
        <RadioGroup
          aria-labelledby={answerLabelId}
          value={answer ?? ''}
          onChange={(event) => setAnswer(event.target.value as ClinicalTrialReportable)}>
          <FormControlLabel
            value={ClinicalTrialReportable.No}
            control={<Radio data-testid={dataTestId.kbsActionPanel.notReportableRadio} />}
            label={t('common.no')}
          />
          <FormControlLabel
            value={ClinicalTrialReportable.Yes}
            control={<Radio data-testid={dataTestId.kbsActionPanel.reportableRadio} />}
            label={t('common.yes')}
          />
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
