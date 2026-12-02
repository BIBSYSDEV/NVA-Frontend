export enum ClinicalTrialReportable {
  Yes = 'Yes',
  No = 'No',
}

export interface ClinicalTrial {
  reportable: ClinicalTrialReportable;
}
