import {
  Approval,
  ApprovalEvent,
  ApprovalEventType,
  ApprovalInvestigator,
  ApprovalRegion,
  ApprovalSponsor,
  ApprovalStatus,
  ApprovalTrialSite,
  ClinicalTrialView,
} from '../../../types/approval.types';
import { toDateString } from '../../../utils/date-helpers';

interface ApprovalPeriod {
  start?: string;
  end?: string;
}

//NOTE: The region is lowercase in statuses ("norway") and capitalized in events ("Norway")
const isInRegion = (itemRegion: string | undefined, region: ApprovalRegion) => itemRegion?.toLowerCase() === region;

const getEventDate = (events: ApprovalEvent[], type: ApprovalEventType, region: ApprovalRegion) =>
  events.find((event) => event.type === type && isInRegion(event.region, region))?.date;

/** Returns the start and end dates of the period in the region, or null when the region has none of them */
export const getApprovalPeriod = (
  events: ApprovalEvent[] = [],
  startType: ApprovalEventType,
  endType: ApprovalEventType,
  region: ApprovalRegion
): ApprovalPeriod | null => {
  const start = getEventDate(events, startType, region);
  const end = getEventDate(events, endType, region);
  return start || end ? { start, end } : null;
};

/**
 * Returns the period in the region as "start - end", with only the dates that exist,
 * or undefined when the region has none of them
 */
export const getFormattedApprovalPeriod = (
  events: ApprovalEvent[] | undefined,
  startType: ApprovalEventType,
  endType: ApprovalEventType,
  region: ApprovalRegion
) => {
  const period = getApprovalPeriod(events, startType, endType, region);
  if (!period) {
    return undefined;
  }
  const start = period.start ? toDateString(period.start) : '';
  const end = period.end ? toDateString(period.end) : '';
  return [start, end].filter(Boolean).join(' - ');
};

/** Returns the status in the region, or undefined when the region has none */
export const getRegionStatus = (statuses: ApprovalStatus[] = [], region: ApprovalRegion) =>
  statuses.find((status) => isInRegion(status.region, region))?.status;

/** Returns the region and the status for each of the regions that has a status */
export const getRegionStatuses = (statuses: ApprovalStatus[] = [], regions: ApprovalRegion[]) =>
  regions.map((region) => ({ region, status: getRegionStatus(statuses, region) })).filter(({ status }) => !!status);

/** Returns the names of the sponsors separated by commas, or an empty string when there are none */
export const getSponsorNames = (sponsors: ApprovalSponsor[] = []) =>
  sponsors
    .map((sponsor) => sponsor.name)
    .filter(Boolean)
    .join(', ');

/** Returns the name of the investigator with the title first, such as "Prof. Kari Nordmann" */
export const getInvestigatorName = (investigator?: ApprovalInvestigator) =>
  [investigator?.title, investigator?.firstName, investigator?.lastName].filter(Boolean).join(' ');

/** Returns the organization and the department of the investigator at the trial site */
export const getTrialSiteAffiliation = (trialSite: ApprovalTrialSite) =>
  [trialSite.departmentName, trialSite.investigator?.department].filter(Boolean).join(', ');

/** Returns the trial sites that have an investigator name or an affiliation to show */
export const getTrialSitesWithInfo = (trialSites: ApprovalTrialSite[] = []) =>
  trialSites.filter(
    (trialSite) => !!getInvestigatorName(trialSite.investigator) || !!getTrialSiteAffiliation(trialSite)
  );

/**
 * Returns the title of the approval from the view or the approval. Approvals without a title, such as from REK,
 * get their first identifier as title, such as "REK 123456". Falls back to the identifier of the view,
 * and to an empty string when there is nothing to show
 */
export const getApprovalTitle = (approval?: Approval | null, clinicalTrialView?: ClinicalTrialView | null) => {
  const title = clinicalTrialView?.title || approval?.title;
  if (title) {
    return title;
  }
  const firstIdentifier = approval?.identifiers?.[0];
  if (firstIdentifier) {
    return `${firstIdentifier.name} ${firstIdentifier.value}`;
  }
  return clinicalTrialView?.identifier ?? '';
};
