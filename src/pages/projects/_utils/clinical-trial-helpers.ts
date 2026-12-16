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

/** The state the KBS panel shows in its header */
export enum ClinicalTrialTag {
  Unanswered = 'Unanswered',
  NotKbs = 'NotKbs',
  InclusionsNotStarted = 'InclusionsNotStarted',
  InProgress = 'InProgress',
  Submitted = 'Submitted',
  Reported = 'Reported',
}

/**
 * Picks the period we are currently reporting for. The API serves the periods in order, so the newest one is the last.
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
    case ClinicalTrialStatus.Withdrawn:
    case undefined:
      return ClinicalTrialTag.InProgress;
  }
};

/**
 * Tells whether the numbers of a period can still be changed. Submitting them is final, so only two states are
 * open: a period nothing has been submitted in, and one whose submission the API withdrew when the answer moved
 * away from Yes.
 */
export const canEditClinicalTrialInclusions = (reportStatus: ClinicalTrialStatus | undefined) =>
  reportStatus === undefined || reportStatus === ClinicalTrialStatus.Withdrawn;

/**
 * Tells whether the numbers can be submitted. Every organization has to have been answered, a zero counting as an
 * answer, and there has to be at least one organization to report for.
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
 * @param organizations The organizations the project may report for
 * @param counts The counts of the form
 * @returns One inclusion per answered organization, in the order the organizations are served in
 */
export const toClinicalTrialInclusions = (
  organizations: ClinicalTrialOrganization[],
  counts: InclusionCounts
): ClinicalTrialInclusions => ({
  inclusions: organizations.flatMap(({ id }) => {
    const count = counts[id];
    return count === null ? [] : [{ organization: id, count }];
  }),
});

/**
 * Tells whether the field may hold what the user has typed, which is what decides whether the keystroke is taken.
 * An empty field is allowed through even though it is not a count, since it is what a field being cleared looks
 * like, and refusing it would leave the old number stuck there.
 *
 * NOTE: The field is a text field rather than `type="number"` on purpose. A number input still accepts `-`, `.`
 * and `e` as keystrokes, and reports its value as an empty string when they make it invalid, so the field would
 * show something the state cannot see. Reading the text ourselves is what makes the invalid values preventable.
 *
 * @param value What the user has typed
 * @returns Whether it is digits, or empty
 */
export const canBeInclusionCount = (value: string) => /^\d*$/.test(value);

/**
 * Reads a patient count the user has typed.
 *
 * @param value What the user has typed
 * @returns The number, or null for an empty field or anything that is not a count
 */
export const toInclusionCount = (value: string) => (canBeInclusionCount(value) && value !== '' ? Number(value) : null);
