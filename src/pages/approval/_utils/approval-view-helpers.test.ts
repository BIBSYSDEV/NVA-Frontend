import { describe, expect, test } from 'vitest';
import {
  Approval,
  ApprovalEvent,
  ApprovalEventType,
  ApprovalRegion,
  ApprovalStatus,
  ApprovalTrialSite,
  ClinicalTrialView,
} from '../../../types/approval.types';
import {
  getApprovalPeriod,
  getApprovalTitle,
  getFormattedApprovalPeriod,
  getInvestigatorName,
  getRegionStatus,
  getRegionStatuses,
  getSponsorNames,
  getTrialSiteAffiliation,
  getTrialSitesWithInfo,
} from './approval-view-helpers';

const events: ApprovalEvent[] = [
  { type: ApprovalEventType.TrialStart, region: 'EEA', date: '2023-03-28' },
  { type: ApprovalEventType.TrialEnd, region: 'EEA', date: '2025-11-18' },
  { type: ApprovalEventType.TrialStart, region: 'Norway', date: '2023-05-10' },
  { type: ApprovalEventType.RecruitmentStart, region: 'Norway', date: '2023-09-13' },
];

describe('getApprovalPeriod()', () => {
  test('Returns the start and end dates in the region, ignoring the case of the region', () => {
    expect(
      getApprovalPeriod(events, ApprovalEventType.TrialStart, ApprovalEventType.TrialEnd, ApprovalRegion.Eea)
    ).toEqual({ start: '2023-03-28', end: '2025-11-18' });
  });

  test('Returns only the start date when the period has not ended', () => {
    expect(
      getApprovalPeriod(events, ApprovalEventType.TrialStart, ApprovalEventType.TrialEnd, ApprovalRegion.Norway)
    ).toEqual({ start: '2023-05-10', end: undefined });
  });

  test('Returns null when the region has no dates for the period', () => {
    expect(
      getApprovalPeriod(
        events,
        ApprovalEventType.RecruitmentStart,
        ApprovalEventType.RecruitmentEnd,
        ApprovalRegion.Eea
      )
    ).toBeNull();
    expect(
      getApprovalPeriod(undefined, ApprovalEventType.TrialStart, ApprovalEventType.TrialEnd, ApprovalRegion.Norway)
    ).toBeNull();
  });
});

describe('getFormattedApprovalPeriod()', () => {
  const periodEvents: ApprovalEvent[] = [
    { type: ApprovalEventType.TrialStart, region: 'EEA', date: '2023-03-28' },
    { type: ApprovalEventType.TrialEnd, region: 'EEA', date: '2025-11-18' },
    { type: ApprovalEventType.TrialStart, region: 'Norway', date: '2023-05-10' },
    { type: ApprovalEventType.RecruitmentEnd, region: 'Norway', date: '2024-01-31' },
  ];

  test('Returns the start and end dates separated by a dash', () => {
    expect(
      getFormattedApprovalPeriod(
        periodEvents,
        ApprovalEventType.TrialStart,
        ApprovalEventType.TrialEnd,
        ApprovalRegion.Eea
      )
    ).toBe('28.03.2023 - 18.11.2025');
  });

  test('Returns only the start date when the period has not ended', () => {
    expect(
      getFormattedApprovalPeriod(
        periodEvents,
        ApprovalEventType.TrialStart,
        ApprovalEventType.TrialEnd,
        ApprovalRegion.Norway
      )
    ).toBe('10.05.2023');
  });

  test('Returns only the end date when the period has no start date', () => {
    expect(
      getFormattedApprovalPeriod(
        periodEvents,
        ApprovalEventType.RecruitmentStart,
        ApprovalEventType.RecruitmentEnd,
        ApprovalRegion.Norway
      )
    ).toBe('31.01.2024');
  });

  test('Returns undefined when the region has no dates for the period', () => {
    expect(
      getFormattedApprovalPeriod(
        periodEvents,
        ApprovalEventType.RecruitmentStart,
        ApprovalEventType.RecruitmentEnd,
        ApprovalRegion.Eea
      )
    ).toBeUndefined();
  });
});

describe('getRegionStatus()', () => {
  const statuses: ApprovalStatus[] = [
    { type: 'Status', region: 'eea', status: 'Ended' },
    { type: 'Status', region: 'norway', status: 'Authorised' },
  ];

  test('Returns the status in the region', () => {
    expect(getRegionStatus(statuses, ApprovalRegion.Norway)).toBe('Authorised');
    expect(getRegionStatus(statuses, ApprovalRegion.Eea)).toBe('Ended');
  });

  test('Returns undefined when the region has no status', () => {
    expect(getRegionStatus([], ApprovalRegion.Norway)).toBeUndefined();
  });
});

