import React, { useEffect } from 'react';
import { Backdrop, CircularProgress } from '@mui/material';
import { ScrollService } from '@core/services';

function Loader() {
  useEffect(() => {
    return function cleanup() {
      ScrollService.updateScrollPosition();
      ScrollService.clearScrollPosition();
    };
  }, []);

  return (
    <>
      <Backdrop
        sx={{ backgroundColor: 'rgba(255, 255, 255, 1)', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={true}
        transitionDuration={0}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}

export default Loader;
