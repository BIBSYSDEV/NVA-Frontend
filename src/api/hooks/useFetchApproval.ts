import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getIdentifierFromId } from '../../utils/general-helpers';
import { searchApprovals } from '../approval-api';

/**
 * Finds the approval with the given id.
 * HACK: Uses the search instead of GET on the id, since only the search returns the title of the approval
 */
export const useFetchApproval = (approvalId?: string) => {
  const { t } = useTranslation();

  return useQuery({
    enabled: !!approvalId,
    queryKey: ['approval', approvalId],
    queryFn: async ({ signal }) => {
      const searchResponse = await searchApprovals(getIdentifierFromId(approvalId ?? ''), signal);
      return searchResponse.hits.find((approval) => approval.id === approvalId) ?? null;
    },
    meta: { errorMessage: t('feedback.error.fetch', { resource: t('approval').toLowerCase() }) },
  });
};
