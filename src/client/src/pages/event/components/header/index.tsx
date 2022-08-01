import React from 'react';
import { Box } from '@mui/material';

import { GetEvent } from '@common/interfaces';

type Props = {
  eventData: GetEvent
};

export const Header = ({
  eventData,
}: Props) => {
  return (
    <header className="c-font-color">
      { eventData.title && (
        <Box mt={ { sm: .75 } }>
          <h1 className="c-font-32-38 c-sm-font-48-56">{ eventData.title }</h1>
        </Box>
      ) }

      { eventData.shortDescription && (
        <Box mt={ { xs: 1, sm: 1.75 } }>
          <p className="c-font-16-22 c-sm-font-20-24">{ eventData.shortDescription }</p>
        </Box>
      ) }
    </header>
  );
};
