import { Link as MuiLink, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { useFetchApproval } from '../../../api/hooks/useFetchApproval';
import { LinkedApproval } from '../../../types/approval.types';
import { dataTestId } from '../../../utils/dataTestIds';
import { getIdentifierFromId } from '../../../utils/general-helpers';
import { getApprovalPath } from '../../../utils/urlPaths';
import { ApprovalIdentifiers } from '../../approval-identifiers/ApprovalIdentifiers';

interface ProjectApprovalItemProps {
  linkedApproval: LinkedApproval;
}

/** Links to the landing page of the approval, titled with the approval title when it can be fetched */
export const ProjectApprovalItem = ({ linkedApproval }: ProjectApprovalItemProps) => {
  const { t } = useTranslation();
  const approvalQuery = useFetchApproval(linkedApproval.id);
  const approval = approvalQuery.data;

  return (
    <li>
      {approvalQuery.isPending ? (
        <Skeleton width="60%" />
      ) : (
        <>
          <MuiLink
            component={RouterLink}
            to={getApprovalPath(linkedApproval.id)}
            data-testid={dataTestId.common.projectApprovalLink(getIdentifierFromId(linkedApproval.id))}>
            {approval?.title ?? t('approval')}
          </MuiLink>
          {approval && <ApprovalIdentifiers identifiers={approval.identifiers} />}
        </>
      )}
    </li>
  );
};
