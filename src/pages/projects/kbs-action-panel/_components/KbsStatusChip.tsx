import { useTranslation } from 'react-i18next';
import { StatusChip, StatusValue } from '../../../../components/_molecules/status-chip/StatusChip';
import { ClinicalTrialTag } from '../../../../utils/clinical-trial-helpers';

interface KbsStatusChipProps {
  tag: ClinicalTrialTag;
}

export const KbsStatusChip = ({ tag }: KbsStatusChipProps) => {
  const { t } = useTranslation();

  const chipByTag: Record<ClinicalTrialTag, { status: StatusValue; text: string }> = {
    [ClinicalTrialTag.Unanswered]: { status: StatusValue.InProgress, text: t('kbs_tag_unanswered') },
    [ClinicalTrialTag.NotKbs]: { status: StatusValue.Closed, text: t('kbs_tag_not_kbs') },
    [ClinicalTrialTag.InclusionsNotStarted]: {
      status: StatusValue.Closed,
      text: t('kbs_tag_inclusions_not_started'),
    },
    [ClinicalTrialTag.InProgress]: { status: StatusValue.InProgress, text: t('kbs_tag_in_progress') },
    [ClinicalTrialTag.Submitted]: { status: StatusValue.InProgress, text: t('kbs_tag_submitted') },
    [ClinicalTrialTag.Reported]: { status: StatusValue.Completed, text: t('kbs_tag_reported') },
  };

  const { status, text } = chipByTag[tag];

  return <StatusChip status={status} text={text} />;
};
