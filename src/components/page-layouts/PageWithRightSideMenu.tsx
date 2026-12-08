import { Box } from '@mui/material';
import { ReactNode } from 'react';

const columnGap = '1rem';
const reservedMainWidth = '62.5rem';
const maxSideMenuWidth = '22rem';
const narrowestSideMenuWidth = '16rem';
/** The width left for the side menu once the main column has its reserved width and the gap is subtracted - doesn't get
 * too wide because there is a limit for the whole page */
const availableSideMenuWidth = `100% - ${reservedMainWidth} - ${columnGap}`;

interface PageWithRightSideMenuProps {
  main: ReactNode;
  sidebar: ReactNode;
}

/**
 * Page layout with the main content and a side menu beside it. The side menu keeps the same width on every screen
 * that is wide enough, and gives up some of it to keep the main content readable on narrower ones. The layout is
 * centered and stops growing at the widest breakpoint, so the columns stay readable on very wide screens.
 */
export const PageWithRightSideMenu = ({ main, sidebar }: PageWithRightSideMenuProps) => (
  <Box
    component="section"
    sx={(theme) => ({
      display: 'grid',
      maxWidth: theme.breakpoints.values.xl,
      mx: 'auto',
      gridTemplateColumns: {
        xs: 'minmax(0, 1fr)',
        md: `minmax(0, 1fr) clamp(${narrowestSideMenuWidth}, ${availableSideMenuWidth}, ${maxSideMenuWidth})`,
      },
      gridTemplateAreas: { xs: '"sidebar" "main"', md: '"main sidebar"' }, // NOTE: On narrow screens the sidebar appears above main
      gap: columnGap,
    })}>
    <Box sx={{ gridArea: 'main' }}>{main}</Box>
    <Box sx={{ gridArea: 'sidebar' }}>{sidebar}</Box>
  </Box>
);
