import { ApprovalSearchResponse, ApprovalView } from '../types/approval.types';
import { ApprovalApiPath } from './apiPaths';
import { apiRequest2 } from './apiRequest';

/** Free text search in approvals. Matches title, approval identifiers (such as the REK or DMP number) and id */
export const searchApprovals = async (query: string, signal?: AbortSignal) => {
  const searchApprovalsResponse = await apiRequest2<ApprovalSearchResponse>({
    url: ApprovalApiPath.Approval,
    params: { query },
    headers: { Accept: 'application/json' },
    signal,
  });
  return searchApprovalsResponse.data;
};

export const fetchApprovalView = async (identifier: string) => {
  const fetchApprovalViewResponse = await apiRequest2<ApprovalView>({
    url: `${ApprovalApiPath.Approval}/${identifier}/view`,
    headers: { Accept: 'application/json' },
  });
  return fetchApprovalViewResponse.data;
};
