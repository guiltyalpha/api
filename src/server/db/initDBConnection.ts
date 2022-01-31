import { ConnectionOptions, createConnection } from 'typeorm';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { createHash } from 'crypto';
import { resolve } from 'path';

import { getConfig } from '../config';
import { entities } from './entity';

export const indexMigrations = (migrationsPath: string): string => {
  const code = readdirSync(migrationsPath)
    .filter((fileName) => {
      return /^\d+-.+\.ts$/.test(fileName);
    })
    .map((fileName) => {
      const fileNameWOExtension = fileName.replace(/\.ts$/, '');
      return `export*from'${migrationsPath}/${fileNameWOExtension}'`;
    })
    .join(';');

  const codeHash = createHash('sha1').update(code).digest('hex');

  const filePath = `/tmp/typeorm-migrations-index-${codeHash}.ts`;

  if (!existsSync(filePath) || readFileSync(filePath, 'utf8') !== code) {
    writeFileSync(filePath, code);
  }

  return filePath;
};

export const getDbConfig = async (host?: string): Promise<ConnectionOptions> => {
  const config = getConfig();
  const migrations: ConnectionOptions['migrations'] = [indexMigrations(resolve(__dirname, './migration/'))];

  let connectionOptions: ConnectionOptions = {
    type: 'postgres',
    host: host || config.DB_HOST,
    port: config.DB_PORT,
    database: config.DB_NAME,
    username: config.DB_USER,
    password: config.DB_PASSWORD,
    logging: false,
    synchronize: false,
    migrationsRun: false,
    entities,
    migrations,
    cli: {
      entitiesDir: 'src/server/db/entity',
      migrationsDir: 'src/server/db/migration',
    },
  };
  return connectionOptions;
};

export const initDBConnection = async () => {
  const connectionOptions = await getDbConfig();

  const connection = await createConnection(connectionOptions);

  console.log(`Db connection established`);

  return connection;
};
