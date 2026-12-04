import { describe, expect, test } from 'vitest';
import { getApprovalViewUrl, toLinkedApproval } from '../approval-helpers';
import { apiBaseUrl } from '../test-utils/msw/urls';

describe('toLinkedApproval()', () => {
  test('Links to the approval by its id', () => {
    const approvalId = `${apiBaseUrl}/approval/1`;

    expect(toLinkedApproval({ id: approvalId })).toEqual({ type: 'Approval', id: approvalId });
  });
});

describe('getApprovalViewUrl()', () => {
  test('Returns the view URL on the API host for the identifier of the approval', () => {
    expect(getApprovalViewUrl(`${apiBaseUrl}/approval/1`, `${apiBaseUrl}/`)).toBe(`${apiBaseUrl}/approval/1/view`);
  });

  test('Uses the given API host, not the host of the approval id', () => {
    expect(getApprovalViewUrl('https://api.example.org/approval/1', `${apiBaseUrl}/`)).toBe(
      `${apiBaseUrl}/approval/1/view`
    );
  });
});
