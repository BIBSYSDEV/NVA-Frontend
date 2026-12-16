import { matchPath, To } from 'react-router';
import { NviCandidateGlobalStatus, NviCandidateStatus } from '../api/searchApi';
// NOTE: Must stay `import type` to avoid circular dependency since types are omitted at compile time.
import type { LicenseDeedSlug } from '../types/license.types';
import { Registration, RegistrationStatus } from '../types/registration.types';
import { getIdentifierFromId } from './general-helpers';

export interface IdentifierParams extends Record<string, string> {
  identifier: string;
}

export enum UrlPathTemplate {
  ApprovalPage = '/approval/:identifier',
  BasicData = '/basic-data',
  BasicDataAddEmployee = '/basic-data/person-register/new',
  BasicDataCentralImport = '/basic-data/central-import',
  BasicDataCentralImportCandidate = '/basic-data/central-import/:identifier',
  BasicDataCentralImportCandidateWizard = '/basic-data/central-import/:identifier/edit',
  BasicDataCentralImportCandidateMerge = '/basic-data/central-import/:candidateIdentifier/merge/:registrationIdentifier',
  BasicDataInstitutions = '/basic-data/institutions',
  BasicDataNvi = '/basic-data/nvi',
  BasicDataNviPublicationPoints = '/basic-data/nvi/publication-points',
  BasicDataNviStatus = '/basic-data/nvi/status',
  BasicDataNviNew = '/basic-data/nvi/new',
  BasicDataPersonRegister = '/basic-data/person-register',
  BasicDataChannelClaims = '/basic-data/channel-claims',
  BasicDataPublisherClaims = `${BasicDataChannelClaims}/publisher`,
  BasicDataSerialPublicationClaims = `${BasicDataChannelClaims}/serial-publication`,
  CopyrightAct = '/license/copyright-act/1.0',
  Filter = '/filter',
  Root = '/',
  Institution = '/institution',
  InstitutionCurators = '/institution/settings/curators',
  InstitutionCuratorsOverview = '/institution/overview/curators',
  InstitutionDoi = '/institution/overview/doi',
  InstitutionOverviewPage = '/institution/overview/institution',
  InstitutionSupport = '/institution/settings/support',
  InstitutionOrganizationOverview = '/institution/overview/organization',
  InstitutionOverview = '/institution/overview',
  InstitutionNviPublicationPoints = '/institution/nvi/publication-points',
  InstitutionNviReportingStatus = '/institution/nvi/reporting-status',
  InstitutionPortfolio = '/institution/portfolio',
  InstitutionPublishStrategy = '/institution/settings/publish-strategy',
  InstitutionPublishStrategyOverview = '/institution/overview/publish-strategy',
  InstitutionSettings = '/institution/settings',
  InstitutionVocabulary = '/institution/settings/vocabulary',
  InstitutionVocabularyOverview = '/institution/overview/vocabulary',
  InstitutionCategories = '/institution/settings/categories',
  InstitutionCategoriesOverview = '/institution/overview/categories',
  InstitutionPublisherClaimsOverview = '/institution/overview/publisher-claims',
  InstitutionSerialPublicationClaimsOverview = '/institution/overview/serial-publication-claims',
  LicenseDeed = '/license/:slug',
  Login = '/login',
  Logout = '/logout',
  MyPage = '/my-page',
  MyPageMessages = '/my-page/messages',
  MyPageFieldAndBackground = '/my-page/profile/background',
  MyPageMyMessages = '/my-page/messages/my-messages',
  MyPageMyMessagesRegistration = '/my-page/messages/my-messages/:identifier',
  MyPageProfile = '/my-page/profile',
  MyPagePersonalia = '/my-page/profile/personalia',
  MyPageMyProjectRegistrations = '/my-page/project-registrations/my-project-registrations',
  MyPageMyProjects = '/my-page/profile/projects',
  MyPageResearchProfile = '/my-page/profile/research-profile',
  MyPageResults = '/my-page/profile/results',
  MyPageProjectRegistrations = '/my-page/project-registrations',
  MyPageTerms = '/my-page/profile/terms',
  MyPageMyRegistrations = '/my-page/registrations',
  MyPageUserRoleAndHelp = '/my-page/profile/user-role-and-help',
  ProjectsRoot = '/projects',
  ProjectsNew = '/projects/new',
  ProjectPage = '/projects/:identifier',
  ProjectsEdit = '/projects/:identifier/edit',
  RegistrationLandingPage = '/registration/:identifier',
  RegistrationNew = '/registration',
  RegistrationWizard = '/registration/:identifier/edit',
  ResearchProfile = '/research-profile/:identifier',
  ResearchProfileRoot = '/research-profile',
  Reports = '/reports',
  ReportsClinicalTreatmentStudies = '/reports/clinical-treatment-studies',
  ReportsInternationalCooperation = '/reports/international-cooperation',
  ReportsNvi = '/reports/nvi',
  ReportsStatic = '/reports/:reportName',
  Search = '/search',
  SignedOut = '/signed-out',
  Tasks = '/tasks',
  TasksDialogue = '/tasks/dialogue',
  TasksDialogueRegistration = '/tasks/dialogue/:identifier',
  TasksNvi = '/tasks/nvi',
  TasksNviCandidate = '/tasks/nvi/:identifier',
  TasksNviCorrectionList = '/tasks/correction-list',
  TasksNviStatus = '/tasks/nvi/status',
  TasksNviDisputes = '/tasks/nvi/disputes',
  TasksPublicationPoints = '/tasks/nvi/publication-points',
  TasksResultRegistrations = '/tasks/result-registrations',
  Wildcard = '*',
}

