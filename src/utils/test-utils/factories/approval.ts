import { Approval } from '../../../types/approval.types';
import { apiBaseUrl } from '../msw/urls';

/**
 * Builds an approval as returned by the approval search.
 *
 * @param overrides Fields to override on the default approval.
 * @returns An approval without identifiers.
 */
export const makeApproval = (overrides: Partial<Approval> = {}): Approval => ({
  type: 'Approval',
  id: `${apiBaseUrl}/approval/1`,
  handle: '',
  title: '',
  identifiers: [],
  ...overrides,
});
