import { Box } from '@mui/material';
import { isAxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useFetchProject } from '../../api/hooks/useFetchProject';
import { BetaFunctionality } from '../../components/BetaFunctionality';
import { PageWithRightSideMenu } from '../../components/page-layouts/PageWithRightSideMenu';
import { PageSpinner } from '../../components/PageSpinner';
import { StyledPageContent } from '../../components/styled/Wrappers';
import { useBetaFlag } from '../../utils/hooks/useBetaFlag';
import { useLoggedInUser } from '../../utils/hooks/useLoggedInUser';
import { IdentifierParams } from '../../utils/urlPaths';
import NotFound from '../errorpages/NotFound';
import { canSeeKbsPanel } from './_utils/kbs-helpers';
import { KbsActionPanel } from './kbs-action-panel/KbsActionPanel';
import { ProjectLandingPage } from './ProjectLandingPage';

const ProjectPage = () => {
  const { t } = useTranslation();
  const { identifier } = useParams<IdentifierParams>();
  const user = useLoggedInUser();
  const betaEnabled = useBetaFlag();

  const projectQuery = useFetchProject(identifier ?? '');
  const project = projectQuery.data;

  if (projectQuery.isPending) {
    return (
      <StyledPageContent>
        <PageSpinner aria-label={t('project.project')} />
      </StyledPageContent>
    );
  }

  if (isAxiosError(projectQuery.error) && projectQuery.error.response?.status === 404) {
    return <NotFound />;
  }

  if (!project) {
    // NOTE: Other failures leave the page empty rather than claiming the project does not exist. The failure
    // itself is reported by the query's errorMessage
    return <StyledPageContent />;
  }

  const landingPage = <ProjectLandingPage project={project} refetchProject={projectQuery.refetch} />;

  if (betaEnabled && canSeeKbsPanel(user, project)) {
    return (
      <Box sx={{ width: '100%', p: '1rem' }}>
        <PageWithRightSideMenu
          main={landingPage}
          sidebar={
            <BetaFunctionality>
              <KbsActionPanel projectIdentifier={identifier ?? ''} />
            </BetaFunctionality>
          }
        />
      </Box>
    );
  }

  return <StyledPageContent>{landingPage}</StyledPageContent>;
};

export default ProjectPage;
