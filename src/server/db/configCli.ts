import { getDbConfig } from './initDBConnection';

module.exports = getDbConfig(process.env.DB_HOST_MIGRATION);
