import { dbConnection, dbTruncateAll } from './testDb';

(async () => {
  console.log('drop and create test database');
  //const connection = await dbConnection('postgres');
  //await dbTruncateAll(connection);
  process.exit(0);
})();
