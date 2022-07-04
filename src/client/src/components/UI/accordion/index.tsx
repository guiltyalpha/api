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
))(() => ({
  position: 'relative',
  padding: '0 20px',
  margin: '0 -20px',
  backgroundColor: 'transparent',
  borderRadius: '16px',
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
    left: '20px',
    right: '20px',
    content: '""',
    borderBottom: '1px solid var(--accordion-border-color)',
  },
  '&.Mui-expanded': {
    backgroundColor: 'var(--accordion-expanded-background-color)',
  }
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
    margin: '20px 0',
  },

  '& .MuiTypography-root': {
    fontSize: '20px',
    lineHeight: '28px',
    fontWeight: '500',
  },

  '& .MuiAccordionSummary-expandIconWrapper': {
    position: 'relative',
    padding: '6px',
    borderRadius: '6px',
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

  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    '.c-icon': {
      transform: 'rotate(90deg)',
    },
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: '0 0 20px',
  color: 'var(--accordion-content-text-color)',

  '& .MuiTypography-root': {
    fontWeight: '400',
    fontSize: '16px',
    lineHeight: '22px',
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
