import React from 'react';
import { Box } from '@mui/material';
import { Button } from '@shared/components';

function InfoCard({ title, subTitle1, subTitle2, onAction, actionName }: {
  title: string,
  subTitle1: string,
  subTitle2: string,
  onAction: () => void,
  actionName: string
}) {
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
}

export default InfoCard;
