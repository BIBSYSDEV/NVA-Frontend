import { describe, expect, test } from 'vitest';
import { ClinicalTrialReportable, ClinicalTrialStatus } from '../types/clinical-trial.types';
import {
  canEditClinicalTrialInclusions,
  ClinicalTrialTag,
  getClinicalTrialTag,
  getCurrentClinicalTrialPeriod,
  isClinicalTrialAssessed,
} from './clinical-trial-helpers';
import { makeClinicalTrial, makeClinicalTrialPeriod } from './test-utils/factories/clinical-trial';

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
