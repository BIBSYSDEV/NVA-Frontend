import { CristinProject, ProjectContributor } from '../../../../types/project.types';
import { User } from '../../../../types/user.types';
import { toDateString } from '../../../../utils/date-helpers';
import { getLanguageString } from '../../../../utils/translation-helpers';

export const getProjectCoordinatingInstitutionName = (project?: CristinProject) =>
  project ? getLanguageString(project.coordinatingInstitution.labels) : '';

export const getProjectPeriod = (project?: CristinProject) => {
  if (!project) {
    return '';
  }
  const startDate = new Date(project.startDate);
  const endDate = project.endDate && new Date(project.endDate);
  const dateInterval = [
    toDateString(startDate),
    endDate && !isNaN(endDate.valueOf()) ? toDateString(endDate) : '?',
  ].join(' - ');

  return dateInterval;
};

const isProjectManager = (contributor: ProjectContributor) =>
  contributor.roles.some((role) => role.type === 'ProjectManager');

export const getProjectManagers = (contributors: ProjectContributor[]) =>
  contributors.filter((contributor) => isProjectManager(contributor));

export const getLocalProjectManagers = (contributors: ProjectContributor[]) =>
  contributors.filter((contributor) => contributor.roles.some((role) => role.type === 'LocalProjectManager'));

export const getProjectParticipants = (contributors: ProjectContributor[]) =>
  contributors.filter((contributor) => contributor.roles.some((role) => role.type === 'ProjectParticipant'));

export const getNfrProjectUrl = (identifier: string) => {
  const splittedIdentifier = identifier ? identifier.split('/') : []; // Some identifiers have a slash for some reason, eg: project 558223
  const projectIdentifier = splittedIdentifier.length > 0 ? splittedIdentifier[0] : null;
  return projectIdentifier ? `https://prosjektbanken.forskningsradet.no/project/FORISS/${projectIdentifier}` : '';
};

/**
 * Decides whether the user is registered as project manager on the project.
 *
 * @param user The signed in user, or null when nobody is signed in
 * @param project The project to check
 * @returns true when the user is one of the project managers
 */
export const userIsProjectManager = (user: User | null, project: CristinProject) =>
  !!user?.cristinId &&
  getProjectManagers(project.contributors).some((projectManager) => projectManager.identity.id === user.cristinId);

export const canEditProject = (user: User | null, project?: CristinProject) => {
  if (!user?.cristinId || !project) {
    return false;
  }

  const isProjectOwner = project.creator?.identity.id === user.cristinId;

  return userIsProjectManager(user, project) || isProjectOwner || user.isEditor;
};

export const isRekProject = (project?: CristinProject) => project?.created.sourceShortName === 'REK';

export const fundingSourceIsNfr = (sourceId = '') => sourceId.split('/').pop()?.toUpperCase() === 'NFR';
