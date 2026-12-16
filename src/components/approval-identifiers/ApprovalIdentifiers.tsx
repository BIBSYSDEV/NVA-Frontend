import { Typography } from '@mui/material';
import { ApprovalIdentifier } from '../../types/approval.types';

interface ApprovalIdentifiersProps {
  identifiers: ApprovalIdentifier[];
}

/** Shows each identifier of an approval as "<name>: <value>", such as "REK: 123456" */
export const ApprovalIdentifiers = ({ identifiers }: ApprovalIdentifiersProps) =>
  identifiers.map((identifier) => (
    <Typography key={`${identifier.name}-${identifier.value}`}>
      {identifier.name}: {identifier.value}
    </Typography>
  ));
