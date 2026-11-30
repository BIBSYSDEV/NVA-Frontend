import { Box, Link as MuiLink, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import { useFetchApprovalByIdentifier } from '../../api/hooks/useFetchApprovalByIdentifier';
import { ProjectApproval } from '../../types/project.types';
import { dataTestId } from '../../utils/dataTestIds';
import { getLanguageString } from '../../utils/translation-helpers';
import { getApprovalPath } from '../../utils/urlPaths';
import { VerticalBox } from '../styled/Wrappers';

type ListedApproval = Pick<ProjectApproval, 'authority' | 'identifier'> &
  Partial<Pick<ProjectApproval, 'authorityName'>>;

interface ProjectApprovalListProps {
  approvals: ListedApproval[];
}

export const ProjectApprovalList = ({ approvals }: ProjectApprovalListProps) => (
  <VerticalBox sx={{ gap: '1rem' }}>
    {approvals.map((approval) => (
      <ProjectApprovalItem key={`${approval.authority}-${approval.identifier}`} approval={approval} />
    ))}
  </VerticalBox>
);

interface ProjectApprovalItemProps {
  approval: ListedApproval;
}

/** Shows the title from the approval API when the approval is found there, and the authority name otherwise */
const ProjectApprovalItem = ({ approval }: ProjectApprovalItemProps) => {
  const approvalQuery = useFetchApprovalByIdentifier(approval);
  const foundApproval = approvalQuery.data;

  return (
    <Box>
      {approvalQuery.isLoading ? (
        <Skeleton width="60%" />
      ) : foundApproval ? (
        <MuiLink
          component={RouterLink}
          to={getApprovalPath(foundApproval.id)}
          data-testid={dataTestId.common.projectApprovalLink}>
          {foundApproval.title}
        </MuiLink>
      ) : (
        <Typography>{getLanguageString(approval.authorityName)}</Typography>
      )}
      <Typography>{approval.identifier}</Typography>
    </Box>
  );
};
