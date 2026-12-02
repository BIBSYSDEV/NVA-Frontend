import { Typography } from '@mui/material';
import { useFormikContext } from 'formik';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchApproval } from '../../../../api/hooks/useFetchApproval';
import { ApprovalSearch } from '../../../../components/approval-search/ApprovalSearch';
import { ProjectApprovalList } from '../../../../components/project-approval-list/ProjectApprovalList';
import { Approval } from '../../../../types/approval.types';
import { CristinProject, ProjectFieldName, SaveCristinProject } from '../../../../types/project.types';
import { toLinkedApproval } from '../../../../utils/approval-helpers';
import { dataTestId } from '../../../../utils/dataTestIds';
import { FormBox } from '../styles';

// NOTE: Approvals can for now only be linked when the project is created, so they are read-only when editing a project
export const RelatedApprovalField = () => {
  const { t } = useTranslation();
  const { values } = useFormikContext<SaveCristinProject | CristinProject>();
  const isNewProject = !('id' in values);
  const linkedApprovals = values.linkedApprovals ?? [];

  if (!isNewProject && linkedApprovals.length === 0) {
    return null;
  }

  return (
    <FormBox>
      <Typography variant="h2">{t('related_approval')}</Typography>
      {isNewProject ? (
        <NewProjectApprovalSearch />
      ) : (
        <>
          <Typography>{t('approvals_cannot_be_changed')}</Typography>
          <ProjectApprovalList linkedApprovals={linkedApprovals} />
        </>
      )}
    </FormBox>
  );
};

const NewProjectApprovalSearch = () => {
  const { t } = useTranslation();
  const { values, setFieldValue } = useFormikContext<SaveCristinProject>();
  const linkedApprovalId = values.linkedApprovals?.[0]?.id;
  const approvalQuery = useFetchApproval(linkedApprovalId);
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);

  // NOTE: Shows a placeholder when the linked approval cannot be fetched, so a linked approval is never hidden
  const fallbackApproval: Approval | null =
    linkedApprovalId && !approvalQuery.isFetching && !approvalQuery.data
      ? { type: 'Approval', id: linkedApprovalId, handle: '', title: t('approval'), identifiers: [] }
      : null;

  const changeApproval = (approval: Approval | null) => {
    setSelectedApproval(approval);
    setFieldValue(ProjectFieldName.LinkedApprovals, approval ? [toLinkedApproval(approval)] : []);
  };

  return (
    <ApprovalSearch
      selectedApproval={selectedApproval ?? approvalQuery.data ?? fallbackApproval}
      onChange={changeApproval}
      dataTestId={dataTestId.projectForm.relatedApprovalSearchField}
    />
  );
};
