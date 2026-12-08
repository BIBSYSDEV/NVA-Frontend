import { useFormikContext } from 'formik';
import { useTranslation } from 'react-i18next';
import { useCacheApproval, useFetchApproval } from '../../../../../api/hooks/useFetchApproval';
import { ApprovalSearch } from '../../../../../components/approval-search/ApprovalSearch';
import { Approval } from '../../../../../types/approval.types';
import { ProjectFieldName, SaveCristinProject } from '../../../../../types/project.types';
import { toLinkedApproval } from '../../../../../utils/approval-helpers';
import { dataTestId } from '../../../../../utils/dataTestIds';

export const NewProjectApprovalSearch = () => {
  const { t } = useTranslation();
  const { values, setFieldValue } = useFormikContext<SaveCristinProject>();
  const linkedApprovalId = values.linkedApprovals?.[0]?.id;
  const approvalQuery = useFetchApproval(linkedApprovalId);
  const cacheApproval = useCacheApproval();

  // NOTE: Shows a placeholder when the linked approval cannot be fetched, so a linked approval is never hidden
  const fallbackApproval: Approval | null =
    linkedApprovalId && !approvalQuery.isFetching && !approvalQuery.data
      ? { type: 'Approval', id: linkedApprovalId, handle: '', title: t('approval'), identifiers: [] }
      : null;

  const changeApproval = (approval: Approval | null) => {
    if (approval) {
      cacheApproval(approval);
    }
    setFieldValue(ProjectFieldName.LinkedApprovals, approval ? [toLinkedApproval(approval)] : []);
  };

  return (
    <ApprovalSearch
      selectedApproval={approvalQuery.data ?? fallbackApproval}
      onChange={changeApproval}
      dataTestId={dataTestId.projectForm.relatedApprovalSearchField}
    />
  );
};
