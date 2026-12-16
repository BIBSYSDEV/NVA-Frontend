import { Typography } from '@mui/material';
import { ClinicalTrialOrganization } from '../../../../types/clinical-trial.types';
import { KbsInclusions } from '../_hooks/useKbsInclusions';
import { KbsAssessmentFormSkeleton } from './KbsAssessmentFormSkeleton';
import { KbsReportableSection } from './KbsReportableSection';

interface KbsInclusionsSectionProps {
  projectIdentifier: string;
  organizations: ClinicalTrialOrganization[];
  inclusions: KbsInclusions;
  onRemove: () => void;
  onSubmitted: () => void;
}

export const KbsInclusionsSection = ({
  projectIdentifier,
  organizations,
  inclusions,
  onRemove,
  onSubmitted,
}: KbsInclusionsSectionProps) => {
  if (inclusions.isLoading) {
    return <KbsAssessmentFormSkeleton />;
  }

  // NOTE: This is said in the panel rather than only in a toast, since the form would otherwise either be missing
  // without explanation, or look like a first submission while the project already has numbers nobody can see
  if (inclusions.errorMessage) {
    return <Typography>{inclusions.errorMessage}</Typography>;
  }

  return (
    <KbsReportableSection
      projectIdentifier={projectIdentifier}
      period={inclusions.currentPeriod}
      organizations={organizations}
      savedReport={inclusions.savedReport}
      onRemove={onRemove}
      onSubmitted={onSubmitted}
    />
  );
};
