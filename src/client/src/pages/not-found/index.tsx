import React from 'react';
import { InfoCard } from '@components';

export const NotFound = () => {
  return (
    <InfoCard
      title="Page not found..."
      subTitle="Sorry, the page you are looking for doesn't exist"
      subTitle2="or has been moved."
      href="/"
      actionName="Back to Homepage"
    />
  );
}
