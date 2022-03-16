import { getConnectionOptions } from '../src/db/initDBConnection';

module.exports = getConnectionOptions(
  {
    database: 'test',
    host: 'localhost',
    password: 'test',
    port: 8432,
    username: 'test',
  },
  'localhost',
);
