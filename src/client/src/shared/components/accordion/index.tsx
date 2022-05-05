import * as React from 'react';
import { styled } from '@mui/material/styles';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
  AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { Icon } from '@shared/components';

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(() => ({
  borderBottom: `1px solid var(--accordion-border-color)`,
  '&:before': {
    display: 'none',
  }
}));

const AccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary
    expandIcon={<Icon name="menu-close" height="40" width="40" /> }
    {...props}
  />
))(({ theme }) => ({
  minHeight: '26px',
  padding: '0',
  '& .MuiAccordionSummary-content': {
    margin: '20px 0'
  },
  '& .MuiTypography-root': {
    fontSize: '20px',
    lineHeight: '26px',
    fontWeight: '500',
  },
  [theme.breakpoints.up('sm')]: {
    '& .MuiAccordionSummary-content': {
      margin: '40px 0'
    },
    '& .MuiTypography-root': {
      fontSize: '28px',
      lineHeight: '36px'
    }
  },
  '& .MuiAccordionSummary-expandIconWrapper': {
    color: 'var(--accordion-icon-color)',
    transition: 'color .3s, transform .15s',
    transform: 'rotate(45deg)'
  },
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)',
  },
  '& .MuiAccordionSummary-expandIconWrapper:hover': {
    color: 'var(--accordion-icon-hover-color)'
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: '0 0 20px',
  color: 'var(--accordion-content-text-color)',
  '& .MuiTypography-root': {
    fontWeight: '400',
    fontSize: '16px',
    lineHeight: '22px'
  },
  [theme.breakpoints.up('sm')]: {
    '& .MuiTypography-root': {
      fontSize: '20px',
      lineHeight: '28px'
    }
  },
}));

export interface IAccordionItem {
  id: number
  title: string
  text: string
}

type Props = {
  items: IAccordionItem[]
}

export const CustomizedAccordions = ({
  items
}: Props ) => {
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
          <AccordionSummary aria-controls={ `${ accordion.id }-content` } id={ `${ accordion.id }-header` }>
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
