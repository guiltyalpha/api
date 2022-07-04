import React from 'react';
import { styled } from '@mui/material/styles';
import { default as CTooltip, TooltipProps, tooltipClasses } from '@mui/material/Tooltip';

const StyledTooltip = styled(({ className, ...props }: TooltipProps) => (
  <CTooltip { ...props } arrow classes={ { popper: className } } />
))(() => ({
  [`& .${ tooltipClasses.arrow }`]: {
    color: 'var(--tooltip-border-color)',
  },
  [`& .${ tooltipClasses.tooltip }`]: {
    border: '1px solid var(--tooltip-border-color)',
    backgroundColor: 'var(--tooltip-background-color)',
    color: 'var(--tooltip-text-color)',
    fontSize: '14px',
    lineHeight: '20px',

    '&:after': {
      position: 'absolute',
      bottom: '-12px',
      left: 'calc(50% - 6px)',
      margin: 'auto',
      content: '""',
      border: '6px solid transparent',
      borderTop: '6px solid var(--tooltip-background-color)',
    }
  },
}));

type Props = {
  value: string
  placement?:
    | 'bottom-end'
    | 'bottom-start'
    | 'bottom'
    | 'left-end'
    | 'left-start'
    | 'left'
    | 'right-end'
    | 'right-start'
    | 'right'
    | 'top-end'
    | 'top-start'
    | 'top';
  arrow?: boolean
  className?: string
  children: React.ReactElement<any, any>
}

export const Tooltip = ({
  value,
  placement,
  arrow,
  className,
  children,
}: Props) => {
  return (
    <StyledTooltip
      className={ className }
      title={ value }
      arrow={ arrow }
      placement={ placement }
    >
      { children }
    </StyledTooltip>
  );
}
