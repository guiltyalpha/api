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

export async function dbClear(connection, entity: any, key = 'id', ids: number[] | string[]) {
  const isEntityExist = entities.includes(entity);
  if (!isEntityExist) throw new Error();

  await connection.query(
    `DELETE FROM ${getManager().getRepository(entity.name).metadata.tableName} WHERE "${key}" IN (${ids})`,
  );
}

export async function dbTruncate(connection, entity: any) {
  const isEntityExist = entities.includes(entity);
  if (!isEntityExist) throw new Error();

  await connection.query(`TRUNCATE TABLE ${getManager().getRepository(entity.name).metadata.tableName}`);
}

export async function dbSave(connection, entity, data) {
  const isEntityExist = entities.includes(entity);
  if (!isEntityExist) throw new Error();

  return connection.getRepository(entity).save(data);
}
