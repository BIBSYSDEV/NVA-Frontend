import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchApprovalView } from '../approval-api';

export const useFetchApprovalView = (identifier = '') => {
  const { t } = useTranslation();

  return useQuery({
    enabled: !!identifier,
    queryKey: ['approvalView', identifier],
    queryFn: async () => {
      try {
        return await fetchApprovalView(identifier);
      } catch (error: any) {
        if (error.status === 404) {
          return null; // Handled by the page, which shows "not found" when the approval does not exist either
        }
        throw error;
      }
    },
    meta: { errorMessage: t('feedback.error.fetch', { resource: t('approval').toLowerCase() }) },
  });
};
