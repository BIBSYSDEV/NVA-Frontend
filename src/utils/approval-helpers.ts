import { ApprovalApiPath } from '../api/apiPaths';
import { Approval, LinkedApproval } from '../types/approval.types';
import { API_URL } from './constants';
import { getIdentifierFromId } from './general-helpers';

/** Creates the link from a project to the given approval */
export const toLinkedApproval = (approval: Pick<Approval, 'id'>): LinkedApproval => ({
  type: 'Approval',
  id: approval.id,
});

/** Returns the URL of the public view of an approval, which shows the data from the source of the approval */
export const getApprovalViewUrl = (approvalId: string, apiUrl = API_URL) =>
  new URL(`${ApprovalApiPath.Approval}/${getIdentifierFromId(approvalId)}/view`, apiUrl).toString();
