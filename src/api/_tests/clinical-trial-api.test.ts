import { AxiosResponse } from 'axios';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ClinicalTrial, ClinicalTrialReportable } from '../../types/clinical-trial.types';
import { authenticatedApiRequest2 } from '../apiRequest';
import { createClinicalTrial, fetchClinicalTrial, updateClinicalTrial } from '../clinical-trial-api';

vi.mock('../apiRequest', () => ({
  authenticatedApiRequest2: vi.fn(),
}));

const projectIdentifier = '12345';
const reportableTrial: ClinicalTrial = { reportable: ClinicalTrialReportable.Yes };

const makeResponse = (data: ClinicalTrial, etag?: string) =>
  ({
    status: 200,
    data,
    headers: etag ? { etag } : {},
  }) as AxiosResponse<ClinicalTrial>;

const requestConfig = () => vi.mocked(authenticatedApiRequest2).mock.calls[0][0];

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authenticatedApiRequest2).mockResolvedValue(makeResponse(reportableTrial, '"v2"'));
});

describe('fetchClinicalTrial()', () => {
  test('Returns the clinical trial with the ETag of the response beside it', async () => {
    vi.mocked(authenticatedApiRequest2).mockResolvedValue(makeResponse(reportableTrial, '"v1"'));

    expect(await fetchClinicalTrial(projectIdentifier)).toEqual({ value: reportableTrial, etag: '"v1"' });
  });

  test('Returns no ETag when the response has no ETag header', async () => {
    vi.mocked(authenticatedApiRequest2).mockResolvedValue(makeResponse(reportableTrial));

    expect(await fetchClinicalTrial(projectIdentifier)).toEqual({ value: reportableTrial, etag: undefined });
  });
});

describe('updateClinicalTrial()', () => {
  test('Sends the ETag of the clinical trial as If-Match', async () => {
    await updateClinicalTrial(projectIdentifier, { value: reportableTrial, etag: '"v1"' });

    expect(requestConfig().headers).toEqual({ 'If-Match': '"v1"' });
  });

  test('Sends only the clinical trial itself as the request body', async () => {
    await updateClinicalTrial(projectIdentifier, { value: reportableTrial, etag: '"v1"' });

    expect(requestConfig().data).toEqual(reportableTrial);
  });

  test('Sends no If-Match when there is no ETag', async () => {
    await updateClinicalTrial(projectIdentifier, { value: reportableTrial, etag: undefined });

    expect(requestConfig().headers).toBeUndefined();
  });
});

describe('createClinicalTrial()', () => {
  test('Posts the clinical trial without an If-Match, since there is nothing to overwrite yet', async () => {
    await createClinicalTrial(projectIdentifier, reportableTrial);

    expect(requestConfig().method).toBe('POST');
    expect(requestConfig().data).toEqual(reportableTrial);
    expect(requestConfig().headers).toBeUndefined();
  });
});
