import { http, HttpResponse } from 'msw';
import { ApprovalApiPath } from '../../../../api/apiPaths';
import { Approval } from '../../../../types/approval.types';
import { makeApproval } from '../../factories/approval';
import { makeSearchResponse2 } from '../../factories/search';
import { apiBaseUrl } from '../urls';

export const approvalHandlers = [
  // NOTE: Answers a search for an identifier with the approval that has it, the way the app looks up a linked approval
  http.get(`${apiBaseUrl}${ApprovalApiPath.Approval}`, ({ request }) => {
    const query = new URL(request.url).searchParams.get('query');
    const hits = query
      ? [makeApproval({ id: `${apiBaseUrl}${ApprovalApiPath.Approval}/${query}`, title: `Approval ${query}` })]
      : [];

    return HttpResponse.json(makeSearchResponse2<Approval>({ hits }));
  }),
];
