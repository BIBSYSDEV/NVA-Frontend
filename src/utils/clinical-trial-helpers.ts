import {
  ClinicalTrial,
  ClinicalTrialPeriod,
  ClinicalTrialReportable,
  ClinicalTrialStatus,
} from '../types/clinical-trial.types';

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
