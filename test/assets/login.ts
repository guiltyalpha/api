export const loginCredentials = {
  correct: {
    login: process.env.ADMIN_LOGIN || '',
    password: process.env.ADMIN_REAL_PASSWORD || '',
  },

  correctAnalytics: {
    login: process.env.ANALYTICS_LOGIN || '',
    password: 'adminPassword' || '',
  },

  wrong: {
    login: 'login',
    password: 'pass',
  },
};
