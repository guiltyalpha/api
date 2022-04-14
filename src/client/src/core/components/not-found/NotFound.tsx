import React from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';

import { Button } from '@shared/components';
import { HelperService } from '@shared/services';

function NotFound() {
  const isSmall = HelperService.isSmallBP()();

  return (
    <section className="c-container c-sm-container">
      <Box className="c-font-48-51" mt={isSmall ? 26.25 : 36}>
        404
        <div>Page not found..</div>
      </Box>
      <Box className="c-font-20-28" mt={2}>
        Sorry, the page you are looking for doesn't exist or has been moved.
      </Box>
      <Box mt={4} mb={isSmall ? 17.5 : 36}>
        <Link to="/" className="c-text-no-decoration">
          <Button type="primary">Back to Homepage</Button>
        </Link>
      </Box>
    </section>
  );
}

export default NotFound;
