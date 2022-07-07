import { getManager } from 'typeorm';

import { entities } from '../src/db/entity';
import { initDBConnection } from '../src/db/initDBConnection';
import { getConfig } from '../src/shared/config';

const config = getConfig();

export async function dbConnection() {
  const connection = await initDBConnection({
    database: 'test',
    host: config.DB_HOST,
    password: config.DB_PASSWORD,
    username: config.DB_USER,
    port: config.DB_PORT,
  });

  await connection.runMigrations();

  return connection;
}

export async function dbClear(connection, entity: any, ids: number[]) {
  const isEntityExist = entities.includes(entity);
  if (!isEntityExist) throw new Error();

  await connection.query(
    `DELETE FROM ${getManager().getRepository(entity.name).metadata.tableName}  WHERE id IN (${ids})`,
  );
}
