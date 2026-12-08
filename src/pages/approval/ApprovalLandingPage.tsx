import { Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { HeadTitle } from '../../components/HeadTitle';
import { LandingPageAccordion } from '../../components/landing_page/LandingPageAccordion';
import { BackgroundDiv, VerticalBox } from '../../components/styled/Wrappers';
import { TruncatableTypography } from '../../components/TruncatableTypography';
import { PrimaryColoredBox } from '../../styles/header-styles';
import { Approval, ClinicalTrialView } from '../../types/approval.types';
import { dataTestId } from '../../utils/dataTestIds';
import { ApprovalGeneralInfo } from './_components/ApprovalGeneralInfo';
import { ApprovalMembers } from './_components/ApprovalMembers';
import { getApprovalTitle, getTrialSitesWithInfo } from './_utils/approval-view-helpers';

interface ApprovalLandingPageProps {
  approval?: Approval | null;
  clinicalTrialView?: ClinicalTrialView | null;
}

export const ApprovalLandingPage = ({ approval, clinicalTrialView }: ApprovalLandingPageProps) => {
  const { t } = useTranslation();
  const title = getApprovalTitle(approval, clinicalTrialView) || t('approval');
  const trialSites = getTrialSitesWithInfo(clinicalTrialView?.trialSites);

  return (
    <Paper elevation={0}>
      <HeadTitle>{title}</HeadTitle>
      <PrimaryColoredBox sx={{ borderLeft: '1.5rem solid', borderColor: 'approval.main' }}>
        <VerticalBox>
          <Typography sx={{ color: 'inherit', mb: '0.5rem' }}>{t('approval')}</Typography>
          <TruncatableTypography variant="h1" sx={{ color: 'inherit' }}>
            {title}
          </TruncatableTypography>
        </VerticalBox>
      </PrimaryColoredBox>
      <BackgroundDiv sx={{ bgcolor: 'white' }}>
        <ApprovalGeneralInfo approval={approval} clinicalTrialView={clinicalTrialView} />
        {trialSites.length > 0 && (
          <LandingPageAccordion
            dataTestId={dataTestId.approvalLandingPage.membersAccordion}
            heading={`${t('project.heading.members')} (${trialSites.length})`}>
            <ApprovalMembers trialSites={trialSites} />
          </LandingPageAccordion>
        )}
      </BackgroundDiv>
    </Paper>
  );
};
