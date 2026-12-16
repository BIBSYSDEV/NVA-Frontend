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
  type: 'ClinicalTrial';
  id: string;
  project: string;
  organizations: ClinicalTrialOrganization[];
  submissions: ClinicalTrialSubmissionSummary[];
}

/**
 * An organization the project may report inclusions for. The API filters the list, and rejects inclusions for
 * organizations outside it, so the list is not filtered again here
 */
export type ClinicalTrialOrganization = Omit<Organization, 'partOf' | 'hasPart'>;

export interface ClinicalTrialPeriod {
  type: 'Period';
  id: string;
  identifier: string;
}

export interface ClinicalTrialPeriodsResponse {
  type: 'PeriodList';
  id: string;
  periods: ClinicalTrialPeriod[];
}

/** The patients one organization has included in a period, as the API serves it inside a submission */
export interface ClinicalTrialInclusion {
  type: 'Inclusion';
  organization: string;
  count: number;
}

/**
 * What the API accepts when inclusions are written. It names each organization and its number and nothing else:
 * the kind of each entry, and the status of the submission they make up, are the API's to decide
 */
export interface ClinicalTrialInclusions {
  inclusions: Omit<ClinicalTrialInclusion, 'type'>[];
}

/**
 * The inclusions a project has submitted in one period. Writing them is what submits them, so the API decides the
 * status rather than taking it from us: it sets {@link ClinicalTrialStatus.Submitted} on a write, and
 * {@link ClinicalTrialStatus.Withdrawn} by itself when the project's answer moves away from
 * {@link ClinicalTrialReportable.Yes}, which opens the period again
 */
export interface ClinicalTrialSubmission {
  type: 'Submission';
  id: string;
  project: string;
  period: string;
  status: ClinicalTrialStatus;
  inclusions: ClinicalTrialInclusion[];
}

/**
 * How a submission appears in the list on the assessment, which names the periods a project has submitted in
 * without repeating their numbers
 */
export type ClinicalTrialSubmissionSummary = Omit<ClinicalTrialSubmission, 'project' | 'inclusions'>;
