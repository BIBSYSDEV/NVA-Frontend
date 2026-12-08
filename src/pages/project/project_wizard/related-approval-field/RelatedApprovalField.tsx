import { Typography } from '@mui/material';
import { useFormikContext } from 'formik';
import { useTranslation } from 'react-i18next';
import { ProjectApprovalList } from '../../../../components/project-approval-list/ProjectApprovalList';
import { CristinProject, SaveCristinProject } from '../../../../types/project.types';
import { useLoggedInUser } from '../../../../utils/hooks/useLoggedInUser';
import { isRekProject } from '../../../registration/description_tab/projects_field/projectHelpers';
import { FormBox } from '../styles';
import { LinkedApprovalSearch } from './_components/LinkedApprovalSearch';
import { canChangeLinkedApproval } from './_utils/related-approval-helpers';

export const RelatedApprovalField = () => {
  const { t } = useTranslation();
  const user = useLoggedInUser();
  const { values, initialValues } = useFormikContext<SaveCristinProject | CristinProject>();
  const savedProject = 'id' in initialValues ? initialValues : undefined;
  const linkedApprovals = values.linkedApprovals ?? [];

  if (!savedProject || canChangeLinkedApproval(user, savedProject)) {
    return (
      <FormBox>
        <Typography variant="h2">{t('related_approval')}</Typography>
        <LinkedApprovalSearch />
      </FormBox>
    );
  }

  if (linkedApprovals.length === 0) {
    return null;
  }

  return (
    <FormBox>
      <Typography variant="h2">{t('related_approval')}</Typography>
      <Typography>
        {isRekProject(savedProject)
          ? t('approval_of_rek_project_cannot_be_changed')
          : t('only_project_manager_can_change_approval')}
      </Typography>
      <ProjectApprovalList linkedApprovals={linkedApprovals} />
    </FormBox>
  );
};
