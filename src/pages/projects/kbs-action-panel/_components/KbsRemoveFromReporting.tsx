import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Button, Collapse, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { dataTestId } from '../../../../utils/dataTestIds';

interface KbsRemoveFromReportingProps {
  onRemove: () => void;
}

export const KbsRemoveFromReporting = ({ onRemove }: KbsRemoveFromReportingProps) => {
  const { t } = useTranslation();
  const [showOptions, setShowOptions] = useState(false);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <Button
        variant="text"
        size="small"
        endIcon={showOptions ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        onClick={() => setShowOptions(!showOptions)}
        data-testid={dataTestId.kbsActionPanel.toggleMoreOptionsButton}
        sx={{ alignSelf: 'center' }}>
        {showOptions ? t('common.show_fewer_options') : t('common.show_more_options')}
      </Button>

      <Collapse in={showOptions}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem', pt: '0.5rem' }}>
          <Typography variant="h4">{t('kbs_reporting')}</Typography>
          <Typography sx={{ py: '0.5rem' }}>{t('kbs_remove_from_reporting_description')}</Typography>
          <Button
            variant="outlined"
            onClick={onRemove}
            data-testid={dataTestId.kbsActionPanel.removeFromReportingButton}>
            {t('kbs_remove_from_reporting')}
          </Button>
        </Box>
      </Collapse>
    </Box>
  );
};