describe('getRegionStatuses()', () => {
  test('Returns the status in each region, leaving out regions without a status', () => {
    const statuses: ApprovalStatus[] = [{ type: 'Status', region: 'norway', status: 'Authorised' }];
    expect(getRegionStatuses(statuses, [ApprovalRegion.Norway, ApprovalRegion.Eea])).toEqual([
      { region: ApprovalRegion.Norway, status: 'Authorised' },
    ]);
  });

  test('Returns an empty list when there are no statuses', () => {
    expect(getRegionStatuses(undefined, [ApprovalRegion.Norway, ApprovalRegion.Eea])).toEqual([]);
  });
});

describe('getSponsorNames()', () => {
  test('Returns the names separated by commas, leaving out sponsors without a name', () => {
    expect(
      getSponsorNames([
        { type: 'Sponsor', name: 'Helse Bergen HF' },
        { type: 'Sponsor' },
        { type: 'Sponsor', name: 'Novo Nordisk' },
      ])
    ).toBe('Helse Bergen HF, Novo Nordisk');
  });

  test('Returns an empty string when there are no sponsors', () => {
    expect(getSponsorNames(undefined)).toBe('');
  });
});

describe('getInvestigatorName()', () => {
  test('Returns the title and the full name', () => {
    expect(getInvestigatorName({ type: 'Investigator', title: 'Prof.', firstName: 'Kari', lastName: 'Nordmann' })).toBe(
      'Prof. Kari Nordmann'
    );
  });

  test('Leaves out missing parts of the name', () => {
    expect(getInvestigatorName({ type: 'Investigator', firstName: 'Kari', lastName: 'Nordmann' })).toBe(
      'Kari Nordmann'
    );
    expect(getInvestigatorName(undefined)).toBe('');
  });
});

describe('getTrialSiteAffiliation()', () => {
  test('Returns the organization and the department of the investigator', () => {
    expect(
      getTrialSiteAffiliation({
        type: 'TrialSite',
        departmentName: 'Helse Bergen HF',
        investigator: { type: 'Investigator', department: 'Oncology' },
      })
    ).toBe('Helse Bergen HF, Oncology');
  });

  test('Leaves out a missing department', () => {
    expect(getTrialSiteAffiliation({ type: 'TrialSite', departmentName: 'Helse Bergen HF' })).toBe('Helse Bergen HF');
  });
});

describe('getApprovalTitle()', () => {
  const approval: Approval = {
    type: 'Approval',
    id: 'https://api.test.nva.aws.unit.no/approval/123',
    handle: '',
    title: '',
    identifiers: [
      { type: 'Identifier', name: 'REK', value: '123456' },
      { type: 'Identifier', name: 'DMP', value: '789' },
    ],
  };
  const clinicalTrialView: ClinicalTrialView = {
    type: 'ClinicalTrialView',
    id: 'https://api.test.nva.aws.unit.no/approval/123/view',
    wasDerivedFrom: '',
    title: 'A clinical trial',
  };

  test('Returns the title of the view', () => {
    expect(getApprovalTitle(approval, clinicalTrialView)).toBe('A clinical trial');
  });

  test('Returns the title of the approval when the view has none', () => {
    expect(getApprovalTitle({ ...approval, title: 'An approval' }, null)).toBe('An approval');
  });

  test('Returns the first identifier when neither the view nor the approval has a title', () => {
    expect(getApprovalTitle(approval, null)).toBe('REK 123456');
  });

  test('Returns the identifier of the view when neither the view nor the approval has a title or identifiers', () => {
    expect(
      getApprovalTitle(
        { ...approval, identifiers: [] },
        { ...clinicalTrialView, title: undefined, identifier: '2023-501' }
      )
    ).toBe('2023-501');
  });

  test('Returns an empty string when there is neither a view nor an identifier', () => {
    expect(getApprovalTitle(undefined, null)).toBe('');
  });
});

describe('getTrialSitesWithInfo()', () => {
  test('Leaves out trial sites with neither an investigator name nor an affiliation', () => {
    const siteWithName: ApprovalTrialSite = {
      type: 'TrialSite',
      investigator: { type: 'Investigator', firstName: 'Kari', lastName: 'Nordmann' },
    };
    const siteWithAffiliation: ApprovalTrialSite = { type: 'TrialSite', departmentName: 'Helse Bergen HF' };
    const emptySite: ApprovalTrialSite = { type: 'TrialSite', investigator: { type: 'Investigator' } };

    expect(getTrialSitesWithInfo([siteWithName, emptySite, siteWithAffiliation])).toEqual([
      siteWithName,
      siteWithAffiliation,
    ]);
  });

  test('Returns an empty list when there are no trial sites', () => {
    expect(getTrialSitesWithInfo(undefined)).toEqual([]);
  });
});
