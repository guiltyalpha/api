export const createEvent = ({ isBanner = false, link = `testLink-${process.hrtime()}` }) => {
  return {
    title: 'testEvent',
    shortDescription: 'testShortDescription',
    description: 'testDescription',
    link,
    isBanner,
  };
};

export const failedCreateEvent = {
  title: 'testEvent',
  link: null,
  isBanner: 123,
};

export const updateEvent = {
  title: 'updateTestEvent',
  shortDescription: 'updateTestShortDescription',
  description: 'updateTestDescription',
  link: 'updateTestLink',
};
