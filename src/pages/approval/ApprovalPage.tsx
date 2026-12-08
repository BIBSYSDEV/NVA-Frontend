import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useFetchApproval } from '../../api/hooks/useFetchApproval';
import { useFetchApprovalView } from '../../api/hooks/useFetchApprovalView';
import { PageSpinner } from '../../components/PageSpinner';
import { StyledPageContent } from '../../components/styled/Wrappers';
import { getApprovalId } from '../../utils/approval-helpers';
import { IdentifierParams } from '../../utils/urlPaths';
import NotFound from '../errorpages/NotFound';
import { ApprovalLandingPage } from './ApprovalLandingPage';

const ApprovalPage = () => {
  const { t } = useTranslation();
  const { identifier } = useParams<IdentifierParams>();

  const approvalViewQuery = useFetchApprovalView(identifier);
  const approvalQuery = useFetchApproval(identifier ? getApprovalId(identifier) : undefined);

  const isPending = approvalQuery.isPending || approvalViewQuery.isPending;
  const approval = approvalQuery.data;
  const approvalView = approvalViewQuery.data;
  const clinicalTrialView = approvalView?.type === 'ClinicalTrialView' ? approvalView : null;

  if (!isPending && !approval && !clinicalTrialView) {
    return <NotFound />;
  }

  return (
    <StyledPageContent>
      {isPending ? (
        <PageSpinner aria-label={t('approval')} />
      ) : (
        <ApprovalLandingPage approval={approval} clinicalTrialView={clinicalTrialView} />
      )}
    </StyledPageContent>
  );
};

export default ApprovalPage;
