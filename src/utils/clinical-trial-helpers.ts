import {
  ClinicalTrial,
  ClinicalTrialInclusions,
  ClinicalTrialOrganization,
  ClinicalTrialPeriod,
  ClinicalTrialReportable,
  ClinicalTrialSubmission,
  ClinicalTrialStatus,
} from '../types/clinical-trial.types';

/**
 * The number of patients reported for each organization, keyed by its id. A field that has not been filled in is
 * null rather than 0, so that it stays empty instead of showing a zero the user did not write
 */
export type InclusionCounts = Record<string, number | null>;

/** The state the KBS panel shows in its header. Each one has its own tag and its own content */
export enum ClinicalTrialTag {
  Unanswered = 'Unanswered',
  NotKbs = 'NotKbs',
  InclusionsNotStarted = 'InclusionsNotStarted',
  InProgress = 'InProgress',
  Submitted = 'Submitted',
  Reported = 'Reported',
}

/**
 * Picks the period being reported in. The API serves the periods in order, so the newest one is the last
 *
 * NOTE: Periods do not follow the calendar, and the API has no notion of one being open or closed yet, so the
 * newest period is treated as the current one
 */
export const getCurrentClinicalTrialPeriod = (periods: ClinicalTrialPeriod[] | undefined) => periods?.at(-1) ?? null;

/**
 * Tells whether the project has an assessment to show. A withdrawn assessment is one the user has taken back, so the
 * question is asked again rather than the answer being shown
 */
export const isClinicalTrialAssessed = (clinicalTrial: ClinicalTrial | null): clinicalTrial is ClinicalTrial =>
  !!clinicalTrial && clinicalTrial.status !== ClinicalTrialStatus.Withdrawn;

/**
 * Works out which tag the KBS panel shows, from the assessment and the status of the current period's report.
 *
 * @param clinicalTrial The assessment of the project, or null if it has not been assessed
 * @param reportStatus The status of the report in the current period, if there is one
 */
export const getClinicalTrialTag = (
  clinicalTrial: ClinicalTrial | null,
  reportStatus: ClinicalTrialStatus | undefined
): ClinicalTrialTag => {
  if (!isClinicalTrialAssessed(clinicalTrial)) {
    return ClinicalTrialTag.Unanswered;
  }

  if (clinicalTrial.reportable === ClinicalTrialReportable.No) {
    return ClinicalTrialTag.NotKbs;
  }

  if (clinicalTrial.reportable === ClinicalTrialReportable.Postponed) {
    return ClinicalTrialTag.InclusionsNotStarted;
  }

  if (reportStatus === ClinicalTrialStatus.Reported) {
    return ClinicalTrialTag.Reported;
  }

  if (reportStatus === ClinicalTrialStatus.Submitted) {
    return ClinicalTrialTag.Submitted;
  }

  return ClinicalTrialTag.InProgress;
};

/** Tells whether the numbers of a period can still be changed. Submitting them is final */
export const canEditClinicalTrialInclusions = (reportStatus: ClinicalTrialStatus | undefined) =>
  reportStatus !== ClinicalTrialStatus.Submitted && reportStatus !== ClinicalTrialStatus.Reported;

/**
 * Builds the counts the form starts with, one for every organization the project may report for.
 *
 * @param organizations The organizations the project may report for, which decide the rows
 * @param report The report of the period, or null if nothing has been reported in it yet
 * @returns A count per organization, empty for the ones the report says nothing about
 */
export const getInclusionCounts = (
  organizations: ClinicalTrialOrganization[],
  report: ClinicalTrialSubmission | null
): InclusionCounts =>
  Object.fromEntries(
    organizations.map(({ id }) => {
      const reportedInclusion = report?.inclusions.find((inclusion) => inclusion.organization === id);
      return [id, reportedInclusion?.count ?? null];
    })
  );

/**
 * Adds up the patients reported so far, for the total row of the table.
 *
 * @param counts The counts of the form, which may hold empty fields
 * @returns The sum, counting an empty field as nothing rather than leaving the total empty
 */
export const sumInclusionCounts = (counts: InclusionCounts) =>
  Object.values(counts).reduce((sum: number, count) => sum + (count ?? 0), 0);

/**
 * Turns the counts of the form into the payload the API accepts.
 *
 * NOTE: An empty field is sent as 0, since the API stores 0 rather than nothing, and rejects an organization
 * without a count
 *
 * @param organizations The organizations the project may report for
 * @param counts The counts of the form
 * @returns One inclusion per organization, in the order the organizations are served in
 */
export const toClinicalTrialInclusions = (
  organizations: ClinicalTrialOrganization[],
  counts: InclusionCounts
): ClinicalTrialInclusions => ({
  inclusions: organizations.map(({ id }) => ({ organization: id, count: counts[id] ?? 0 })),
});

/**
 * Reads what the user has typed as a patient count, dropping anything that is not a digit.
 *
 * NOTE: The field is a text field rather than `type="number"` on purpose. A number input still accepts `-`, `.` and
 * `e` as keystrokes, and reports its value as an empty string when they make it invalid, so the field would show
 * something the state cannot see. Reading the text ourselves is what makes the invalid values preventable
 *
 * @param value What the user has typed
 * @returns The digits of it as a number, or null if there are none, which is an empty field
 */
export const toInclusionCount = (value: string) => {
  const digits = value.replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
};
