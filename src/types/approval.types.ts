import { SearchResponse2 } from './common.types';

export interface ApprovalIdentifier {
  type: 'Identifier';
  name: string;
  value: string;
}

export interface Approval {
  type: 'Approval';
  id: string;
  handle: string;
  title: string;
  identifiers: ApprovalIdentifier[];
}

export type ApprovalSearchResponse = SearchResponse2<Approval>;

/** A link from a project to an approval in the approval API */
export interface LinkedApproval {
  type: 'Approval';
  id: string;
}

export enum ApprovalRegion {
  Norway = 'norway',
  Eea = 'eea',
}

export enum ApprovalEventType {
  TrialStart = 'TrialStart',
  TrialEnd = 'TrialEnd',
  RecruitmentStart = 'RecruitmentStart',
  RecruitmentEnd = 'RecruitmentEnd',
}

export interface ApprovalStatus {
  type: 'Status';
  region?: string;
  status?: string;
}

export interface ApprovalEvent {
  type: string;
  region?: string;
  date?: string;
}

export interface ApprovalSponsor {
  type: 'Sponsor';
  name?: string;
}

export interface ApprovalInvestigator {
  type: 'Investigator';
  person?: { type: 'Person'; id?: string };
  title?: string;
  firstName?: string;
  lastName?: string;
  department?: string;
}

export interface ApprovalTrialSite {
  type: 'TrialSite';
  organization?: { type: 'Organization'; id?: string };
  departmentName?: string;
  investigator?: ApprovalInvestigator;
}

export interface ClinicalTrialView {
  type: 'ClinicalTrialView';
  id: string;
  wasDerivedFrom: string;
  identifier?: string;
  title?: string;
  modified?: string;
  statuses?: ApprovalStatus[];
  events?: ApprovalEvent[];
  sponsors?: ApprovalSponsor[];
  trialSites?: ApprovalTrialSite[];
}

export interface BasicSourceView {
  type: 'BasicSourceView';
  id: string;
  wasDerivedFrom: string;
}

/**
 * The view of the source of an approval. Clinical trials from CTIS have a view with details of the trial,
 * while other approvals, such as from REK, have a basic view without any
 */
export type ApprovalView = ClinicalTrialView | BasicSourceView;
