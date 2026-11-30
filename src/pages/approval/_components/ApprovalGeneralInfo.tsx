import { Link as MuiLink, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyledGeneralInfo } from '../../../components/styled/Wrappers';
import {
  ApprovalDetails,
  ApprovalEvent,
  ApprovalEventType,
  ApprovalRegion,
  ApprovalView,
} from '../../../types/approval.types';
import { dataTestId } from '../../../utils/dataTestIds';
import { toDateStringWithTime } from '../../../utils/date-helpers';
import { getFormattedApprovalPeriod, getRegionStatuses, getSponsorNames } from '../_utils/approval-view-helpers';

const regions = [ApprovalRegion.Norway, ApprovalRegion.Eea];

interface ApprovalGeneralInfoProps {
  approval?: ApprovalDetails;
  approvalView?: ApprovalView | null;
}

export const ApprovalGeneralInfo = ({ approval, approvalView }: ApprovalGeneralInfoProps) => {
  const { t } = useTranslation();

  const identifiers = approval?.identifiers ?? [];
  const regionStatuses = getRegionStatuses(approvalView?.statuses, regions);

  return (
    <StyledGeneralInfo data-testid={dataTestId.approvalLandingPage.generalInfoBox}>
      <dl>
        {approvalView && (
          <>
            <ApprovalPeriodItems
              label={t('study_period')}
              events={approvalView.events}
              startType={ApprovalEventType.TrialStart}
              endType={ApprovalEventType.TrialEnd}
            />
            <ApprovalPeriodItems
              label={t('recruitment_period')}
              events={approvalView.events}
              startType={ApprovalEventType.RecruitmentStart}
              endType={ApprovalEventType.RecruitmentEnd}
            />
          </>
        )}
        <InfoItem label={t('registration.public_page.handle')}>
          {approval?.handle && (
            <MuiLink
              href={approval.handle}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={dataTestId.approvalLandingPage.handleLink}>
              {approval.handle}
            </MuiLink>
          )}
        </InfoItem>
      </dl>
      <dl>
        {identifiers.length > 0 ? (
          identifiers.map((identifier) => (
            <InfoItem key={`${identifier.name}-${identifier.value}`} label={identifier.name}>
              {identifier.value}
            </InfoItem>
          ))
        ) : (
          <InfoItem label={t('common.id')}>{approvalView?.identifier}</InfoItem>
        )}
        {approvalView && (
          <>
            <InfoItem label={t('sponsor')}>{getSponsorNames(approvalView.sponsors)}</InfoItem>
            <InfoItem label={t('common.status')}>
              {/* TODO: Translate the status when the list of CTIS statuses is known. It is shown as sent from the API, such as "Authorised" */}
              {regionStatuses.map(({ region, status }) => `${t(region)}: ${status}`).join(', ')}
            </InfoItem>
            <InfoItem label={t('last_updated')}>
              {approvalView.modified && toDateStringWithTime(approvalView.modified)}
            </InfoItem>
          </>
        )}
      </dl>
    </StyledGeneralInfo>
  );
};

interface ApprovalPeriodItemsProps {
  label: string;
  events?: ApprovalEvent[];
  startType: ApprovalEventType;
  endType: ApprovalEventType;
}

/** Shows the period in each region, such as "Studieperiode (Norge)" */
const ApprovalPeriodItems = ({ label, events, startType, endType }: ApprovalPeriodItemsProps) => {
  const { t } = useTranslation();

  return regions.map((region) => (
    <InfoItem key={region} label={`${label} (${t(region)})`}>
      {getFormattedApprovalPeriod(events, startType, endType, region)}
    </InfoItem>
  ));
};

interface InfoItemProps {
  label: string;
  children?: ReactNode;
}

/** Shows a label and a value, and "-" when there is no value */
const InfoItem = ({ label, children }: InfoItemProps) => (
  <>
    <Typography variant="overline" component="dt">
      {label}
    </Typography>
    <Typography component="dd">{children || '-'}</Typography>
  </>
);
