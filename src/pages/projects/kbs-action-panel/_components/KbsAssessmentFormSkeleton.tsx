import { Box, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

/**
 * Placeholder with the same shape as {@link KbsAssessmentForm}, so the panel keeps its size while the saved answer
 * is being fetched
 */
export const KbsAssessmentFormSkeleton = () => {
  const { t } = useTranslation();

  return (
    <Box
      role="status"
      aria-label={t('loading_kbs_assessment')}
      sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Box>
        <Skeleton />
        <Skeleton width="60%" />
      </Box>
      <Skeleton variant="rounded" height="5rem" />
      <Skeleton variant="rounded" width="6rem" height="2.25rem" sx={{ alignSelf: 'center' }} />
    </Box>
  );
};
