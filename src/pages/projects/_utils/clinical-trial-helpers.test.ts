import { describe, expect, test } from 'vitest';
import { ClinicalTrialReportable, ClinicalTrialStatus } from '../../../types/clinical-trial.types';
import {
  makeClinicalTrial,
  makeClinicalTrialPeriod,
  makeClinicalTrialSubmission,
} from '../../../utils/test-utils/factories/clinical-trial';
import { makeOrganization } from '../../../utils/test-utils/factories/organization';
import { organizationBaseUrl } from '../../../utils/test-utils/msw/fixtures/organizations';
import {
  canEditClinicalTrialInclusions,
  ClinicalTrialTag,
  getClinicalTrialTag,
  getCurrentClinicalTrialPeriod,
  canSubmitInclusions,
  getInclusionCounts,
  isClinicalTrialAssessed,
  isInclusionCount,
  sumInclusionCounts,
  toClinicalTrialInclusions,
  toInclusionCount,
} from './clinical-trial-helpers';

const osloHospital = makeOrganization({ id: `${organizationBaseUrl}/oslo` });
const bergenHospital = makeOrganization({ id: `${organizationBaseUrl}/bergen` });

describe('getCurrentClinicalTrialPeriod()', () => {
  test('Returns the last period, since the API serves them in order', () => {
    const newestPeriod = makeClinicalTrialPeriod({ identifier: '2031' });
    const periods = [makeClinicalTrialPeriod({ identifier: '2028' }), newestPeriod];

    expect(getCurrentClinicalTrialPeriod(periods)).toBe(newestPeriod);
  });

  test('Returns null when there are no periods', () => {
    expect(getCurrentClinicalTrialPeriod([])).toBeNull();
  });

  test('Returns null when the periods have not been fetched', () => {
    expect(getCurrentClinicalTrialPeriod(undefined)).toBeNull();
  });
});

describe('isClinicalTrialAssessed()', () => {
  test('Is false when the project has no assessment', () => {
    expect(isClinicalTrialAssessed(null)).toBe(false);
  });

  test('Is false when the assessment has been withdrawn, so that the question is asked again', () => {
    expect(isClinicalTrialAssessed(makeClinicalTrial({ status: ClinicalTrialStatus.Withdrawn }))).toBe(false);
  });

  test('Is true when the project has an answer', () => {
    expect(isClinicalTrialAssessed(makeClinicalTrial({ reportable: ClinicalTrialReportable.No }))).toBe(true);
  });
});

describe('getClinicalTrialTag()', () => {
  test('Is unanswered when the project has no assessment', () => {
    expect(getClinicalTrialTag(null, undefined)).toBe(ClinicalTrialTag.Unanswered);
  });

  test('Is unanswered when the assessment has been withdrawn', () => {
    const withdrawn = makeClinicalTrial({ status: ClinicalTrialStatus.Withdrawn });

    expect(getClinicalTrialTag(withdrawn, undefined)).toBe(ClinicalTrialTag.Unanswered);
  });

  test('Is not KBS when the project does not meet the requirement', () => {
    const notReportable = makeClinicalTrial({ reportable: ClinicalTrialReportable.No });

    expect(getClinicalTrialTag(notReportable, undefined)).toBe(ClinicalTrialTag.NotKbs);
  });

  test('Is inclusions not started when the project is reportable, but not in this period', () => {
    const postponed = makeClinicalTrial({ reportable: ClinicalTrialReportable.Postponed });

    expect(getClinicalTrialTag(postponed, undefined)).toBe(ClinicalTrialTag.InclusionsNotStarted);
  });

  test('Is in progress when the project is reportable and nothing has been submitted yet', () => {
    expect(getClinicalTrialTag(makeClinicalTrial(), undefined)).toBe(ClinicalTrialTag.InProgress);
  });

  test('Follows the status of the period report once numbers have been submitted', () => {
    expect(getClinicalTrialTag(makeClinicalTrial(), ClinicalTrialStatus.Submitted)).toBe(ClinicalTrialTag.Submitted);
    expect(getClinicalTrialTag(makeClinicalTrial(), ClinicalTrialStatus.Reported)).toBe(ClinicalTrialTag.Reported);
  });

  test('Ignores the status of the period report when the project is not reportable', () => {
    const notReportable = makeClinicalTrial({ reportable: ClinicalTrialReportable.No });

    expect(getClinicalTrialTag(notReportable, ClinicalTrialStatus.Reported)).toBe(ClinicalTrialTag.NotKbs);
  });
});

