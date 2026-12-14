import { Organization } from './organization.types';

export enum ClinicalTrialReportable {
  Yes = 'Yes',
  No = 'No',
  Postponed = 'Postponed',
}

export interface ClinicalTrialAssessment {
  reportable: ClinicalTrialReportable;
}

export enum ClinicalTrialStatus {
  Submitted = 'Submitted',
  Reported = 'Reported',
  Withdrawn = 'Withdrawn',
}

/**
 * The KBS assessment of a project, with the organizations it may report inclusions for and the periods it has
 * already reported in
 */
export interface ClinicalTrial extends ClinicalTrialAssessment {
  status?: ClinicalTrialStatus;
  organizations: ClinicalTrialOrganization[];
  submissions: ClinicalTrialSubmission[];
}

/**
 * An organization the project may report inclusions for. The API filters the list, and rejects inclusions for
 * organizations outside it, so the list is not filtered again here
 */
export type ClinicalTrialOrganization = Omit<Organization, 'partOf' | 'hasPart'>;

export interface ClinicalTrialSubmission {
  type: 'Submission';
  period: string;
  status: ClinicalTrialStatus;
}

export interface ClinicalTrialPeriod {
  type: string;
  id: string;
  identifier: string;
}

export interface ClinicalTrialPeriodsResponse {
  periods: ClinicalTrialPeriod[];
}

export interface ClinicalTrialInclusion {
  organization: string;
  count: number;
}

/**
 * What the API accepts when inclusions are written. The status is decided by the API, so it is not part of the
 * payload
 */
export interface ClinicalTrialInclusions {
  inclusions: ClinicalTrialInclusion[];
}

/** The inclusions a project has reported in one period */
export interface ClinicalTrialReport extends ClinicalTrialInclusions {
  id: string;
  project: string;
  period: string;
  status?: ClinicalTrialStatus;
}
