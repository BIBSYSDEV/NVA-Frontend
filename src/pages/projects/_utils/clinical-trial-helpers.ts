import {
  ClinicalTrial,
  ClinicalTrialInclusions,
  ClinicalTrialOrganization,
  ClinicalTrialPeriod,
  ClinicalTrialReportable,
  ClinicalTrialStatus,
  ClinicalTrialSubmission,
} from '../../../types/clinical-trial.types';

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
 * Works out which tag the KBS panel shows, from the assessment and the status of the current period's report.
 *
 * @param clinicalTrial The assessment of the project, or null if it has not been assessed
 * @param reportStatus The status of the report in the current period, if there is one
 */
export const getClinicalTrialTag = (
  clinicalTrial: ClinicalTrial | null,
  reportStatus: ClinicalTrialStatus | undefined
): ClinicalTrialTag => {
  if (!clinicalTrial) {
    return ClinicalTrialTag.Unanswered;
  }

  if (clinicalTrial.reportable === ClinicalTrialReportable.No) {
    return ClinicalTrialTag.NotKbs;
  }

  if (clinicalTrial.reportable === ClinicalTrialReportable.Postponed) {
    return ClinicalTrialTag.InclusionsNotStarted;
  }

  switch (reportStatus) {
    case ClinicalTrialStatus.Reported:
      return ClinicalTrialTag.Reported;
    case ClinicalTrialStatus.Submitted:
      return ClinicalTrialTag.Submitted;
    // NOTE: A withdrawn submission is one the API took back when the answer moved away from Yes, so the period is
    // open again and reads the same as one that has never been submitted in
    case ClinicalTrialStatus.Withdrawn:
    case undefined:
      return ClinicalTrialTag.InProgress;
  }
};

/**
 * Tells whether the numbers of a period can still be changed. Submitting them is final, so only two states are
 * open: a period nothing has been submitted in, and one whose submission the API withdrew when the answer moved
 * away from Yes. Naming the open states rather than the closed ones keeps a status we have yet to meet closed
 */
export const canEditClinicalTrialInclusions = (reportStatus: ClinicalTrialStatus | undefined) =>
  reportStatus === undefined || reportStatus === ClinicalTrialStatus.Withdrawn;

/**
 * Tells whether the numbers can be submitted. An organization cannot be left out of a submission, so each one
 * has to have been given a number first, a zero counting as an answer. There also has to be an organization to
 * report for: submitting an empty list would close the period on a report that says nothing.
 *
 * @param counts The counts of the form, which has one per organization
 * @returns Whether they are ready to be sent
 */
export const canSubmitInclusions = (counts: InclusionCounts) => {
  const values = Object.values(counts);
  return values.length > 0 && values.every((count) => count !== null);
};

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
 * Tells whether what the user has typed can become a patient count, so that the keystroke can be refused rather
 * than its characters removed. Stripping would turn `2.5` into 25 and `-1` into 1, which is a different number
 * than the one that was rejected, and the user has no way of telling that it happened.
 *
 * NOTE: The field is a text field rather than `type="number"` on purpose. A number input still accepts `-`, `.`
 * and `e` as keystrokes, and reports its value as an empty string when they make it invalid, so the field would
 * show something the state cannot see. Reading the text ourselves is what makes the invalid values preventable
 *
 * @param value What the user has typed
 * @returns Whether it is digits, or empty
 */
export const isInclusionCount = (value: string) => /^\d*$/.test(value);

/**
 * Reads a patient count the user has typed. Only call it for a value {@link isInclusionCount} accepts.
 *
 * @param value What the user has typed
 * @returns The number, or null for an empty field
 */
export const toInclusionCount = (value: string) => (value === '' ? null : Number(value));
