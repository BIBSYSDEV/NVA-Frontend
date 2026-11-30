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
          return null; // Only clinical trials from CTIS have a view, so a missing view is not an error
        }
        throw error;
      }
    },
    meta: { errorMessage: t('feedback.error.get_approval') },
  });
};
