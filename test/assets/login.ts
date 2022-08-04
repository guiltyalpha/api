export const loginCredentials = {
  correct: {
    login: process.env.ADMIN_LOGIN || '',
    password: process.env.ADMIN_REAL_PASSWORD || '',
  },

  wrong: {
    login: 'login',
    password: 'pass',
  },
};
