export const createEvent = ({ status = false }) => {
  return {
    title: 'testEvent',
    shortDescription: 'testShortDescription',
    description: 'testDescription',
    link: 'testLink',
    status,
  };
};

export const failedCreateEvent = {
  title: 'testEvent',
  link: null,
  status: 123,
};

export const updateEvent = {
  title: 'updateTestEvent',
  shortDescription: 'updateTestShortDescription',
  description: 'updateTestDescription',
  link: 'updateTestLink',
};
