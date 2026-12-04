import { Typography } from '@mui/material';
import { useFormikContext } from 'formik';
import { useTranslation } from 'react-i18next';
import { ProjectApprovalList } from '../../../../components/project-approval-list/ProjectApprovalList';
import { CristinProject, SaveCristinProject } from '../../../../types/project.types';
import { FormBox } from '../styles';
import { NewProjectApprovalSearch } from './_components/NewProjectApprovalSearch';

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