describe('canEditClinicalTrialInclusions()', () => {
  test('Allows editing while nothing has been submitted', () => {
    expect(canEditClinicalTrialInclusions(undefined)).toBe(true);
  });

  test('Stops editing once the numbers have been submitted', () => {
    expect(canEditClinicalTrialInclusions(ClinicalTrialStatus.Submitted)).toBe(false);
    expect(canEditClinicalTrialInclusions(ClinicalTrialStatus.Reported)).toBe(false);
  });
});

describe('getInclusionCounts()', () => {
  test('Starts every organization empty when nothing has been reported yet', () => {
    expect(getInclusionCounts([osloHospital, bergenHospital], null)).toEqual({
      [osloHospital.id]: null,
      [bergenHospital.id]: null,
    });
  });

  test('Fills in the counts of the report, including a reported zero', () => {
    const report = makeClinicalTrialSubmission({
      inclusions: [
        { organization: osloHospital.id, count: 12 },
        { organization: bergenHospital.id, count: 0 },
      ],
    });

    expect(getInclusionCounts([osloHospital, bergenHospital], report)).toEqual({
      [osloHospital.id]: 12,
      [bergenHospital.id]: 0,
    });
  });

  test('Leaves an organization the report says nothing about empty', () => {
    const report = makeClinicalTrialSubmission({ inclusions: [{ organization: osloHospital.id, count: 12 }] });

    expect(getInclusionCounts([osloHospital, bergenHospital], report)[bergenHospital.id]).toBeNull();
  });

  test('Ignores an inclusion for an organization that is no longer reportable', () => {
    const report = makeClinicalTrialSubmission({ inclusions: [{ organization: bergenHospital.id, count: 12 }] });

    expect(getInclusionCounts([osloHospital], report)).toEqual({ [osloHospital.id]: null });
  });
});

describe('sumInclusionCounts()', () => {
  test('Adds the counts up', () => {
    expect(sumInclusionCounts({ oslo: 12, bergen: 3 })).toBe(15);
  });

  test('Counts an empty field as nothing, so the total stays a number', () => {
    expect(sumInclusionCounts({ oslo: 12, bergen: null })).toBe(12);
  });

  test('Is zero when nothing has been filled in', () => {
    expect(sumInclusionCounts({ oslo: null, bergen: null })).toBe(0);
  });
});

describe('toClinicalTrialInclusions()', () => {
  test('Sends one inclusion per organization, in the order they are served in', () => {
    const counts = { [osloHospital.id]: 12, [bergenHospital.id]: 3 };

    expect(toClinicalTrialInclusions([osloHospital, bergenHospital], counts)).toEqual({
      inclusions: [
        { organization: osloHospital.id, count: 12 },
        { organization: bergenHospital.id, count: 3 },
      ],
    });
  });

  test('Sends an empty field as zero, since the API rejects an organization without a count', () => {
    const counts = { [osloHospital.id]: null };

    expect(toClinicalTrialInclusions([osloHospital], counts)).toEqual({
      inclusions: [{ organization: osloHospital.id, count: 0 }],
    });
  });
});

describe('isInclusionCount()', () => {
  test('Accepts a whole number', () => {
    expect(isInclusionCount('12')).toBe(true);
  });

  test('Accepts an empty field, since it is on its way to becoming a number', () => {
    expect(isInclusionCount('')).toBe(true);
  });

  test('Rejects rather than corrects the values a number input would have let through', () => {
    expect(isInclusionCount('-1')).toBe(false);
    expect(isInclusionCount('2.5')).toBe(false);
    expect(isInclusionCount('1e3')).toBe(false);
  });

  test('Rejects text', () => {
    expect(isInclusionCount('abc')).toBe(false);
    expect(isInclusionCount('1 2')).toBe(false);
  });
});

describe('toInclusionCount()', () => {
  test('Reads a whole number', () => {
    expect(toInclusionCount('12')).toBe(12);
  });

  test('Reads an emptied field as nothing, so it does not fill itself with a zero', () => {
    expect(toInclusionCount('')).toBeNull();
  });

  test('Reads a zero as a zero rather than as an empty field', () => {
    expect(toInclusionCount('0')).toBe(0);
  });

  test('Drops leading zeroes, since it reads the digits as a number', () => {
    expect(toInclusionCount('007')).toBe(7);
  });
});

describe('canSubmitInclusions()', () => {
  test('Is false while an organization has no number', () => {
    expect(canSubmitInclusions({ oslo: 12, bergen: null })).toBe(false);
  });

  test('Is true once every organization has one, counting a zero as an answer', () => {
    expect(canSubmitInclusions({ oslo: 12, bergen: 0 })).toBe(true);
  });

  test('Is false without organizations, so that a period is not closed on a report that says nothing', () => {
    expect(canSubmitInclusions({})).toBe(false);
  });
});
