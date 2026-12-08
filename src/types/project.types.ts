import { ProjectSearchParameter } from '../api/cristinApi';
import { LinkedApproval } from './approval.types';
import { AggregationValue, LanguageString } from './common.types';
import { Organization } from './organization.types';
import { Funding } from './registration.types';

export enum ProjectTabs {
  Description = 0,
  Details = 1,
  Contributors = 2,
  Connections = 3,
}

export interface TypedLabel {
  type: string;
  label: LanguageString;
}

export interface ResearchProject {
  type: 'ResearchProject';
  id: string;
  name: string;
  approvals?: ResearchProjectApproval[];
}

interface ResearchProjectApproval {
  type: 'Approval';
  applicationCode: string;
  approvedBy: string;
  approvalStatus: string;
  date: Date;
}

interface ProjectIdentifier {
  type: 'CristinIdentifier';
  value: string;
}

export type ProjectOrganization = Omit<Organization, 'partOf' | 'hasPart' | 'acronym'>;

export type ProjectStatus = 'ACTIVE' | 'CONCLUDED' | 'NOTSTARTED';

export interface ProjectContributorIdentity {
  type: 'Person';
  id?: string;
  firstName: string;
  lastName: string;
}

export type ProjectContributorType = 'ProjectManager' | 'ProjectParticipant' | 'LocalProjectManager';

export interface ProjectContributorRole {
  type: ProjectContributorType;
  affiliation: ProjectOrganization | undefined;
}

export interface ProjectContributor {
  identity: ProjectContributorIdentity;
  roles: ProjectContributorRole[];
}

interface CreatorRole extends Omit<ProjectContributorRole, 'type'> {
  type: 'ProjectCreator';
}

interface ProjectCreator extends Omit<ProjectContributor, 'roles'> {
  roles: [CreatorRole];
}

export interface ProjectFunding extends Pick<Funding, 'identifier' | 'source' | 'labels'> {
  type: 'UnconfirmedFunding';
}

export interface HealthProjectData {
  label: LanguageString;
}

export type CristinProjectApprovalStatus = 'Approved' | 'Rejected';

/** An approval registered on the project in Cristin, such as a REK approval. Not related to `LinkedApproval` */
export interface CristinProjectApproval {
  authorityName: LanguageString;
  status: CristinProjectApprovalStatus;
  identifier: string;
}

export const emptyProjectFunding: ProjectFunding = {
  type: 'UnconfirmedFunding',
  identifier: '',
  source: '',
  labels: {},
};

export interface SaveCristinProject {
  type: 'Project';
  title: string;
  language: string;
  startDate: string;
  endDate: string;
  coordinatingInstitution: ProjectOrganization;
  contributors: ProjectContributor[];
  academicSummary: LanguageString;
  popularScientificSummary: LanguageString;
  projectCategories: TypedLabel[];
  keywords: TypedLabel[];
  relatedProjects: string[];
  funding: ProjectFunding[];
  /** Links to approvals in the NVA approval API. Not related to `approvals`, which come from Cristin */
  linkedApprovals?: LinkedApproval[];
}

export interface CristinProject extends SaveCristinProject {
  id: string;
  identifiers: ProjectIdentifier[];
  status: ProjectStatus;
  alternativeTitles: LanguageString[];
  coordinatingInstitution: ProjectOrganization;
  contributors: ProjectContributor[];
  created: {
    sourceShortName: 'REK' | 'NVA' | 'FORSKDOK';
  };
  creator?: ProjectCreator;
  healthProjectData?: HealthProjectData;
  /** Approvals registered on the project in Cristin. Not related to `linkedApprovals` */
  approvals?: CristinProjectApproval[];
  clinicalTrialEligible?: boolean;
}

export interface ProjectAggregations {
  [ProjectSearchParameter.CategoryFacet]?: AggregationValue[];
  [ProjectSearchParameter.CoordinatingFacet]?: AggregationValue[];
  [ProjectSearchParameter.FundingSourceFacet]?: AggregationValue[];
  [ProjectSearchParameter.HealthProjectFacet]?: AggregationValue[];
  [ProjectSearchParameter.ParticipantFacet]?: AggregationValue[];
  [ProjectSearchParameter.ParticipantOrgFacet]?: AggregationValue[];
  [ProjectSearchParameter.ResponsibleFacet]?: AggregationValue[];
  [ProjectSearchParameter.SectorFacet]?: AggregationValue[];
}

export interface FundingSource {
  id: string;
  identifier: string;
  name: LanguageString;
}

export interface FundingSources {
  id: string;
  sources: FundingSource[];
}

export interface NfrProject {
  source: string;
  id: string;
  identifier: string;
  labels: LanguageString;
  lead: string;
  activeFrom: string;
  activeTo: string;
}

const emptyAffiliation: ProjectOrganization = {
  type: 'Organization',
  id: '',
  labels: {},
};

export const emptyProject: SaveCristinProject = {
  type: 'Project',
  title: '',
  language: 'http://lexvo.org/id/iso639-3/nob',
  startDate: '',
  endDate: '',
  contributors: [],
  coordinatingInstitution: emptyAffiliation,
  academicSummary: {},
  popularScientificSummary: {},
  projectCategories: [],
  keywords: [],
  relatedProjects: [],
  funding: [],
};

export enum ProjectFieldName {
  Title = 'title',
  Categories = 'projectCategories',
  CoordinatingInstitution = 'coordinatingInstitution',
  Contributors = 'contributors',
  Funding = 'funding',
  StartDate = 'startDate',
  EndDate = 'endDate',
  AcademicSummaryNb = 'academicSummary.nb',
  PopularScientificSummaryNb = 'popularScientificSummary.nb',
  AcademicSummaryEn = 'academicSummary.en',
  PopularScientificSummaryEn = 'popularScientificSummary.en',
  Keywords = 'keywords',
  RelatedProjects = 'relatedProjects',
  LinkedApprovals = 'linkedApprovals',
}

export enum ProjectContributorFieldName {
  Roles = 'roles',
}