// Maps report names used in the URL to the file names served by CloudFront
export const staticReportFileNames = {
  'nvi-categories': 'nvi-kategoriar',
  'nvi-reporting': 'nvi-rapportering',
  'ten-year-series': 'tiaarsserien',
  'gender-and-age': 'kjonnsbalanse',
};

export type StaticReportName = keyof typeof staticReportFileNames;

export const getStaticReportPath = (reportName: StaticReportName) =>
  UrlPathTemplate.ReportsStatic.replace(':reportName', reportName);

export const getSubUrl = (path: UrlPathTemplate, basePath: UrlPathTemplate, splashRoute = false) => {
  return `${path.replace(basePath, '')}${splashRoute ? '/*' : ''}`;
};

const publicPageTemplates = [
  UrlPathTemplate.Root,
  UrlPathTemplate.Search,
  UrlPathTemplate.Filter,
  UrlPathTemplate.Reports,
  UrlPathTemplate.ResearchProfileRoot,
  UrlPathTemplate.ResearchProfile,
  UrlPathTemplate.ProjectsRoot,
  UrlPathTemplate.ProjectPage,
  UrlPathTemplate.RegistrationLandingPage,
  UrlPathTemplate.ApprovalPage,
  UrlPathTemplate.LicenseDeed,
];

// Protected routes whose paths are also matched by a broader public template and must therefore
// be excluded first — e.g. /projects/new matches the /projects/:identifier landing pattern. Without
// this, an expired token on these pages would not redirect to SignedOut.
const protectedPageTemplates = [
  UrlPathTemplate.ProjectsNew,
  UrlPathTemplate.ProjectsEdit,
  UrlPathTemplate.RegistrationNew,
  UrlPathTemplate.RegistrationWizard,
];

/**
 * Pages that display public content and must remain accessible without a valid token.
 * Used both to decide post-logout redirects and to avoid redirecting to SignedOut when a
 * token has expired while viewing public content.
 */
export const isPublicPage = (path: string) => {
  const pathname = path.split('?')[0];
  if (protectedPageTemplates.some((template) => matchPath(template, pathname))) {
    return false;
  }
  return publicPageTemplates.some((template) => matchPath(template, pathname));
};

/**
 * Path to the deed NVA serves for a software license.
 * @param slug Identifies the deed. Typed so a license URI cannot be passed by mistake, since both are
 * license identifiers but only one belongs in this path.
 * @returns Path to the deed page.
 */
export const getLicenseDeedPath = (slug: LicenseDeedSlug) =>
  UrlPathTemplate.LicenseDeed.replace(':slug', encodeURIComponent(slug));

export const getRegistrationLandingPagePath = (identifier: string) =>
  UrlPathTemplate.RegistrationLandingPage.replace(':identifier', encodeURIComponent(identifier));

export const getImportCandidatePath = (identifier: string) =>
  UrlPathTemplate.BasicDataCentralImportCandidate.replace(':identifier', encodeURIComponent(identifier));

interface RegistrationWizardPathOptions {
  tab?: number;
  doNotRedirect?: boolean;
}

