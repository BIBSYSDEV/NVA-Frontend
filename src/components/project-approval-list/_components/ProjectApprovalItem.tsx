import { Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useFetchApproval } from '../../../api/hooks/useFetchApproval';
import { LinkedApproval } from '../../../types/approval.types';
import { getApprovalViewUrl } from '../../../utils/approval-helpers';
import { dataTestId } from '../../../utils/dataTestIds';
import { getIdentifierFromId } from '../../../utils/general-helpers';
import { ApprovalIdentifiers } from '../../approval-identifiers/ApprovalIdentifiers';
import { OpenInNewLink } from '../../OpenInNewLink';

interface ProjectApprovalItemProps {
  linkedApproval: LinkedApproval;
}

/** Links to the public view of the approval, titled with the approval title when it can be fetched */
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
          <OpenInNewLink
            href={getApprovalViewUrl(linkedApproval.id)}
            data-testid={dataTestId.common.projectApprovalLink(getIdentifierFromId(linkedApproval.id))}>
            {approval?.title ?? t('approval')}
          </OpenInNewLink>
          {approval && <ApprovalIdentifiers identifiers={approval.identifiers} />}
        </>
      )}
    </li>
  );
};
