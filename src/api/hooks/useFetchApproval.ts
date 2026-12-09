import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Approval } from '../../types/approval.types';
import { getIdentifierFromId } from '../../utils/general-helpers';
import { searchApprovals } from '../approval-api';

const approvalQueryKey = 'approval';

/**
 * Finds the approval with the given id.
 * HACK: Uses the search instead of GET on the id, since only the search returns the title of the approval
 */
export const useFetchApproval = (approvalId?: string) => {
  const { t } = useTranslation();

  return useQuery({
    enabled: !!approvalId,
    queryKey: [approvalQueryKey, approvalId],
    queryFn: async ({ signal }) => {
      const searchResponse = await searchApprovals(getIdentifierFromId(approvalId ?? ''), signal);
      return searchResponse.hits.find((approval) => approval.id === approvalId) ?? null;
    },
    // NOTE: A found approval does not change, but a miss is looked up again, since the search may not have indexed it yet
    staleTime: (query) => (query.state.data ? Infinity : 0),
    meta: { errorMessage: t('feedback.error.fetch', { resource: t('approval').toLowerCase() }) },
  });
};

/**
 * Returns a function that stores an approval the user has already fetched (for example from the search) as the result
 * of `useFetchApproval`, so it is not fetched again
 */
export const useCacheApproval = () => {
  const queryClient = useQueryClient();

  return (approval: Approval) => queryClient.setQueryData([approvalQueryKey, approval.id], approval);
};
