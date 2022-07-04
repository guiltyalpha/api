import React from 'react';
import { Box } from '@mui/material';
import { Button } from '@components';

type Props = {
  title: string
  subTitle1: string
  subTitle2: string
  onAction: () => void
  actionName: string
}

export const InfoCard = ({
  title,
  subTitle1,
  subTitle2,
  onAction,
  actionName
}: Props) => {
  return (
    <>
      <Box mt={34.5} className="c-text-center c-font-48-51 c-sm-font-36-42">
        {title}
      </Box>
      <Box mt={2} className="c-text-center c-font-20-28 c-sm-font-16-22">
        {subTitle1}
      </Box>
      <Box className="c-text-center c-font-20-28 c-sm-font-16-22">
        {subTitle2}
      </Box>
      <Box mt={5} mb={42.75} className="c-flex-center">
        <Button type="primary" onClick={onAction}>
          {actionName}
        </Button>
      </Box>
    </>
  );
};
