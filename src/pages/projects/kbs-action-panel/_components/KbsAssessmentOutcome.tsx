import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { dataTestId } from '../../../../utils/dataTestIds';

interface KbsAssessmentOutcomeProps {
  description: string;
  onChangeAnswer: () => void;
}

export const KbsAssessmentOutcome = ({ description, onChangeAnswer }: KbsAssessmentOutcomeProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Typography>{description}</Typography>
      <Button
        variant="outlined"
        onClick={onChangeAnswer}
        data-testid={dataTestId.kbsActionPanel.changeAnswerButton}
        sx={{ alignSelf: 'center' }}>
        {t('kbs_change_answer')}
      </Button>
    </Box>
  );
};
