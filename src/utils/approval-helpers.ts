import { ApprovalApiPath } from '../api/apiPaths';
import { Approval, LinkedApproval } from '../types/approval.types';
import { API_URL } from './constants';

/** Returns the reference to the approval that is stored on the project */
export const toLinkedApproval = (approval: Pick<Approval, 'id'>): LinkedApproval => ({
  type: 'Approval',
  id: approval.id,
});

/** Returns the id of the approval with the given identifier, such as "https://api.nva.unit.no/approval/<identifier>" */
export const getApprovalId = (identifier: string, apiUrl = API_URL) =>
  new URL(`${ApprovalApiPath.Approval}/${identifier}`, apiUrl).toString();
