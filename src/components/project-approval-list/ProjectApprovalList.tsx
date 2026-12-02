import { Box, Link as MuiLink, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { useFetchApproval } from '../../api/hooks/useFetchApproval';
import { LinkedApproval } from '../../types/approval.types';
import { dataTestId } from '../../utils/dataTestIds';
import { getApprovalPath } from '../../utils/urlPaths';
import { ApprovalIdentifiers } from '../approval-identifiers/ApprovalIdentifiers';
import { VerticalBox } from '../styled/Wrappers';

interface ProjectApprovalListProps {
  linkedApprovals: LinkedApproval[];
}

export const ProjectApprovalList = ({ linkedApprovals }: ProjectApprovalListProps) => (
  <VerticalBox sx={{ gap: '1rem' }}>
    {linkedApprovals.map((linkedApproval) => (
      <ProjectApprovalItem key={linkedApproval.id} linkedApproval={linkedApproval} />
    ))}
  </VerticalBox>
);

interface ProjectApprovalItemProps {
  linkedApproval: LinkedApproval;
}

/** Links to the landing page of the approval, titled with the approval title when it can be fetched */
const ProjectApprovalItem = ({ linkedApproval }: ProjectApprovalItemProps) => {
  const { t } = useTranslation();
  const approvalQuery = useFetchApproval(linkedApproval.id);
  const approval = approvalQuery.data;

  if (approvalQuery.isPending) {
    return <Skeleton width="60%" />;
  }

  return (
    <Box>
      <MuiLink
        component={RouterLink}
        to={getApprovalPath(linkedApproval.id)}
        data-testid={dataTestId.common.projectApprovalLink}>
        {approval?.title ?? t('approval')}
      </MuiLink>
      {approval && <ApprovalIdentifiers identifiers={approval.identifiers} />}
    </Box>
  );
};
