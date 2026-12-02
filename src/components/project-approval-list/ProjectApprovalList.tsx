import { Box, Link as MuiLink, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFetchApproval } from '../../api/hooks/useFetchApproval';
import { ApprovalIdentifiers } from '../approval-identifiers/ApprovalIdentifiers';
import { LinkedApproval } from '../../types/approval.types';
import { getApprovalViewUrl } from '../../utils/approval-helpers';
import { dataTestId } from '../../utils/dataTestIds';

interface ProjectApprovalListProps {
  linkedApprovals: LinkedApproval[];
}

export const ProjectApprovalList = ({ linkedApprovals }: ProjectApprovalListProps) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    {linkedApprovals.map((linkedApproval) => (
      <ProjectApprovalItem key={linkedApproval.id} linkedApproval={linkedApproval} />
    ))}
  </Box>
);

interface ProjectApprovalItemProps {
  linkedApproval: LinkedApproval;
}

/** Links to the public view of the approval, titled with the approval title when it can be fetched */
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
        href={getApprovalViewUrl(linkedApproval.id)}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={dataTestId.common.projectApprovalLink}>
        {approval?.title ?? t('approval')}
      </MuiLink>
      {approval && <ApprovalIdentifiers identifiers={approval.identifiers} />}
    </Box>
  );
};