export const doNotRedirectQueryParam = 'doNotRedirect';

export const getRegistrationWizardPath = (
  identifier: string,
  { tab, doNotRedirect }: RegistrationWizardPathOptions = {}
): To => {
  const searchParams = new URLSearchParams();
  if (tab !== undefined) {
    searchParams.set('tab', tab.toString());
  }
  if (doNotRedirect) {
    searchParams.set(doNotRedirectQueryParam, 'true');
  }
  return {
    pathname: UrlPathTemplate.RegistrationWizard.replace(':identifier', encodeURIComponent(identifier)),
    search: searchParams.toString(),
  };
};

export const getWizardPathByRegistration = (
  registration: Registration,
  { tab }: Pick<RegistrationWizardPathOptions, 'tab'> = {}
): To => {
  return getRegistrationWizardPath(registration.identifier, {
    tab,
    doNotRedirect: registration.status === RegistrationStatus.Unpublished && !!registration.duplicateOf,
  });
};

export const getImportCandidateWizardPath = (identifier: string) =>
  UrlPathTemplate.BasicDataCentralImportCandidateWizard.replace(':identifier', encodeURIComponent(identifier));

export const getImportCandidateMergePath = (candidateIdentifier: string, registrationIdentifier: string) =>
  UrlPathTemplate.BasicDataCentralImportCandidateMerge.replace(
    ':candidateIdentifier',
    encodeURIComponent(candidateIdentifier)
  ).replace(':registrationIdentifier', encodeURIComponent(registrationIdentifier));

export const getResearchProfilePath = (id: string) =>
  UrlPathTemplate.ResearchProfile.replace(':identifier', encodeURIComponent(getIdentifierFromId(id)));

export const getAdminInstitutionPath = (id: string) =>
  `${UrlPathTemplate.BasicDataInstitutions}?id=${encodeURIComponent(id)}`;

export const getProjectPath = (id: string) =>
  `${UrlPathTemplate.ProjectPage.replace(':identifier', encodeURIComponent(getIdentifierFromId(id)))}`;

export const getApprovalPath = (id: string) =>
  UrlPathTemplate.ApprovalPage.replace(':identifier', encodeURIComponent(getIdentifierFromId(id)));

export const getEditProjectPath = (id: string) =>
  UrlPathTemplate.ProjectsEdit.replace(':identifier', encodeURIComponent(getIdentifierFromId(id)));

export const getTasksRegistrationPath = (identifier: string) =>
  UrlPathTemplate.TasksDialogueRegistration.replace(':identifier', encodeURIComponent(identifier));

export const getMyMessagesRegistrationPath = (identifier: string) =>
  UrlPathTemplate.MyPageMyMessagesRegistration.replace(':identifier', encodeURIComponent(identifier));

export const getNviCandidatePath = (identifier: string) =>
  UrlPathTemplate.TasksNviCandidate.replace(':identifier', encodeURIComponent(identifier));

export interface NviCandidatesSearchParams {
  username?: string;
  year?: number;
  orgNumber?: string;
  status?: NviCandidateStatus | NviCandidateStatus[];
  globalStatus?: NviCandidateGlobalStatus | NviCandidateGlobalStatus[];
  excludeUnassigned?: boolean;
  excludeSubUnits?: boolean;
}

export const getNviCandidatesSearchPath = ({
  username,
  year,
  orgNumber,
  status,
  globalStatus,
  excludeUnassigned,
  excludeSubUnits,
}: NviCandidatesSearchParams) => {
  const searchParams = new URLSearchParams();

  if (status) {
    const value = Array.isArray(status) ? status.join(',') : status;
    searchParams.set('status', value);
  }

  if (globalStatus) {
    const value = Array.isArray(globalStatus) ? globalStatus.join(',') : globalStatus;
    searchParams.set('globalStatus', value);
  }

  if (username) {
    searchParams.set('assignee', username);
  }
  if (year) {
    searchParams.set('year', year.toString());
  }
  if (orgNumber) {
    searchParams.set('affiliations', orgNumber);
  }
  if (excludeUnassigned !== undefined) {
    searchParams.set('excludeUnassigned', excludeUnassigned.toString());
  }

  if (excludeSubUnits !== undefined) {
    searchParams.set('excludeSubUnits', excludeSubUnits.toString());
  }
  return `${UrlPathTemplate.TasksNvi}?${searchParams.toString()}`;
};
