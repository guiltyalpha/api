import React from 'react';
import { Backdrop, CircularProgress } from '@mui/material';

function Loader(
  props: {
    placeholderHeight?: string
  }) {
  return (
    <>
      <div style={{ height: props.placeholderHeight || '0' }} />
      <Backdrop
        sx={{ backgroundColor: 'rgba(255, 255, 255, 0.5)', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={true}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}

export default Loader;
