import { AxiosResponse } from 'axios';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  ClinicalTrialAssessment,
  ClinicalTrialInclusions,
  ClinicalTrialReportable,
} from '../../types/clinical-trial.types';
import { makeClinicalTrial, makeClinicalTrialPeriod } from '../../utils/test-utils/factories/clinical-trial';
import { organizationBaseUrl } from '../../utils/test-utils/msw/fixtures/organizations';
import { CristinApiPath } from '../apiPaths';
import { authenticatedApiRequest2 } from '../apiRequest';
import {
  createClinicalTrial,
  createClinicalTrialReport,
  fetchClinicalTrial,
  fetchClinicalTrialPeriods,
  fetchClinicalTrialReport,
  updateClinicalTrial,
  updateClinicalTrialReport,
  withdrawClinicalTrial,
} from '../clinical-trial-api';

vi.mock('../apiRequest', () => ({
  authenticatedApiRequest2: vi.fn(),
}));

const projectIdentifier = '12345';
const periodIdentifier = '2030';

const assessment: ClinicalTrialAssessment = { reportable: ClinicalTrialReportable.Yes };
const reportableTrial = makeClinicalTrial({ reportable: ClinicalTrialReportable.Yes });
const inclusions: ClinicalTrialInclusions = {
  inclusions: [{ organization: `${organizationBaseUrl}/1`, count: 3 }],
};

const makeResponse = <T>(data: T, etag?: string) =>
  ({
    status: 200,
    data,
    headers: etag ? { etag } : {},
  }) as AxiosResponse<T>;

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
    await updateClinicalTrial(projectIdentifier, { value: assessment, etag: '"v1"' });

    expect(requestConfig().headers).toEqual({ 'If-Match': '"v1"' });
  });

  test('Sends only the assessment itself as the request body', async () => {
    await updateClinicalTrial(projectIdentifier, { value: assessment, etag: '"v1"' });

    expect(requestConfig().data).toEqual(assessment);
  });

  test('Sends no If-Match when there is no ETag', async () => {
    await updateClinicalTrial(projectIdentifier, { value: assessment, etag: undefined });

    expect(requestConfig().headers).toBeUndefined();
  });
});

describe('createClinicalTrial()', () => {
  test('Posts the assessment without an If-Match, since there is nothing to overwrite yet', async () => {
    await createClinicalTrial(projectIdentifier, assessment);

    expect(requestConfig().method).toBe('POST');
    expect(requestConfig().data).toEqual(assessment);
    expect(requestConfig().headers).toBeUndefined();
  });
});

describe('withdrawClinicalTrial()', () => {
  test('Puts the withdrawn status, without the answer being withdrawn', async () => {
    await withdrawClinicalTrial(projectIdentifier, '"v1"');

    expect(requestConfig().method).toBe('PUT');
    expect(requestConfig().data).toEqual({ status: 'Withdrawn' });
  });

  test('Sends the ETag as If-Match, so a newer answer is not withdrawn by mistake', async () => {
    await withdrawClinicalTrial(projectIdentifier, '"v1"');

    expect(requestConfig().headers).toEqual({ 'If-Match': '"v1"' });
  });
});

describe('fetchClinicalTrialPeriods()', () => {
  test('Returns the periods of the response, in the order the API serves them', async () => {
    const periods = [makeClinicalTrialPeriod({ identifier: '2029' }), makeClinicalTrialPeriod({ identifier: '2030' })];
    vi.mocked(authenticatedApiRequest2).mockResolvedValue(makeResponse({ periods }));

    expect(await fetchClinicalTrialPeriods()).toEqual(periods);
  });
});

describe('fetchClinicalTrialReport()', () => {
  test('Asks for the report of the given period', async () => {
    await fetchClinicalTrialReport(projectIdentifier, periodIdentifier);

    expect(requestConfig().url).toBe(
      `${CristinApiPath.Project}/${projectIdentifier}/clinical-trial/${periodIdentifier}`
    );
  });

  test('Returns the report with the ETag of the response beside it', async () => {
    vi.mocked(authenticatedApiRequest2).mockResolvedValue(makeResponse(inclusions, '"v1"'));

    expect(await fetchClinicalTrialReport(projectIdentifier, periodIdentifier)).toEqual({
      value: inclusions,
      etag: '"v1"',
    });
  });
});

describe('createClinicalTrialReport()', () => {
  test('Posts only the inclusions, since the status is decided by the API', async () => {
    await createClinicalTrialReport(projectIdentifier, periodIdentifier, inclusions);

    expect(requestConfig().method).toBe('POST');
    expect(requestConfig().data).toEqual(inclusions);
    expect(requestConfig().headers).toBeUndefined();
  });
});

describe('updateClinicalTrialReport()', () => {
  test('Sends the ETag of the report as If-Match', async () => {
    await updateClinicalTrialReport(projectIdentifier, periodIdentifier, { value: inclusions, etag: '"v1"' });

    expect(requestConfig().headers).toEqual({ 'If-Match': '"v1"' });
  });

  test('Sends only the inclusions as the request body', async () => {
    await updateClinicalTrialReport(projectIdentifier, periodIdentifier, { value: inclusions, etag: '"v1"' });

    expect(requestConfig().data).toEqual(inclusions);
  });
});
