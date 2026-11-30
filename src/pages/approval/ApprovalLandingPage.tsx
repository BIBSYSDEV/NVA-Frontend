import { Box, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { HeadTitle } from '../../components/HeadTitle';
import { LandingPageAccordion } from '../../components/landing_page/LandingPageAccordion';
import { BackgroundDiv } from '../../components/styled/Wrappers';
import { TruncatableTypography } from '../../components/TruncatableTypography';
import { PrimaryColoredBox } from '../../styles/header-styles';
import { ApprovalDetails, ApprovalView } from '../../types/approval.types';
import { dataTestId } from '../../utils/dataTestIds';
import { getApprovalTitle, getTrialSitesWithInfo } from './_utils/approval-view-helpers';
import { ApprovalGeneralInfo } from './_components/ApprovalGeneralInfo';
import { ApprovalMembers } from './_components/ApprovalMembers';

interface ApprovalLandingPageProps {
  approval?: ApprovalDetails;
  approvalView?: ApprovalView | null;
}

export const ApprovalLandingPage = ({ approval, approvalView }: ApprovalLandingPageProps) => {
  const { t } = useTranslation();
  const title = getApprovalTitle(approval, approvalView);
  const trialSites = getTrialSitesWithInfo(approvalView?.trialSites);

  return (
    <Paper elevation={0}>
      <HeadTitle>{title}</HeadTitle>
      <PrimaryColoredBox sx={{ borderLeft: '1.5rem solid', borderColor: 'approval.main' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography sx={{ color: 'inherit', mb: '0.5rem' }}>{t('approval')}</Typography>
          <TruncatableTypography variant="h1" sx={{ color: 'inherit' }}>
            {title}
          </TruncatableTypography>
        </Box>
      </PrimaryColoredBox>
      <BackgroundDiv sx={{ bgcolor: 'white' }}>
        <ApprovalGeneralInfo approval={approval} approvalView={approvalView} />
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
