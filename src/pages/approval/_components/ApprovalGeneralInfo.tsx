import { Link as MuiLink, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyledGeneralInfo } from '../../../components/styled/Wrappers';
import {
  Approval,
  ApprovalEvent,
  ApprovalEventType,
  ApprovalRegion,
  ClinicalTrialView,
} from '../../../types/approval.types';
import { dataTestId } from '../../../utils/dataTestIds';
import { toDateStringWithTime } from '../../../utils/date-helpers';
import { getFormattedApprovalPeriod, getRegionStatuses, getSponsorNames } from '../_utils/approval-view-helpers';

const regions = [ApprovalRegion.Norway, ApprovalRegion.Eea];

interface ApprovalGeneralInfoProps {
  approval?: Approval | null;
  clinicalTrialView?: ClinicalTrialView | null;
}

export const ApprovalGeneralInfo = ({ approval, clinicalTrialView }: ApprovalGeneralInfoProps) => {
  const { t } = useTranslation();

  const identifiers = approval?.identifiers ?? [];
  const regionStatuses = getRegionStatuses(clinicalTrialView?.statuses, regions);

  return (
    <StyledGeneralInfo data-testid={dataTestId.approvalLandingPage.generalInfoBox}>
      <dl>
        {clinicalTrialView && (
          <>
            <ApprovalPeriodItems
              label={t('study_period')}
              events={clinicalTrialView.events}
              startType={ApprovalEventType.TrialStart}
              endType={ApprovalEventType.TrialEnd}
            />
            <ApprovalPeriodItems
              label={t('recruitment_period')}
              events={clinicalTrialView.events}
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
          <InfoItem label={t('common.id')}>{clinicalTrialView?.identifier}</InfoItem>
        )}
        {clinicalTrialView && (
          <>
            <InfoItem label={t('sponsor')}>{getSponsorNames(clinicalTrialView.sponsors)}</InfoItem>
            <InfoItem label={t('common.status')}>
              {/* TODO: Translate the status when the list of CTIS statuses is known. It is shown as sent from the API, such as "Authorised" */}
              {regionStatuses.map(({ region, status }) => `${t(region)}: ${status}`).join(', ')}
            </InfoItem>
            <InfoItem label={t('last_updated')}>
              {clinicalTrialView.modified && toDateStringWithTime(clinicalTrialView.modified)}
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
