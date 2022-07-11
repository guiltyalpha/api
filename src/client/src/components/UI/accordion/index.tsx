import * as React from 'react';
import { styled } from '@mui/material/styles';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, { AccordionSummaryProps } from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';

import { IAccordionItem } from '@models';

import { Icon } from '../icon';

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  position: 'relative',
  padding: '0 8px',
  margin: '0 -8px',
  backgroundColor: 'transparent',
  borderRadius: '8px',
  transition: 'background-color .3s',
  '&:before': {
    display: 'none',
  },
  '&:hover': {
    backgroundColor: 'var(--accordion-hover-background-color)',
  },
  '&::after': {
    position: 'absolute',
    bottom: 0,
    left: '8px',
    right: '8px',
    content: '""',
    borderBottom: '1px solid var(--accordion-border-color)',
  },
  '&.Mui-expanded': {
    backgroundColor: 'var(--accordion-expanded-background-color)',
  },

  [theme.breakpoints.up('sm')]: {
    padding: '0 16px',
    margin: '0 -16px',
    backgroundColor: 'transparent',
    borderRadius: '16px',

    '&::after': {
      left: '16px',
      right: '16px',
    },
  },

  [theme.breakpoints.up('md')]: {
    padding: '0 18px',
    margin: '0 -18px',
    backgroundColor: 'transparent',
    borderRadius: '16px',

    '&::after': {
      left: '18px',
      right: '18px',
    },
  },

  [theme.breakpoints.up('xl')]: {
    padding: '0 20px',
    margin: '0 -20px',
    backgroundColor: 'transparent',
    borderRadius: '16px',

    '&::after': {
      left: '20px',
      right: '20px',
    },
  },
}));

const AccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary
    expandIcon={<Icon name="menu-close" size="26" /> }
    {...props}
  />
))(({ theme }) => ({
  minHeight: '26px',
  padding: '0',
  color: 'var(--accordion-text-color)',

  '& .MuiAccordionSummary-content': {
    margin: '15px 0',
  },

  '& .MuiTypography-root': {
    fontSize: '16px',
    lineHeight: '22px',
    fontWeight: '500',
  },

  [theme.breakpoints.up('sm')]: {
    '& .MuiTypography-root': {
      fontSize: '20px',
      lineHeight: '24px',
      fontWeight: '500',
    },

    '& .MuiAccordionSummary-content': {
      margin: '16px 0',
    },
  },

  [theme.breakpoints.up('md')]: {
    '& .MuiAccordionSummary-content': {
      margin: '18px 0',
    },
  },

  [theme.breakpoints.up('xl')]: {
    '& .MuiAccordionSummary-content': {
      margin: '20px 0',
    },
  },

  '& .MuiAccordionSummary-expandIconWrapper': {
    position: 'relative',
    padding: '6px',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: 'var(--accordion-icon-color)',
    transition: 'background-color .3s',

    '&:hover': {
      backgroundColor: 'var(--accordion-icon-hover-color)',
    },

    '.c-icon': {
      transition: 'transform .15s',
      transform: 'rotate(45deg)',
    },
  },

  [theme.breakpoints.up('sm')]: {
    '& .MuiAccordionSummary-expandIconWrapper': {
      marginRight: '-6px',
    },
  },

  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    backgroundColor: 'var(--accordion-icon-hover-color)',

    '.c-icon': {
      transform: 'rotate(90deg)',
    },
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: '0 0 15px',
  color: 'var(--accordion-content-text-color)',

  '& .MuiTypography-root': {
    fontWeight: '400',
    fontSize: '16px',
    lineHeight: '22px',
  },

  [theme.breakpoints.up('sm')]: {
    padding: '0 0 16px',
  },

  [theme.breakpoints.up('md')]: {
    padding: '0 0 18px',
  },

  [theme.breakpoints.up('xl')]: {
    padding: '0 0 20px',
  },
}));

type Props = {
  items: IAccordionItem[]
}

export const Accordions = ({ items }: Props ) => {
  const [expanded, setExpanded] = React.useState<number | false>(false);

  const handleChange = (panelId: number) => (event: React.SyntheticEvent, newExpanded: boolean) => {
    setExpanded(newExpanded ? panelId : false);
  };

  return (
    <>
      { items.map(accordion => (
        <Accordion
          expanded={ expanded === accordion.id }
          onChange={ handleChange( accordion.id ) }
          key={ accordion.id }
        >
          <AccordionSummary aria-controls={ `${accordion.id}-content` } id={ `${accordion.id}-header` }>
            <Typography>{ accordion.title }</Typography>
          </AccordionSummary>

          <AccordionDetails>
            <Typography>
              { accordion.text }
            </Typography>
          </AccordionDetails>
        </Accordion>
      ) )}
    </>
  );
};
