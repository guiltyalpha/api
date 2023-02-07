import { getRepository, In } from 'typeorm';

import { CheckedTwitterUsers } from '../entity';

class CheckedTwitterUsersModel {
  async create(createCheckedTwitterUsers: string[]) {
    const createdCheckedTwitterUsers = await Promise.all(
      createCheckedTwitterUsers.map(async (aTwitterUserId) => {
        const thisUserRecord = await this.getByTwitterId(aTwitterUserId);

        if (thisUserRecord) return thisUserRecord;

        const newRecord = getRepository(CheckedTwitterUsers).create({
          twitterId: aTwitterUserId,
        });
        return await getRepository(CheckedTwitterUsers).save(newRecord);
      }),
    );

    return createdCheckedTwitterUsers;
  }

  getByTwitterId(twitterId: string) {
    return getRepository(CheckedTwitterUsers).findOne({
      where: {
        twitterId,
      },
    });
  }

  getCheckedUsers(users: string[]) {
    return getRepository(CheckedTwitterUsers).find({
      where: {
        twitterId: In(users),
      },
    });
  }

  update(checkedTwitterUsers: CheckedTwitterUsers) {
    return getRepository(CheckedTwitterUsers).save(checkedTwitterUsers);
  }
}

export const checkedTwitterUsersModel = new CheckedTwitterUsersModel();
