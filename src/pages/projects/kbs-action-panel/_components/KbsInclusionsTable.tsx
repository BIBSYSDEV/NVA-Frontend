import { Table, TableBody, TableCell, TableFooter, TableHead, TableRow, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ClinicalTrialOrganization } from '../../../../types/clinical-trial.types';
import { dataTestId } from '../../../../utils/dataTestIds';
import { getLanguageString } from '../../../../utils/translation-helpers';
import {
  InclusionCounts,
  canBeInclusionCount,
  sumInclusionCounts,
  toInclusionCount,
} from '../../_utils/clinical-trial-helpers';

interface KbsInclusionsTableProps {
  organizations: ClinicalTrialOrganization[];
  counts: InclusionCounts;
  isEditable: boolean;
  isSaving: boolean;
  onChange: (counts: InclusionCounts) => void;
}

export const KbsInclusionsTable = ({
  organizations,
  counts,
  isEditable,
  isSaving,
  onChange,
}: KbsInclusionsTableProps) => {
  const { t } = useTranslation();

  return (
    <Table
      size="small"
      sx={{
        '& th:first-of-type, & td:first-of-type': { pl: '0.5rem' },
        '& th:last-of-type, & td:last-of-type': { pr: '0.5rem' },
      }}>
      <TableHead>
        <TableRow>
          <TableCell>{t('common.institution')}</TableCell>
          <TableCell align="right">{t('kbs_patients')}</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {organizations.map((organization) => {
          const organizationName = getLanguageString(organization.labels);
          const organizationLabel = organization.acronym || organizationName;

          return (
            <TableRow key={organization.id}>
              <TableCell title={organizationName}>{organizationLabel}</TableCell>
              <TableCell align="right">
                {isEditable ? (
                  <TextField
                    size="small"
                    disabled={isSaving}
                    value={counts[organization.id] ?? ''}
                    // NOTE: An invalid value is refused rather than corrected, so that the field keeps the number
                    // the user last typed instead of a different one derived from what they just tried
                    onChange={({ target: { value } }) => {
                      if (canBeInclusionCount(value)) {
                        onChange({ ...counts, [organization.id]: toInclusionCount(value) });
                      }
                    }}
                    slotProps={{
                      htmlInput: {
                        inputMode: 'numeric',
                        'aria-label': organizationLabel,
                        'data-testid': dataTestId.kbsActionPanel.inclusionCountField(organization.id),
                        style: { textAlign: 'right' },
                      },
                    }}
                    sx={{ width: '5rem' }}
                  />
                ) : (
                  (counts[organization.id] ?? 0)
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        {/* NOTE: The total changes as the fields are filled in, which is only visible to someone watching it, so
            it is announced as well. The whole row is the live region, and announced as one, so that the number is
            read together with the word for what it counts rather than on its own */}
        <TableRow
          aria-live="polite"
          aria-atomic="true"
          sx={(theme) => ({ '& td': { fontSize: theme.typography.body2.fontSize, color: 'text.primary' } })}>
          <TableCell>{t('kbs_total')}</TableCell>
          <TableCell align="right">{sumInclusionCounts(counts)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
};
