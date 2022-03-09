import React from 'react';
import {Link} from "react-router-dom";
import {Button} from "@shared/components";
import {Box} from "@mui/material";

function NotFound() {
  return (
    <section className="c-container c-sm-container">
      <Box className="c-font-48-51" mt={36}>
        404
        <div>Page not found..</div>
      </Box>
      <Box className="c-font-20-28" mt={2}>
        Sorry, the page you are looking for doesn't exist or has been moved.
      </Box>
      <Box mt={4} mb={36}>
        <Link to="/" className="c-text-no-decoration">
          <Button type="primary">Back to Homepage</Button>
        </Link>
      </Box>
    </section>
  );
}

export default NotFound;
