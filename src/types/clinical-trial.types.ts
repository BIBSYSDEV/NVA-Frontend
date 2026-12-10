export enum ClinicalTrialReportable {
  Yes = 'Yes',
  No = 'No',
  Postponed = 'Postponed',
}

export interface ClinicalTrial {
  reportable: ClinicalTrialReportable;
}
