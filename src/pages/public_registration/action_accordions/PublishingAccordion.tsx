import ErrorIcon from '@mui/icons-material/Error';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { Accordion, AccordionDetails, Box, Button, Divider, Tooltip, Typography } from '@mui/material';
import { useContext, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router';
import { useDuplicateRegistrationSearch } from '../../../api/hooks/useDuplicateRegistrationSearch';
import { publishRegistration } from '../../../api/registrationApi';
import { TicketStatusChip } from '../../../components/_molecules/status-chip/TicketStatusChip';
import { RegistrationErrorActions } from '../../../components/RegistrationErrorActions';
import { HorizontalBox } from '../../../components/styled/Wrappers';
import { ActionPanelContext } from '../../../context/ActionPanelContext';
import { LandingPageContext } from '../../../context/LandingPageContext';
import { setNotification } from '../../../redux/notificationSlice';
import { RootState } from '../../../redux/store';
import { FileType } from '../../../types/associatedArtifact.types';
import { SelectedTicketTypeLocationState } from '../../../types/locationState.types';
import { PublishingTicket, TicketTypeEnum } from '../../../types/publication_types/ticket.types';
import { Registration, RegistrationStatus } from '../../../types/registration.types';
import { isErrorStatus, isSuccessStatus } from '../../../utils/constants';
import { dataTestId } from '../../../utils/dataTestIds';
import {
  getTabErrors,
  isPublishableForWorkflow2,
  validateRegistrationForm,
} from '../../../utils/formik-helpers/formik-helpers';
import {
  getAssociatedFiles,
  isOpenFile,
  isPendingOpenFile,
  userHasAccessRight,
} from '../../../utils/registration-helpers';
import { getRegistrationLandingPagePath } from '../../../utils/urlPaths';
import { TicketTypeTag } from '../../messages/components/TicketTypeTag';
import { getTicketColor } from '../../messages/utils';
import { PublishingLogPreview } from '../PublishingLogPreview';
import { DuplicateWarningDialog } from './DuplicateWarningDialog';
import { MoreActionsCollapse } from './MoreActionsCollapse';
import { PublishingAccordionLastTicketInfo } from './PublishingAccordionLastTicketInfo';
import { RefreshPublishingRequestButton } from './RefreshPublishingRequestButton';
import { TaskAccordionSummary } from '../../../components/action-panels/styles';
import { TicketAssignee } from './TicketAssignee';

const AWAITING_STATUS_SYNC_TIMEOUT_MS = 30 * 1000;

interface PublishingAccordionProps {
  registration: Registration;
  publishingRequestTickets: PublishingTicket[];
  isLoadingData: boolean;
  addMessage: (ticketId: string, message: string) => Promise<unknown>;
  hasReservedDoi: boolean;
}

export const PublishingAccordion = ({
  publishingRequestTickets,
  registration,
  isLoadingData,
  addMessage,
  hasReservedDoi,
}: PublishingAccordionProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const customer = useSelector((store: RootState) => store.customer);
  const location = useLocation();
  const locationState = location.state as SelectedTicketTypeLocationState | undefined;
  const refetchData = useContext(ActionPanelContext).refetchData;
  const { setIsAwaitingStatusSync } = useContext(LandingPageContext);

  const isDraftRegistration = registration.status === RegistrationStatus.Draft;
  const isPublishedRegistration = registration.status === RegistrationStatus.Published;
  const isDeletedRegistration = registration.status === RegistrationStatus.Deleted;
  const isUnpublishedRegistration = registration.status === RegistrationStatus.Unpublished;
  const isUnpublishedOrDeletedRegistration = isDeletedRegistration || isUnpublishedRegistration;

  const { titleSearchPending, duplicateRegistration } = useDuplicateRegistrationSearch({
    enabled: isDraftRegistration && !!registration.entityDescription?.mainTitle,
    title: registration.entityDescription?.mainTitle,
    identifier: registration.identifier,
    publishedYear: registration.entityDescription?.publicationDate?.year,
    category: registration.entityDescription?.reference?.publicationInstance?.type,
  });

  const [isCreatingPublishingRequest, setIsCreatingPublishingRequest] = useState(false);
  const [displayDuplicateWarningModal, setDisplayDuplicateWarningModal] = useState(false);
  const registrationHasApprovedFile = registration.associatedArtifacts.some(
    (file) => isOpenFile(file) || file.type === FileType.InternalFile
  );

  const lastPublishingRequest =
    publishingRequestTickets.find((ticket) => ticket.status === 'New' || ticket.status === 'Pending') ??
    publishingRequestTickets.at(-1);

  const userCanCreatePublishingRequest = userHasAccessRight(registration, 'publishing-request-create');
  const userCanApprovePublishingRequest = !!lastPublishingRequest?.allowedOperations.includes('approve');
  const userCanHandlePublishingRequest = userCanCreatePublishingRequest || userCanApprovePublishingRequest;

  const formErrors = validateRegistrationForm(registration);
  const registrationIsValid = Object.keys(formErrors).length === 0;
  const tabErrors = !registrationIsValid ? getTabErrors(registration, formErrors) : null;
  const showValidationErrors = !registrationIsValid && userHasAccessRight(registration, 'partial-update');

  const canPublishMetadata =
    isDraftRegistration &&
    ((customer?.publicationWorkflow === 'RegistratorPublishesMetadataOnly' &&
      isPublishableForWorkflow2(registration)) ||
      (customer?.publicationWorkflow === 'RegistratorPublishesMetadataAndFiles' && registrationIsValid));

  const handlePublishRegistration = async () => {
    setIsCreatingPublishingRequest(true);
    const createPublishingRequestTicketResponse = await publishRegistration(registration.id);
    if (isErrorStatus(createPublishingRequestTicketResponse.status)) {
      dispatch(setNotification({ message: t('feedback.error.publish_registration'), variant: 'error' }));
    } else if (isSuccessStatus(createPublishingRequestTicketResponse.status)) {
      const hasFilesWaitingForApproval = registration.associatedArtifacts.some(
        (file) => file.type === FileType.PendingOpenFile || file.type === FileType.PendingInternalFile
      );

      const successMessage =
        hasFilesWaitingForApproval && hasReservedDoi
          ? t('feedback.success.published_metadata_waiting_for_files_and_doi')
          : hasFilesWaitingForApproval
            ? t('feedback.success.published_metadata_waiting_for_files')
            : hasReservedDoi
              ? t('feedback.success.published_registration_waiting_for_doi')
              : t('feedback.success.published_registration');

      await refetchData();
      dispatch(setNotification({ message: successMessage, variant: 'success' }));
    }
    setIsCreatingPublishingRequest(false);
  };

  const onConfirmNotDuplicate = () => {
    handlePublishRegistration();
    toggleDuplicateWarningModal();
  };

  const toggleDuplicateWarningModal = () => setDisplayDuplicateWarningModal(!displayDuplicateWarningModal);

  const registratorPublishesMetadataAndFiles =
    lastPublishingRequest?.workflow === 'RegistratorPublishesMetadataAndFiles';
  const registratorPublishesMetadataOnly = lastPublishingRequest?.workflow === 'RegistratorPublishesMetadataOnly';

  const hasClosedTicket = lastPublishingRequest?.status === 'Closed';
  const hasPendingTicket = lastPublishingRequest?.status === 'Pending' || lastPublishingRequest?.status === 'New';
  const hasCompletedTicket = lastPublishingRequest?.status === 'Completed';

  const mismatchingPublishedStatusWorkflow1 =
    registratorPublishesMetadataAndFiles && !!lastPublishingRequest && isDraftRegistration;
  const mismatchingPublishedStatusWorkflow2 =
    registratorPublishesMetadataOnly &&
    !!lastPublishingRequest &&
    (isDraftRegistration || hasMismatchingFiles(lastPublishingRequest, publishingRequestTickets, registration));

  const isWaitingForFileDeletion =
    isDeletedRegistration && getAssociatedFiles(registration.associatedArtifacts).length > 0;

  const hasMismatchingPublishedStatus =
    mismatchingPublishedStatusWorkflow1 || mismatchingPublishedStatusWorkflow2 || isWaitingForFileDeletion;

  const showRegistrationWithSameNameWarning = duplicateRegistration && isDraftRegistration;
  const warningText = showRegistrationWithSameNameWarning
    ? t('registration.public_page.potential_duplicate')
    : t('registration.public_page.validation_errors');

  const defaultExpanded = locationState?.selectedTicketType
    ? locationState.selectedTicketType === 'PublishingRequest' ||
      locationState.selectedTicketType === 'FilesApprovalThesis'
    : isDraftRegistration || hasPendingTicket || hasMismatchingPublishedStatus || hasClosedTicket;

  useEffect(() => {
    const shouldAwaitSync = hasMismatchingPublishedStatus || isWaitingForFileDeletion;
    setIsAwaitingStatusSync(shouldAwaitSync);

    if (!shouldAwaitSync) {
      return;
    }

    // INFO: If the backend never reports the sync as completed (e.g. a stuck reindex
    // or a Completed ticket still carrying filesForApproval), re-enable editing after 2 minutes
    // so the user is not locked out indefinitely.
    const timeoutId = setTimeout(() => setIsAwaitingStatusSync(false), AWAITING_STATUS_SYNC_TIMEOUT_MS);
    return () => clearTimeout(timeoutId);
  }, [hasMismatchingPublishedStatus, isWaitingForFileDeletion, setIsAwaitingStatusSync]);

  return (
    <Accordion
      data-testid={dataTestId.registrationLandingPage.tasksPanel.publishingRequestAccordion}
      sx={{
        bgcolor: 'background.paper',
        '& .MuiAccordionSummary-content': {
          alignItems: 'center',
          gap: '0.5rem',
        },
      }}
      elevation={3}
      defaultExpanded={defaultExpanded}>
      <TaskAccordionSummary
        sx={{ borderLeftColor: getTicketColor(TicketTypeEnum.PublishingRequest) }}
        expandIcon={<ExpandMoreIcon fontSize="large" />}>
        <HorizontalBox sx={{ width: '100%', gap: '0.5rem' }}>
          <TicketTypeTag type={TicketTypeEnum.PublishingRequest} showText={false} />
          <Typography
            sx={{
              fontWeight: 'bold',
              flexGrow: '1',
            }}>
            {isUnpublishedOrDeletedRegistration
              ? t(`registration.status.${registration.status}`)
              : t('registration.public_page.publication')}
          </Typography>
        </HorizontalBox>

        {lastPublishingRequest && !isUnpublishedOrDeletedRegistration && (
          <TicketStatusChip ticket={lastPublishingRequest} />
        )}

        {(showValidationErrors || showRegistrationWithSameNameWarning) && !isUnpublishedOrDeletedRegistration && (
          <Tooltip title={warningText}>
            <ErrorIcon color="warning" titleAccess={warningText} sx={{ ml: '0.2rem' }} />
          </Tooltip>
        )}
      </TaskAccordionSummary>
      <AccordionDetails>
        {lastPublishingRequest && <TicketAssignee ticket={lastPublishingRequest} />}

        {tabErrors && showValidationErrors && !isDeletedRegistration && (
          <RegistrationErrorActions tabErrors={tabErrors} registration={registration} sx={{ mb: '0.5rem' }} />
        )}

        {/* Show approval history */}
        {(isPublishedRegistration || isDeletedRegistration || isUnpublishedRegistration) && (
          <PublishingLogPreview registration={registration} tickets={publishingRequestTickets} />
        )}

        {hasPendingTicket && <Divider sx={{ my: '1rem' }} />}

        {/* Option to reload data if status is not up to date with ticket */}
        {((userCanHandlePublishingRequest && !tabErrors && hasMismatchingPublishedStatus) ||
          isWaitingForFileDeletion) && (
          <>
            <Typography sx={{ my: '1rem' }}>
              {isPublishedRegistration
                ? hasCompletedTicket
                  ? t('registration.public_page.tasks_panel.files_will_soon_be_published')
                  : hasClosedTicket
                    ? t('registration.public_page.tasks_panel.files_will_soon_be_rejected')
                    : ''
                : isWaitingForFileDeletion
                  ? t('registration.public_page.tasks_panel.files_will_soon_be_deleted')
                  : t('registration.public_page.tasks_panel.registration_will_soon_be_published')}
            </Typography>
            <RefreshPublishingRequestButton loading={isLoadingData} />
          </>
        )}

        {canPublishMetadata && showRegistrationWithSameNameWarning && (
          <div>
            <Typography sx={{ mb: '1rem' }}>
              {t('registration.public_page.tasks_panel.duplicate_title_description_introduction')}
            </Typography>
            <Link
              target="_blank"
              data-testid={dataTestId.registrationLandingPage.tasksPanel.duplicateRegistrationLink}
              to={getRegistrationLandingPagePath(duplicateRegistration.identifier)}>
              <Box sx={{ display: 'flex', gap: '0.5rem', mb: '1rem' }}>
                <Typography sx={{ textDecoration: 'underline', cursor: 'pointer', color: 'primary.light' }}>
                  {duplicateRegistration.mainTitle}
                </Typography>
                <OpenInNewOutlinedIcon
                  sx={{ cursor: 'pointer', color: 'primary.main', height: '1.3rem', width: '1.3rem' }}
                />
              </Box>
            </Link>
            <Trans
              t={t}
              i18nKey="registration.public_page.tasks_panel.duplicate_title_description_details"
              components={[<Typography sx={{ mb: '1rem' }} key="1" />]}
            />
            <Divider sx={{ bgcolor: 'grey.400', mb: '0.5rem' }} />
          </div>
        )}

        {/* Tell user what they can publish */}
        {userCanCreatePublishingRequest && !lastPublishingRequest && isDraftRegistration && canPublishMetadata && (
          <>
            {customer?.publicationWorkflow === 'RegistratorPublishesMetadataAndFiles' ? (
              <Trans t={t} i18nKey="registration.public_page.tasks_panel.publish_registration_description_workflow1">
                <Typography sx={{ mb: '1rem' }} />
              </Trans>
            ) : customer?.publicationWorkflow === 'RegistratorPublishesMetadataOnly' ? (
              <Trans t={t} i18nKey="registration.public_page.tasks_panel.publish_registration_description_workflow2">
                <Typography sx={{ mb: '1rem' }} />
              </Trans>
            ) : null}
          </>
        )}

        {userCanCreatePublishingRequest && !lastPublishingRequest && isDraftRegistration && (
          <>
            <Button
              disabled={isCreatingPublishingRequest || !canPublishMetadata || titleSearchPending}
              data-testid={dataTestId.registrationLandingPage.tasksPanel.publishButton}
              sx={{ mt: '0.5rem' }}
              variant="contained"
              color="secondary"
              fullWidth
              onClick={duplicateRegistration ? toggleDuplicateWarningModal : handlePublishRegistration}
              loading={isLoadingData || isCreatingPublishingRequest || titleSearchPending}>
              {t('registration.public_page.tasks_panel.publish_registration')}
            </Button>

            {userHasAccessRight(registration, 'delete') && (
              <Typography sx={{ my: '1rem' }}>
                {t('registration.public_page.tasks_panel.delete_draft_description')}
              </Typography>
            )}
          </>
        )}

        {lastPublishingRequest && !hasMismatchingPublishedStatus && (
          <PublishingAccordionLastTicketInfo
            publishingTicket={lastPublishingRequest}
            canCreatePublishingRequest={userCanCreatePublishingRequest}
            canApprovePublishingRequest={userCanApprovePublishingRequest}
            registrationHasApprovedFile={registrationHasApprovedFile}
            registrationIsValid={registrationIsValid}
            addMessage={addMessage}
          />
        )}

        <DuplicateWarningDialog
          isOpen={displayDuplicateWarningModal}
          toggleModal={toggleDuplicateWarningModal}
          duplicateId={duplicateRegistration?.identifier}
          onConfirmNotDuplicate={onConfirmNotDuplicate}
        />

        <MoreActionsCollapse
          registration={registration}
          registrationIsValid={registrationIsValid}
          ticket={lastPublishingRequest}
        />
      </AccordionDetails>
    </Accordion>
  );
};

const hasMismatchingFiles = (
  lastPublishingRequest: PublishingTicket,
  allPublishingRequests: PublishingTicket[],
  registration: Registration
) => {
  if (lastPublishingRequest.status === 'Completed') {
    const ticketHasPendingFiles = lastPublishingRequest.filesForApproval.length > 0;
    if (ticketHasPendingFiles) {
      return true;
    }
    const approvedFileIdentifiers = allPublishingRequests
      .filter((ticket) => ticket.status === 'Completed' && ticket.approvedFiles.length > 0)
      .flatMap((ticket) => ticket.approvedFiles.map((file) => file.identifier));

    const hasMismatchingApprovedFiles = getAssociatedFiles(registration.associatedArtifacts)
      .filter((file) => approvedFileIdentifiers.includes(file.identifier)) // Find files handled by current institution
      .some((file) => isPendingOpenFile(file) || file.type === FileType.PendingInternalFile);

    return hasMismatchingApprovedFiles;
  }

  if (lastPublishingRequest.status === 'Closed') {
    const rejectedFileIdentifiers = allPublishingRequests
      .filter((ticket) => ticket.status === 'Closed' && ticket.filesForApproval.length > 0)
      .flatMap((ticket) => ticket.filesForApproval.map((file) => file.identifier));

    const hasMismatchingRejectedFiles = getAssociatedFiles(registration.associatedArtifacts)
      .filter((file) => rejectedFileIdentifiers.includes(file.identifier)) // Find files handled by current institution
      .some((file) => file.type === FileType.PendingOpenFile || file.type === FileType.PendingInternalFile);

    return hasMismatchingRejectedFiles;
  }

  return false;
};
