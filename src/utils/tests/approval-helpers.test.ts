import { describe, expect, test } from 'vitest';
import { getApprovalId, toLinkedApproval } from '../approval-helpers';
import { apiBaseUrl } from '../test-utils/msw/urls';

describe('toLinkedApproval()', () => {
  test('Links to the approval by its id', () => {
    const approvalId = `${apiBaseUrl}/approval/1`;

    expect(toLinkedApproval({ id: approvalId })).toEqual({ type: 'Approval', id: approvalId });
  });
});

describe('getApprovalId()', () => {
  test('Returns the id of the approval on the API host', () => {
    expect(getApprovalId('b62513c0-42b5-4e6f-a856-c4f234e6afb3', 'https://api.dev.nva.aws.unit.no/')).toBe(
      'https://api.dev.nva.aws.unit.no/approval/b62513c0-42b5-4e6f-a856-c4f234e6afb3'
    );
  });
});
