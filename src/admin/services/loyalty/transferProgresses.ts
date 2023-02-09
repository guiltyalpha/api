import { getRepository } from 'typeorm';
import { CheckedTwitterUsers } from '../../../db/entity';
import { logger } from '../../../shared/logger';

const log = logger(__filename);

export const removeDuplicates = async () => {
  const checkedTwitterUsersRecords = await getRepository(CheckedTwitterUsers).find({
    order: {
      twitterId: 'ASC',
      score: 'ASC',
    },
  });

  log.info(`removing CheckedTwitterUsers duplicates, found ${checkedTwitterUsersRecords.length} records`);

  const uniqueRecords: CheckedTwitterUsers[] = [];

  checkedTwitterUsersRecords.forEach((record) => {
    const isInUniqueRecords = uniqueRecords.find((uniqueRecord) => uniqueRecord.twitterId === record.twitterId);
    if (!isInUniqueRecords) uniqueRecords.push(record);
  });

  log.info(`found unique records: ${uniqueRecords.length}`);

  const uniqueRecordsIdList = uniqueRecords.map((record) => record.id);

  const duplicates = checkedTwitterUsersRecords.filter((record) => !uniqueRecordsIdList.includes(record.id));
  log.info(`found duplicates records: ${duplicates.length}`);
  await getRepository(CheckedTwitterUsers).remove(duplicates);
};
