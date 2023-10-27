import { getRepository } from 'typeorm';

import { LoyaltyTask, TaskProgress } from '../../db/entity';

export class LoyaltyTaskModel {
  getByLoyaltyTaskId(loyaltyTaskId: number): Promise<LoyaltyTask> {
    return getRepository(LoyaltyTask).findOneOrFail({
      where: { id: loyaltyTaskId },
      relations: ['loyaltyProject'],
    });
  }

  async create(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async getAll() {
    return getRepository(LoyaltyTask).find({});
  }

  async getById(id: number) {
    return getRepository(LoyaltyTask).findOneOrFail(
      { id },
      {
        relations: ['loyaltyProject'],
      },
    );
  }

  async update(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async delete(id: LoyaltyTask['id']) {
    return getRepository(LoyaltyTask).delete({ id });
  }

  async getCount(loyaltyProjectId: number) {
    return getRepository(LoyaltyTask).count({ where: { loyaltyProjectId } });
  }

  async getByLoyaltyProjectId(loyaltyProjectId: number) {
    return getRepository(LoyaltyTask).find({
      where: { loyaltyProjectId },
      relations: ['loyaltyProject'],
    });
  }

  async getByLoyaltyLinkTitle(linkTitle: string) {
    return getRepository(LoyaltyTask).find({
      where: {
        loyaltyProject: {
          linkTitle,
        },
      },
      relations: ['loyaltyProject'],
    });
  }

  async getByParams(criteria: Partial<LoyaltyTask>) {
    return await getRepository(LoyaltyTask).find({
      where: criteria,
    });
  }
}

export const loyaltyTaskModel = new LoyaltyTaskModel();
