import { Box } from '@mui/material';
import { LinkedApproval } from '../../types/approval.types';
import { ProjectApprovalItem } from './_components/ProjectApprovalItem';

interface ProjectApprovalListProps {
  linkedApprovals: LinkedApproval[];
}

export const ProjectApprovalList = ({ linkedApprovals }: ProjectApprovalListProps) => (
  <Box component="ul" sx={{ listStyleType: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    {linkedApprovals.map((linkedApproval) => (
      <ProjectApprovalItem key={linkedApproval.id} linkedApproval={linkedApproval} />
    ))}
  </Box>
);
