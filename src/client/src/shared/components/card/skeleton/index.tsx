import React from 'react';
import { Box } from '@mui/material';

import { SkeletonLoader } from '@shared/components/skeleton-loader';

import st from './skeleton.module.css';

export const Skeleton = () => {
  return (
    <div className={ st.wrapper }>
      <SkeletonLoader
        height="200px"
        width='100%'
      />

      <Box
        sx={ { display: 'flex', flexDirection: 'column' } }
        px={ 2 }
        py={ 2 }
      >
        <Box
          sx={ { display: 'flex' } }
          mt='1'
        >
          <SkeletonLoader
            width='75%'
          />

          <Box
            width='20%'
            ml='auto'
          >
            <SkeletonLoader
              width='100%'
            />
          </Box>
        </Box>

        <Box mt={ 2 }>
          <SkeletonLoader width='100%' height='14px'/>
        </Box>

        <Box mt={ 1 }>
          <SkeletonLoader width='100%' height='14px'/>
        </Box>

        <Box mt={ 1 }>
          <SkeletonLoader width='100%' height='14px'/>
        </Box>

        <Box mt={ 1 }>
          <SkeletonLoader width='100%' height='14px'/>
        </Box>

        <Box mt={ 2 }>
          <SkeletonLoader width='100%' height="48px" borderRadius={ 10 }/>
        </Box>
      </Box>
    </div>
  );
};
