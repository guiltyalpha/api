import React from 'react';
import { Box } from '@mui/material';

export const Launcher = () => {
  return (
    <Box
      className="c-wrap"
      component="section"
      mt={ 5 }
      mb={ 5 }
      sx={ { flex: 1 } }
    >
      <Box
        className="c-font-36-42 c-sm-font-40-48 c-md-font-48-56 c-font-color"
        component="h1"
        sx={ { fontWeight: 500 } }
      >
        Launcher
      </Box>
    </Box>
  );
}
